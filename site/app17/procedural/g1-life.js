/* ============================================================================
 * 漢字の成り立ち（app17）小 1 プロシージャル造形：生活・学び（g1-life.js）
 * ----------------------------------------------------------------------------
 * 登録担当（生活・学び 20 字）:
 *   音, 学, 気, 玉, 金, 校, 糸, 字, 車, 出, 正, 青, 赤, 早, 村, 町, 白, 文, 本, 名
 * - すべて公式解説文と Stage 1 古文字の実測骨格（200×200）から一から造形
 * - 形声 composite 4 字（校・字・村・町）は phonoParts（semantic / phonetic）で登録
 * - 金は Stage 1（金文）単体古文字のため単一シーン登録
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
  var sparkleStarPolygon = geom.sparkleStarPolygon;
  var transformScene = geom.transformScene;

  /* 補助パレット（全 8 画風で映える和紙図鑑トーン） */
  var EXTRA = {
    jadeLight: '#a9dec3',
    jadeDeep: '#2c644d',
    jadeHi: '#e6f9ef',
    silkLight: '#fbf5e6',
    silkMid: '#dfd2b8',
    silkShadow: '#b7a689',
    bronzeLight: '#8e9ea3',
    bronzeMid: '#5a6a71',
    bronzeDark: '#364249',
    bronzeHi: '#c8d6db',
    bronzeGold: '#c9a659',
    indigoBright: '#3b6ea5',
    indigoDeep: '#1f426b',
    indigoCore: '#5fb2d8',
    clayRoof: '#b96d49',
    clayRoof2: '#7e4329',
    clayRoofHi: '#dba07e',
    mouthIn: '#6e2722',
    mouthIn2: '#3f1311',
    lipLight: '#df6b57',
    lipDark: '#a53a2c',
    acornCrest: '#e9dcc6',
    acornCapMark: '#b69774',
    cloudWhite: '#f6fbfe',
    cloudTint: '#cde4f2',
    cloudEdge: '#8cb7d4',
    riceLight: '#fffdf2',
    riceMid: '#ecdca8',
    riceGold: '#d5b25b',
    pitWall: '#b48a60',
    pitWall2: '#7c5838',
    pitFloor: '#684c35',
    pitFloor2: '#463120',
    crimsonHi: '#f48662'
  };

  /* --------------------------------------------------------------------------
   * ローカル共通リグ 1: 開いた口（音・名で共用）
   * -------------------------------------------------------------------------- */
  function drawMouthRig(b, opts) {
    opts = opts || {};
    var cx = opts.cx !== undefined ? opts.cx : 100;
    var cy = opts.cy !== undefined ? opts.cy : 142;
    var rx = opts.rx !== undefined ? opts.rx : 31;
    var ry = opts.ry !== undefined ? opts.ry : 21;
    var z0 = opts.zBase !== undefined ? opts.zBase : 0.45;
    var zSpan = opts.zSpan !== undefined ? opts.zSpan : 0.35;
    var pfx = opts.idPrefix || 'mouth_';
    function zAt(f) { return round2(clamp(z0 + zSpan * f, 0, 1)); }

    /* 外側のふっくらした唇輪郭（上部がやや広く下が丸い古文字の口形） */
    var outerPts = sampleClosedSpline([
      [cx - rx, cy - ry * 0.62],
      [cx - rx * 0.42, cy - ry * 0.96],
      [cx, cy - ry * 0.78],
      [cx + rx * 0.42, cy - ry * 0.96],
      [cx + rx, cy - ry * 0.62],
      [cx + rx * 0.84, cy + ry * 0.36],
      [cx + rx * 0.42, cy + ry * 0.96],
      [cx, cy + ry * 1.04],
      [cx - rx * 0.42, cy + ry * 0.96],
      [cx - rx * 0.84, cy + ry * 0.36]
    ], 4);
    b.addPolygon({
      id: pfx + 'outer',
      z: zAt(0.10),
      points: outerPts,
      fill: EXTRA.lipLight,
      fill2: EXTRA.lipDark,
      stroke: PAL.ink,
      strokeWidth: clamp(rx * 0.075, 1.8, 2.5),
      material: 'cloth',
      inflate: 0.62,
      maxRadius: clamp(rx * 0.45, 7, 15),
      textureAngle: 0,
      inkRole: 'main'
    });

    /* 口腔内部 */
    var innerPts = sampleClosedSpline([
      [cx - rx * 0.66, cy - ry * 0.40],
      [cx, cy - ry * 0.48],
      [cx + rx * 0.66, cy - ry * 0.40],
      [cx + rx * 0.56, cy + ry * 0.34],
      [cx, cy + ry * 0.60],
      [cx - rx * 0.56, cy + ry * 0.34]
    ], 4);
    b.addPolygon({
      id: pfx + 'cavity',
      z: zAt(0.28),
      points: innerPts,
      fill: EXTRA.mouthIn,
      fill2: EXTRA.mouthIn2,
      stroke: PAL.inkSoft,
      strokeWidth: 1.35,
      material: 'hair',
      inflate: 0.34,
      maxRadius: clamp(rx * 0.32, 5, 11),
      textureAngle: 0,
      inkRole: 'main'
    });

    /* 上唇ハイライト・下唇陰影 */
    b.addPolyline({
      id: pfx + 'lip_hi',
      z: zAt(0.42),
      points: sampleOpenSpline([
        [cx - rx * 0.62, cy - ry * 0.70],
        [cx, cy - ry * 0.60],
        [cx + rx * 0.62, cy - ry * 0.70]
      ], 3),
      taper: [0.45, 0.45],
      stroke: PAL.skinHi,
      strokeWidth: 1.15,
      opacity: 0.72,
      material: 'skin',
      carve: 0.28,
      inkRole: 'detail'
    });
    b.addPolyline({
      id: pfx + 'lip_bot',
      z: zAt(0.46),
      points: sampleOpenSpline([
        [cx - rx * 0.55, cy + ry * 0.74],
        [cx, cy + ry * 0.86],
        [cx + rx * 0.55, cy + ry * 0.74]
      ], 3),
      taper: [0.4, 0.4],
      stroke: PAL.skinHi,
      strokeWidth: 1.05,
      opacity: 0.62,
      material: 'skin',
      carve: 0.25,
      inkRole: 'detail'
    });

    /* 音の一画（口腔中央に灯る音の輝き印） */
    if (opts.soundMark) {
      b.addPolygon({
        id: pfx + 'sound_glow',
        z: zAt(0.56),
        points: ellipsePolygon(cx, cy + ry * 0.04, rx * 0.48, ry * 0.34, 0, 22),
        fill: PAL.goldHi,
        fill2: PAL.flameGlow,
        opacity: 0.42,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.20,
        maxRadius: 10,
        textureAngle: 0,
        inkRole: 'glow'
      });
      var markRib = ribbonFromSpine([
        [cx - rx * 0.36, cy + ry * 0.04, ry * 0.17],
        [cx, cy + ry * 0.02, ry * 0.22],
        [cx + rx * 0.36, cy + ry * 0.04, ry * 0.17]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: pfx + 'sound_bar',
        z: zAt(0.70),
        points: markRib.points,
        spine: markRib.spine,
        fill: PAL.gold,
        fill2: PAL.vermilion,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'gold',
        inflate: 0.56,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'main'
      });
      b.addPolygon({
        id: pfx + 'sound_core',
        z: zAt(0.86),
        points: ellipsePolygon(cx, cy + ry * 0.01, rx * 0.22, ry * 0.10, 0, 18),
        fill: PAL.goldCore,
        fill2: PAL.goldHi,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.32,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });
    }
  }

  /* --------------------------------------------------------------------------
   * ローカル共通リグ 2: 子ども・赤子（学・字で共用）
   * -------------------------------------------------------------------------- */
  function drawChildRig(b, opts) {
    opts = opts || {};
    var cx = opts.cx !== undefined ? opts.cx : 100;
    var topY = opts.topY !== undefined ? opts.topY : 102;
    var botY = opts.botY !== undefined ? opts.botY : 175;
    var armSpan = opts.armSpan !== undefined ? opts.armSpan : 28;
    var z0 = opts.zBase !== undefined ? opts.zBase : 0.45;
    var zSpan = opts.zSpan !== undefined ? opts.zSpan : 0.45;
    var pfx = opts.idPrefix || 'child_';
    var h = botY - topY;
    var sc = h / 74;
    function zAt(f) { return round2(clamp(z0 + zSpan * f, 0, 1)); }

    var headR = clamp(12.2 * sc, 9.5, 19.5);
    var headCx = cx;
    var headCy = topY + headR + 1.4 * sc;
    var shoulderY = headCy + headR + 2.5 * sc;
    var waistY = lerp(shoulderY, botY, 0.48);

    /* 左右に広げた両腕 */
    var armL = ribbonFromSpine([
      [cx - 6.5 * sc, shoulderY + 3.5 * sc, 4.4 * sc],
      [cx - armSpan * 0.56, shoulderY + 1.2 * sc, 3.8 * sc],
      [cx - armSpan + 2.5 * sc, shoulderY - 3.2 * sc, 3.2 * sc]
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
    b.addPolygon({
      id: pfx + 'arm_l',
      z: zAt(0.14),
      points: armL.points,
      spine: armL.spine,
      fill: opts.clothLight || PAL.clothWarm,
      fill2: opts.clothDark || PAL.clothWarm2,
      stroke: PAL.ink,
      strokeWidth: clamp(1.9 * sc, 1.5, 2.3),
      material: 'cloth',
      inflate: 0.52,
      maxRadius: 9,
      textureAngle: 2.9,
      inkRole: 'main'
    });

    var armR = ribbonFromSpine([
      [cx + 6.5 * sc, shoulderY + 3.5 * sc, 4.4 * sc],
      [cx + armSpan * 0.56, shoulderY + 1.2 * sc, 3.8 * sc],
      [cx + armSpan - 2.5 * sc, shoulderY - 3.2 * sc, 3.2 * sc]
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
    b.addPolygon({
      id: pfx + 'arm_r',
      z: zAt(0.16),
      points: armR.points,
      spine: armR.spine,
      fill: opts.clothLight || PAL.clothWarm,
      fill2: opts.clothDark || PAL.clothWarm2,
      stroke: PAL.ink,
      strokeWidth: clamp(1.9 * sc, 1.5, 2.3),
      material: 'cloth',
      inflate: 0.52,
      maxRadius: 9,
      textureAngle: 0.24,
      inkRole: 'main'
    });

    /* 両手先（丸い小さな手） */
    b.addPolygon({
      id: pfx + 'hand_l',
      z: zAt(0.24),
      points: circlePolygon(cx - armSpan + 1.2 * sc, shoulderY - 3.8 * sc, 3.6 * sc, 18),
      fill: PAL.skin,
      fill2: PAL.skin2,
      stroke: PAL.ink,
      strokeWidth: clamp(1.5 * sc, 1.2, 1.9),
      material: 'skin',
      inflate: 0.48,
      maxRadius: 6,
      textureAngle: 0,
      inkRole: 'main'
    });
    b.addPolygon({
      id: pfx + 'hand_r',
      z: zAt(0.26),
      points: circlePolygon(cx + armSpan - 1.2 * sc, shoulderY - 3.8 * sc, 3.6 * sc, 18),
      fill: PAL.skin,
      fill2: PAL.skin2,
      stroke: PAL.ink,
      strokeWidth: clamp(1.5 * sc, 1.2, 1.9),
      material: 'skin',
      inflate: 0.48,
      maxRadius: 6,
      textureAngle: 0,
      inkRole: 'main'
    });

    /* おくるみ／着物胴体（下へすぼまる「子」の古文字シルエット） */
    var bodyPts = sampleClosedSpline([
      [cx - 9.2 * sc, shoulderY - 1.0 * sc],
      [cx + 9.2 * sc, shoulderY - 1.0 * sc],
      [cx + 11.4 * sc, waistY],
      [cx + 7.2 * sc, botY - 8.0 * sc],
      [cx, botY],
      [cx - 7.2 * sc, botY - 8.0 * sc],
      [cx - 11.4 * sc, waistY]
    ], 4);
    b.addPolygon({
      id: pfx + 'body',
      z: zAt(0.36),
      points: bodyPts,
      spine: [
        [cx, shoulderY + 3 * sc, 8.5 * sc],
        [cx, waistY, 9.5 * sc],
        [cx, botY - 6 * sc, 5.2 * sc]
      ],
      fill: opts.bodyFill || PAL.cloth,
      fill2: opts.bodyFill2 || PAL.cloth2,
      stroke: PAL.ink,
      strokeWidth: clamp(2.1 * sc, 1.7, 2.5),
      material: 'cloth',
      inflate: 0.66,
      maxRadius: 13,
      textureAngle: 1.57,
      inkRole: 'main'
    });

    /* 帯・襟飾り */
    var sash = ribbonFromSpine([
      [cx - 10.5 * sc, waistY + 1.0 * sc, 2.4 * sc],
      [cx, waistY + 2.6 * sc, 2.6 * sc],
      [cx + 10.5 * sc, waistY + 1.0 * sc, 2.4 * sc]
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
    b.addPolygon({
      id: pfx + 'sash',
      z: zAt(0.46),
      points: sash.points,
      fill: PAL.gold,
      fill2: PAL.gold2,
      stroke: PAL.ink,
      strokeWidth: clamp(1.3 * sc, 1.0, 1.7),
      material: 'gold',
      inflate: 0.36,
      maxRadius: 6,
      textureAngle: 0,
      inkRole: 'detail'
    });

    b.addPolyline({
      id: pfx + 'collar',
      z: zAt(0.50),
      points: [
        [cx - 6.0 * sc, shoulderY + 0.5 * sc],
        [cx, shoulderY + 7.5 * sc],
        [cx + 6.0 * sc, shoulderY + 0.5 * sc]
      ],
      taper: [0.85, 0.85],
      stroke: PAL.clothTrim,
      strokeWidth: clamp(1.7 * sc, 1.2, 2.2),
      opacity: 0.94,
      material: 'cloth',
      carve: 0.32,
      inkRole: 'detail'
    });

    /* 丸い頭と髪 */
    b.addPolygon({
      id: pfx + 'head',
      z: zAt(0.62),
      points: ellipsePolygon(headCx, headCy, headR * 1.04, headR * 0.98, 0, 28),
      fill: PAL.skin,
      fill2: PAL.skin2,
      stroke: PAL.ink,
      strokeWidth: clamp(2.0 * sc, 1.6, 2.4),
      material: 'skin',
      inflate: 0.72,
      maxRadius: clamp(headR * 0.85, 8, 16),
      textureAngle: 0,
      inkRole: 'main'
    });

    /* 可愛らしいおかっぱ・産毛の前髪 */
    var hairPts = sampleClosedSpline([
      [headCx - headR * 0.92, headCy - headR * 0.14],
      [headCx - headR * 0.72, headCy - headR * 0.84],
      [headCx, headCy - headR * 1.08],
      [headCx + headR * 0.72, headCy - headR * 0.84],
      [headCx + headR * 0.92, headCy - headR * 0.14],
      [headCx + headR * 0.44, headCy - headR * 0.42],
      [headCx, headCy - headR * 0.34],
      [headCx - headR * 0.44, headCy - headR * 0.42]
    ], 4);
    b.addPolygon({
      id: pfx + 'hair',
      z: zAt(0.72),
      points: hairPts,
      fill: PAL.hair,
      fill2: PAL.hair2,
      stroke: PAL.ink,
      strokeWidth: clamp(1.5 * sc, 1.2, 1.9),
      material: 'hair',
      inflate: 0.44,
      maxRadius: 8,
      textureAngle: 0,
      inkRole: 'detail'
    });

    /* 頬紅とにこやかな目・口 */
    b.addPolygon({
      id: pfx + 'cheek_l',
      z: zAt(0.78),
      points: ellipsePolygon(headCx - headR * 0.48, headCy + headR * 0.24, headR * 0.22, headR * 0.14, 0, 16),
      fill: PAL.skinCheek,
      fill2: PAL.skin,
      opacity: 0.56,
      stroke: null,
      strokeWidth: 0,
      material: 'skin',
      inflate: 0.14,
      maxRadius: 4,
      textureAngle: 0,
      inkRole: 'detail'
    });
    b.addPolygon({
      id: pfx + 'cheek_r',
      z: zAt(0.79),
      points: ellipsePolygon(headCx + headR * 0.48, headCy + headR * 0.24, headR * 0.22, headR * 0.14, 0, 16),
      fill: PAL.skinCheek,
      fill2: PAL.skin,
      opacity: 0.56,
      stroke: null,
      strokeWidth: 0,
      material: 'skin',
      inflate: 0.14,
      maxRadius: 4,
      textureAngle: 0,
      inkRole: 'detail'
    });
    b.addPolyline({
      id: pfx + 'eye_l',
      z: zAt(0.86),
      points: [
        [headCx - headR * 0.46, headCy + headR * 0.02],
        [headCx - headR * 0.32, headCy - headR * 0.08],
        [headCx - headR * 0.18, headCy + headR * 0.02]
      ],
      taper: [0.7, 0.7],
      stroke: PAL.ink,
      strokeWidth: clamp(1.25 * sc, 0.9, 1.6),
      opacity: 0.92,
      material: 'hair',
      carve: -0.35,
      inkRole: 'detail'
    });
    b.addPolyline({
      id: pfx + 'eye_r',
      z: zAt(0.88),
      points: [
        [headCx + headR * 0.18, headCy + headR * 0.02],
        [headCx + headR * 0.32, headCy - headR * 0.08],
        [headCx + headR * 0.46, headCy + headR * 0.02]
      ],
      taper: [0.7, 0.7],
      stroke: PAL.ink,
      strokeWidth: clamp(1.25 * sc, 0.9, 1.6),
      opacity: 0.92,
      material: 'hair',
      carve: -0.35,
      inkRole: 'detail'
    });
    b.addPolyline({
      id: pfx + 'smile',
      z: zAt(0.92),
      points: [
        [headCx - headR * 0.22, headCy + headR * 0.40],
        [headCx, headCy + headR * 0.52],
        [headCx + headR * 0.22, headCy + headR * 0.40]
      ],
      taper: [0.65, 0.65],
      stroke: PAL.inkSoft,
      strokeWidth: clamp(1.1 * sc, 0.85, 1.4),
      opacity: 0.86,
      material: 'skin',
      carve: -0.25,
      inkRole: 'detail'
    });
  }

  /* --------------------------------------------------------------------------
   * ローカル共通リグ 3: 上向きに踏み出す素足「止」（出・正で共用）
   * -------------------------------------------------------------------------- */
  function drawFootStopRig(b, opts) {
    opts = opts || {};
    var cx = opts.cx !== undefined ? opts.cx : 100;
    var topY = opts.topY !== undefined ? opts.topY : 26;
    var botY = opts.botY !== undefined ? opts.botY : 136;
    var halfW = opts.halfW !== undefined ? opts.halfW : 34;
    var z0 = opts.zBase !== undefined ? opts.zBase : 0.42;
    var zSpan = opts.zSpan !== undefined ? opts.zSpan : 0.50;
    var pfx = opts.idPrefix || 'foot_';
    var h = botY - topY;
    var sc = h / 110;
    function zAt(f) { return round2(clamp(z0 + zSpan * f, 0, 1)); }

    /* 足のかかと・足底の横基線（止の底線：踏み締める足元） */
    var heelRib = ribbonFromSpine([
      [cx - halfW * 0.88, botY - 8 * sc, 5.0 * sc],
      [cx - halfW * 0.20, botY - 5.5 * sc, 6.6 * sc],
      [cx + halfW * 0.36, botY - 6.0 * sc, 6.2 * sc],
      [cx + halfW * 0.86, botY - 8.5 * sc, 4.4 * sc]
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
    b.addPolygon({
      id: pfx + 'heel_bar',
      z: zAt(0.12),
      points: heelRib.points,
      spine: heelRib.spine,
      fill: PAL.skin2,
      fill2: PAL.earthMid,
      stroke: PAL.ink,
      strokeWidth: clamp(2.1 * sc, 1.7, 2.4),
      material: 'skin',
      inflate: 0.56,
      maxRadius: 10,
      textureAngle: 0,
      inkRole: 'main'
    });

    /* ふっくらとした足の甲・足裏本体（土踏まずのくびれを持つ足形ベース） */
    var footBody = sampleClosedSpline([
      [cx - halfW * 0.66, topY + 34 * sc],
      [cx - halfW * 0.14, topY + 28 * sc],
      [cx + halfW * 0.46, topY + 34 * sc],
      [cx + halfW * 0.62, lerp(topY, botY, 0.56)],
      [cx + halfW * 0.42, botY - 12 * sc],
      [cx, botY - 5 * sc],
      [cx - halfW * 0.44, botY - 12 * sc],
      [cx - halfW * 0.38, lerp(topY, botY, 0.62)]
    ], 4);
    b.addPolygon({
      id: pfx + 'foot_body',
      z: zAt(0.24),
      points: footBody,
      fill: PAL.skin,
      fill2: PAL.skin2,
      stroke: PAL.ink,
      strokeWidth: clamp(2.2 * sc, 1.8, 2.5),
      material: 'skin',
      inflate: 0.72,
      maxRadius: 14,
      textureAngle: -1.57,
      inkRole: 'main'
    });

    /* 左の太い親指（左上へ力強く張り出す甲骨文「止」の左枝） */
    var bigToe = ribbonFromSpine([
      [cx - halfW * 0.46, lerp(topY, botY, 0.54), 6.2 * sc],
      [cx - halfW * 0.70, topY + 30 * sc, 7.0 * sc],
      [cx - halfW * 0.66, topY + 12 * sc, 6.2 * sc]
    ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
    b.addPolygon({
      id: pfx + 'big_toe',
      z: zAt(0.36),
      points: bigToe.points,
      spine: bigToe.spine,
      fill: PAL.skin,
      fill2: PAL.skin2,
      stroke: PAL.ink,
      strokeWidth: clamp(2.1 * sc, 1.7, 2.4),
      material: 'skin',
      inflate: 0.68,
      maxRadius: 10,
      textureAngle: -1.45,
      inkRole: 'main'
    });

    /* 中央の人差し指・中指（真っ直ぐ前へ伸びる「止」の中央軸） */
    var midToe = ribbonFromSpine([
      [cx - halfW * 0.02, lerp(topY, botY, 0.52), 7.6 * sc],
      [cx, topY + 26 * sc, 6.8 * sc],
      [cx + halfW * 0.02, topY + 8 * sc, 5.4 * sc]
    ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
    b.addPolygon({
      id: pfx + 'mid_toe',
      z: zAt(0.44),
      points: midToe.points,
      spine: midToe.spine,
      fill: PAL.skin,
      fill2: PAL.skin2,
      stroke: PAL.ink,
      strokeWidth: clamp(2.1 * sc, 1.7, 2.4),
      material: 'skin',
      inflate: 0.66,
      maxRadius: 10,
      textureAngle: -1.57,
      inkRole: 'main'
    });

    /* 外側の薬指・小指（右上へ開く「止」の右枝） */
    var outerToe = ribbonFromSpine([
      [cx + halfW * 0.36, lerp(topY, botY, 0.58), 5.6 * sc],
      [cx + halfW * 0.66, topY + 34 * sc, 5.2 * sc],
      [cx + halfW * 0.76, topY + 18 * sc, 4.3 * sc]
    ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
    b.addPolygon({
      id: pfx + 'outer_toe',
      z: zAt(0.40),
      points: outerToe.points,
      spine: outerToe.spine,
      fill: PAL.skin,
      fill2: PAL.skin2,
      stroke: PAL.ink,
      strokeWidth: clamp(2.0 * sc, 1.6, 2.3),
      material: 'skin',
      inflate: 0.58,
      maxRadius: 9,
      textureAngle: -1.15,
      inkRole: 'main'
    });

    /* 足甲の立体ハイライト */
    b.addPolygon({
      id: pfx + 'instep_hi',
      z: zAt(0.58),
      points: ellipsePolygon(cx - halfW * 0.04, lerp(topY, botY, 0.56), 7.8 * sc, 17 * sc, -0.06, 20),
      fill: PAL.skinHi,
      fill2: PAL.skin,
      opacity: 0.68,
      stroke: null,
      strokeWidth: 0,
      material: 'skin',
      inflate: 0.30,
      maxRadius: 9,
      textureAngle: -1.57,
      inkRole: 'detail'
    });

    /* 親指・中指・外指の爪（足指であることを一目で示す） */
    var nails = [
      { x: cx - halfW * 0.66, y: topY + 12.0 * sc, rx: 3.8 * sc, ry: 4.0 * sc, rot: -0.18 },
      { x: cx + halfW * 0.02, y: topY + 8.5 * sc, rx: 3.2 * sc, ry: 3.6 * sc, rot: 0.0 },
      { x: cx + halfW * 0.74, y: topY + 18.5 * sc, rx: 2.6 * sc, ry: 3.0 * sc, rot: 0.2 }
    ];
    for (var ni = 0; ni < nails.length; ni++) {
      var nl = nails[ni];
      b.addPolygon({
        id: pfx + 'nail_' + ni,
        z: zAt(0.68 + ni * 0.04),
        points: ellipsePolygon(nl.x, nl.y, nl.rx, nl.ry, nl.rot, 16),
        fill: PAL.skinHi,
        fill2: PAL.skinCheek,
        stroke: PAL.inkSoft,
        strokeWidth: 1.0,
        material: 'skin',
        inflate: 0.26,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });
    }

    /* 足首の帯・アンクレット風の筋線で足らしさを明確化 */
    b.addPolyline({
      id: pfx + 'tendon_1',
      z: zAt(0.84),
      points: sampleOpenSpline([
        [cx - halfW * 0.16, botY - 18 * sc],
        [cx - halfW * 0.36, lerp(topY, botY, 0.54)],
        [cx - halfW * 0.56, topY + 32 * sc]
      ], 3),
      taper: [0.8, 0.3],
      stroke: PAL.earthMid,
      strokeWidth: 1.05,
      opacity: 0.62,
      material: 'skin',
      carve: -0.28,
      inkRole: 'detail'
    });
    b.addPolyline({
      id: pfx + 'ankle_fold',
      z: zAt(0.92),
      points: [
        [cx - halfW * 0.38, botY - 12 * sc],
        [cx, botY - 8 * sc],
        [cx + halfW * 0.38, botY - 12 * sc]
      ],
      taper: [0.55, 0.55],
      stroke: PAL.inkSoft,
      strokeWidth: 1.25,
      opacity: 0.72,
      material: 'skin',
      carve: -0.32,
      inkRole: 'detail'
    });
  }

  /* --------------------------------------------------------------------------
   * ローカル共通リグ 4: 左半分の立木部品（校・村の semantic「木」で共用）
   * Stage 1 目標 BBox: [6.0..106.0, 11.9..188.0] (100.0×176.1), 中心 (56.0, 100.0)
   * -------------------------------------------------------------------------- */
  function buildLeftTreePartScene(idPrefix, seed) {
    var b = createBuilder(idPrefix);
    rigs.treeRig(b, { seed: seed || 711, compact: false });
    var rawDoc = {
      key: idPrefix + 'raw',
      width: 200,
      height: 200,
      shapes: b.shapes
    };
    /* treeRig の元 inkBBox は約 [54.4..144.8, 16.2..176.8] (90.4×160.6)
     * これを x=[10..102], y=[14..186] へ収める */
    return transformScene(rawDoc, {
      x: -44,
      y: -3.5,
      w: 200,
      h: 211
    }, {
      key: '木',
      idPrefix: '',
      zRange: [0.04, 0.94]
    });
  }

  /* ==========================================================================
   * 1. 音（会意・指事 / 金文原典）
   * Stage 1 BBox: [43.1..152.1, 31.8..166.6] (109.0×134.8) 重心 (97.9, 94.4)
   * ========================================================================== */
  P.registerChar('音', {
    meta: {
      grade: 1,
      group: 'life',
      kind: 'compound',
      stage1Label: '金文',
      officialMemo: '言葉を表す『言』の口の中に音の印を加え、響くおとを示した字'
    },
    build: function (opts) {
      var seed = (opts && opts.seed) || 101;
      var b = createBuilder('oto_');

      /* 柔らかな音の響きオーラ（glow） */
      b.addPolygon({
        id: 'sound_aura',
        z: 0.03,
        points: organicBlob({ cx: 98, cy: 96, rx: 56, ry: 60, points: 32, seed: seed }),
        fill: PAL.goldHi,
        fill2: PAL.skyLight,
        opacity: 0.20,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.14,
        maxRadius: 20,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 左右に広がる音波の羽飾り・波紋リボン（外弧と内弧） */
      var waveLO = ribbonFromSpine([
        [59.0, 68.0, 2.2],
        [46.5, 80.5, 3.6],
        [54.5, 95.0, 2.4]
      ], { samplesPerSeg: 5, capStart: 'pointed', capEnd: 'pointed', tipStartLen: 2.2, tipEndLen: 2.2 });
      b.addPolygon({
        id: 'wave_left_outer',
        z: 0.16,
        points: waveLO.points,
        spine: waveLO.spine,
        fill: PAL.skyLight,
        fill2: PAL.skyMid,
        stroke: PAL.ink,
        strokeWidth: 1.75,
        material: 'feather',
        inflate: 0.44,
        maxRadius: 7,
        textureAngle: -1.4,
        inkRole: 'main'
      });
      var waveLI = ribbonFromSpine([
        [71.5, 72.5, 2.0],
        [63.5, 82.0, 3.0],
        [70.0, 92.5, 2.0]
      ], { samplesPerSeg: 4, capStart: 'pointed', capEnd: 'pointed', tipStartLen: 1.8, tipEndLen: 1.8 });
      b.addPolygon({
        id: 'wave_left_inner',
        z: 0.20,
        points: waveLI.points,
        fill: PAL.goldHi,
        fill2: PAL.gold,
        stroke: PAL.inkSoft,
        strokeWidth: 1.45,
        material: 'gold',
        inflate: 0.38,
        maxRadius: 6,
        textureAngle: -1.4,
        inkRole: 'detail'
      });

      var waveRO = ribbonFromSpine([
        [137.0, 68.0, 2.2],
        [149.5, 80.5, 3.6],
        [141.5, 95.0, 2.4]
      ], { samplesPerSeg: 5, capStart: 'pointed', capEnd: 'pointed', tipStartLen: 2.2, tipEndLen: 2.2 });
      b.addPolygon({
        id: 'wave_right_outer',
        z: 0.18,
        points: waveRO.points,
        spine: waveRO.spine,
        fill: PAL.skyLight,
        fill2: PAL.skyMid,
        stroke: PAL.ink,
        strokeWidth: 1.75,
        material: 'feather',
        inflate: 0.44,
        maxRadius: 7,
        textureAngle: 1.4,
        inkRole: 'main'
      });
      var waveRI = ribbonFromSpine([
        [124.5, 72.5, 2.0],
        [132.5, 82.0, 3.0],
        [126.0, 92.5, 2.0]
      ], { samplesPerSeg: 4, capStart: 'pointed', capEnd: 'pointed', tipStartLen: 1.8, tipEndLen: 1.8 });
      b.addPolygon({
        id: 'wave_right_inner',
        z: 0.22,
        points: waveRI.points,
        fill: PAL.goldHi,
        fill2: PAL.gold,
        stroke: PAL.inkSoft,
        strokeWidth: 1.45,
        material: 'gold',
        inflate: 0.38,
        maxRadius: 6,
        textureAngle: 1.4,
        inkRole: 'detail'
      });

      /* 上段「辛」の冠飾り（V字〜U字の響き笛・冠） */
      var crownArch = ribbonFromSpine([
        [67.0, 34.0, 3.2],
        [75.5, 53.0, 4.4],
        [98.0, 62.5, 5.2],
        [120.5, 53.0, 4.4],
        [129.0, 34.0, 3.2]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'crown_arch',
        z: 0.30,
        points: crownArch.points,
        spine: crownArch.spine,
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

      /* 中央の縦柱（言葉の針・管柱） */
      var centerStem = ribbonFromSpine([
        [98.0, 33.5, 3.4],
        [98.0, 62.0, 4.8],
        [98.0, 92.0, 4.6],
        [98.0, 118.0, 3.8]
      ], { samplesPerSeg: 4, capStart: 'pointed', capEnd: 'round', tipStartLen: 2.2 });
      b.addPolygon({
        id: 'center_stem',
        z: 0.36,
        points: centerStem.points,
        spine: centerStem.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'wood',
        inflate: 0.58,
        maxRadius: 9,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 中段の 2 段横木（響板・言の横画骨格） */
      var barTop = ribbonFromSpine([
        [63.0, 77.5, 3.5],
        [98.0, 76.0, 4.3],
        [133.0, 77.5, 3.5]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'resonator_top',
        z: 0.42,
        points: barTop.points,
        spine: barTop.spine,
        fill: PAL.gold,
        fill2: PAL.woodMid,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'gold',
        inflate: 0.52,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'main'
      });

      var barMid = ribbonFromSpine([
        [72.0, 99.5, 3.2],
        [98.0, 98.5, 3.8],
        [124.0, 99.5, 3.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'resonator_mid',
        z: 0.46,
        points: barMid.points,
        spine: barMid.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'wood',
        inflate: 0.48,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 中央結びの宝玉装飾・彫金ハイライト */
      b.addPolygon({
        id: 'crown_gem',
        z: 0.52,
        points: circlePolygon(98.0, 62.0, 5.4, 20),
        fill: PAL.vermilion,
        fill2: PAL.vermilion2,
        stroke: PAL.ink,
        strokeWidth: 1.4,
        material: 'gold',
        inflate: 0.62,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'crown_hi',
        z: 0.56,
        points: sampleOpenSpline([[72.0, 42.0], [83.0, 54.0], [98.0, 58.0], [113.0, 54.0], [124.0, 42.0]], 3),
        taper: [0.4, 0.4],
        stroke: PAL.goldCore,
        strokeWidth: 1.1,
        opacity: 0.78,
        material: 'gold',
        carve: 0.34,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'bar_hi',
        z: 0.58,
        points: [[68.0, 75.0], [98.0, 73.8], [128.0, 75.0]],
        taper: [0.45, 0.45],
        stroke: PAL.goldCore,
        strokeWidth: 1.0,
        opacity: 0.72,
        material: 'gold',
        carve: 0.30,
        inkRole: 'detail'
      });

      /* 下部の開いた口＋内部に響く音の輝き印 */
      drawMouthRig(b, {
        cx: 98.0,
        cy: 142.5,
        rx: 32.0,
        ry: 21.5,
        zBase: 0.60,
        zSpan: 0.34,
        idPrefix: 'mouth_',
        soundMark: true
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 2. 学（会意・旧字「學」/ 小篆原典）
   * Stage 1 BBox: [55.6..144.4, 24.4..175.6] (88.8×151.2) 重心 (99.9, 89.7)
   * ※筆モチーフ厳禁：交差算木（爻）＋両手＋屋根（冖）＋子ども（子）
   * ========================================================================== */
  P.registerChar('学', {
    meta: {
      grade: 1,
      group: 'life',
      kind: 'compound',
      stage1Label: '小篆',
      officialMemo: '旧字『學』は、屋根の下で交差する木組み・算木（爻）を用いて子どもが学ぶ形'
    },
    build: function () {
      var b = createBuilder('gaku_');

      /* 1) 上段中央の交差算木「爻」（上下 2 段の × 木組み） */
      var sticks = [
        { id: 'sangi_tl', pts: [[86.0, 26.5, 2.7], [100.0, 40.5, 2.9], [113.5, 53.5, 2.7]], z: 0.16, fill: PAL.bambooLight, fill2: PAL.bambooDark },
        { id: 'sangi_tr', pts: [[113.5, 26.5, 2.7], [100.0, 40.5, 2.9], [86.0, 53.5, 2.7]], z: 0.20, fill: PAL.woodLight, fill2: PAL.woodDark },
        { id: 'sangi_bl', pts: [[85.5, 54.0, 2.7], [100.0, 67.5, 2.9], [114.0, 80.5, 2.7]], z: 0.24, fill: PAL.woodLight, fill2: PAL.woodDark },
        { id: 'sangi_br', pts: [[114.0, 54.0, 2.7], [100.0, 67.5, 2.9], [85.5, 80.5, 2.7]], z: 0.28, fill: PAL.bambooLight, fill2: PAL.bambooDark }
      ];
      for (var si = 0; si < sticks.length; si++) {
        var st = sticks[si];
        var rib = ribbonFromSpine(st.pts, { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
        b.addPolygon({
          id: st.id,
          z: st.z,
          points: rib.points,
          spine: rib.spine,
          fill: st.fill,
          fill2: st.fill2,
          stroke: PAL.ink,
          strokeWidth: 1.75,
          material: 'wood',
          inflate: 0.50,
          maxRadius: 7,
          textureAngle: si % 2 === 0 ? 0.78 : -0.78,
          inkRole: 'main'
        });
      }
      /* 算木交点の結び金点 */
      b.addPolygon({
        id: 'sangi_knot_1',
        z: 0.31,
        points: circlePolygon(100.0, 40.5, 2.8, 16),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.0,
        material: 'gold',
        inflate: 0.42,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'sangi_knot_2',
        z: 0.32,
        points: circlePolygon(100.0, 67.5, 2.8, 16),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.0,
        material: 'gold',
        inflate: 0.42,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 2) 左右から算木を包み支える両手（臼） */
      var leftPalm = ribbonFromSpine([
        [78.0, 27.5, 3.3],
        [63.0, 40.5, 4.6],
        [60.0, 61.5, 4.9],
        [65.5, 81.5, 4.4]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'hand_left_main',
        z: 0.36,
        points: leftPalm.points,
        spine: leftPalm.spine,
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'skin',
        inflate: 0.56,
        maxRadius: 8,
        textureAngle: 1.5,
        inkRole: 'main'
      });
      var leftFingers = [
        [[63.0, 45.0, 2.2], [75.5, 44.5, 2.0]],
        [[61.5, 62.5, 2.2], [74.5, 62.0, 2.0]]
      ];
      for (var lf = 0; lf < leftFingers.length; lf++) {
        var lfr = ribbonFromSpine(leftFingers[lf], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
        b.addPolygon({
          id: 'hand_l_finger_' + lf,
          z: 0.38 + lf * 0.01,
          points: lfr.points,
          fill: PAL.skin,
          fill2: PAL.skin2,
          stroke: PAL.ink,
          strokeWidth: 1.5,
          material: 'skin',
          inflate: 0.42,
          maxRadius: 5,
          textureAngle: 0,
          inkRole: 'detail'
        });
      }

      var rightPalm = ribbonFromSpine([
        [122.0, 27.5, 3.3],
        [137.0, 40.5, 4.6],
        [140.0, 61.5, 4.9],
        [134.5, 81.5, 4.4]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'hand_right_main',
        z: 0.37,
        points: rightPalm.points,
        spine: rightPalm.spine,
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'skin',
        inflate: 0.56,
        maxRadius: 8,
        textureAngle: 1.64,
        inkRole: 'main'
      });
      var rightFingers = [
        [[137.0, 45.0, 2.2], [124.5, 44.5, 2.0]],
        [[138.5, 62.5, 2.2], [125.5, 62.0, 2.0]]
      ];
      for (var rf = 0; rf < rightFingers.length; rf++) {
        var rfr = ribbonFromSpine(rightFingers[rf], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
        b.addPolygon({
          id: 'hand_r_finger_' + rf,
          z: 0.40 + rf * 0.01,
          points: rfr.points,
          fill: PAL.skin,
          fill2: PAL.skin2,
          stroke: PAL.ink,
          strokeWidth: 1.5,
          material: 'skin',
          inflate: 0.42,
          maxRadius: 5,
          textureAngle: 0,
          inkRole: 'detail'
        });
      }

      /* 3) 中段の学び舎の覆い屋根「冖」（左右の短い軒柱＋上部の美しい瓦庇） */
      var eaveL = ribbonFromSpine([
        [60.0, 91.0, 4.2],
        [59.0, 111.0, 3.4]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'school_eave_l',
        z: 0.46,
        points: eaveL.points,
        spine: eaveL.spine,
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'wood',
        inflate: 0.48,
        maxRadius: 7,
        textureAngle: 1.57,
        inkRole: 'main'
      });
      var eaveR = ribbonFromSpine([
        [140.0, 91.0, 4.2],
        [141.0, 111.0, 3.4]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'school_eave_r',
        z: 0.47,
        points: eaveR.points,
        spine: eaveR.spine,
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'wood',
        inflate: 0.48,
        maxRadius: 7,
        textureAngle: 1.57,
        inkRole: 'main'
      });
      var roofBeam = ribbonFromSpine([
        [57.5, 92.5, 4.6],
        [78.0, 88.0, 5.2],
        [100.0, 86.5, 5.5],
        [122.0, 88.0, 5.2],
        [142.5, 92.5, 4.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'school_roof',
        z: 0.50,
        points: roofBeam.points,
        spine: roofBeam.spine,
        fill: EXTRA.clayRoof,
        fill2: EXTRA.clayRoof2,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'wood',
        inflate: 0.58,
        maxRadius: 10,
        textureAngle: 0,
        inkRole: 'main'
      });
      b.addPolyline({
        id: 'school_roof_hi',
        z: 0.53,
        points: [[63.0, 90.0], [100.0, 85.0], [137.0, 90.0]],
        taper: [0.45, 0.45],
        stroke: EXTRA.clayRoofHi,
        strokeWidth: 1.25,
        opacity: 0.80,
        material: 'wood',
        carve: 0.34,
        inkRole: 'detail'
      });

      /* 4) 下段の学ぶ子ども「子」 */
      drawChildRig(b, {
        cx: 100.0,
        topY: 102.0,
        botY: 175.0,
        armSpan: 27.0,
        zBase: 0.56,
        zSpan: 0.40,
        idPrefix: 'child_',
        clothLight: PAL.clothLight,
        clothDark: PAL.cloth,
        bodyFill: PAL.cloth,
        bodyFill2: PAL.cloth2
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 3. 気（形声・会意 / 旧字「氣」小篆原典）
   * Stage 1 BBox: [55.1..144.9, 24.4..175.6] (89.8×151.2) 重心 (95.0, 101.2)
   * ========================================================================== */
  P.registerChar('気', {
    meta: {
      grade: 1,
      group: 'life',
      kind: 'compound',
      stage1Label: '小篆',
      officialMemo: '立ちのぼる雲気や湯気（气）に米を合わせた旧字『氣』を略した字'
    },
    build: function (opts) {
      var seed = (opts && opts.seed) || 103;
      var b = createBuilder('ki_air_');

      /* 淡く漂う湯気・雲気のオーラ（glow） */
      b.addPolygon({
        id: 'steam_aura',
        z: 0.03,
        points: organicBlob({ cx: 99, cy: 96, rx: 46, ry: 68, points: 32, seed: seed }),
        fill: EXTRA.cloudWhite,
        fill2: PAL.skyLight,
        opacity: 0.28,
        stroke: null,
        strokeWidth: 0,
        material: 'feather',
        inflate: 0.14,
        maxRadius: 20,
        textureAngle: -0.4,
        inkRole: 'glow'
      });

      /* 1) 上段の 2 条の雲気・湯気（气の上2本） */
      var wisp1 = ribbonFromSpine([
        [63.0, 46.5, 3.0],
        [75.5, 33.0, 4.6],
        [102.0, 29.0, 4.8],
        [130.0, 28.5, 3.6]
      ], { samplesPerSeg: 5, capStart: 'pointed', capEnd: 'round', tipStartLen: 2.8 });
      b.addPolygon({
        id: 'cloud_wisp_1',
        z: 0.18,
        points: wisp1.points,
        spine: wisp1.spine,
        fill: EXTRA.cloudWhite,
        fill2: EXTRA.cloudTint,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'feather',
        inflate: 0.56,
        maxRadius: 10,
        textureAngle: -0.15,
        inkRole: 'main'
      });
      b.addPolyline({
        id: 'cloud_wisp_1_hi',
        z: 0.22,
        points: sampleOpenSpline([[72.0, 36.0], [98.0, 28.0], [124.0, 27.5]], 3),
        taper: [0.45, 0.35],
        stroke: PAL.white,
        strokeWidth: 1.25,
        opacity: 0.85,
        material: 'feather',
        carve: 0.32,
        inkRole: 'detail'
      });

      var wisp2 = ribbonFromSpine([
        [60.0, 62.5, 3.2],
        [82.0, 52.0, 4.5],
        [108.0, 50.5, 4.4],
        [127.0, 51.5, 3.2]
      ], { samplesPerSeg: 5, capStart: 'pointed', capEnd: 'round', tipStartLen: 2.6 });
      b.addPolygon({
        id: 'cloud_wisp_2',
        z: 0.26,
        points: wisp2.points,
        spine: wisp2.spine,
        fill: EXTRA.cloudWhite,
        fill2: EXTRA.cloudTint,
        stroke: PAL.ink,
        strokeWidth: 1.95,
        material: 'feather',
        inflate: 0.54,
        maxRadius: 9,
        textureAngle: -0.1,
        inkRole: 'main'
      });

      /* 2) 第 3 条の大雲気（左から右へ横切り、右端を包み込んで下端で優美に跳ねる） */
      var wisp3 = ribbonFromSpine([
        [57.5, 76.5, 3.6],
        [82.0, 71.0, 4.6],
        [114.0, 71.5, 4.8],
        [135.5, 84.0, 5.2],
        [139.5, 118.0, 5.2],
        [140.0, 152.0, 4.8],
        [143.5, 170.5, 3.2]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'pointed', tipEndLen: 3.4 });
      b.addPolygon({
        id: 'cloud_wisp_3',
        z: 0.34,
        points: wisp3.points,
        spine: wisp3.spine,
        fill: EXTRA.cloudWhite,
        fill2: PAL.skyLight,
        stroke: PAL.ink,
        strokeWidth: 2.15,
        material: 'feather',
        inflate: 0.58,
        maxRadius: 10,
        textureAngle: 1.2,
        inkRole: 'main'
      });
      b.addPolyline({
        id: 'cloud_wisp_3_flow',
        z: 0.39,
        points: sampleOpenSpline([[66.0, 73.0], [112.0, 70.5], [134.5, 86.0], [138.0, 134.0], [141.0, 165.0]], 4),
        taper: [0.5, 0.3],
        stroke: EXTRA.cloudEdge,
        strokeWidth: 1.1,
        opacity: 0.68,
        material: 'feather',
        carve: -0.25,
        inkRole: 'detail'
      });

      /* 3) 懐に包まれた「米」（稲茎の十字＋ふっくらした米粒群） */
      var riceStemV = ribbonFromSpine([
        [94.0, 92.5, 2.8],
        [94.0, 132.0, 3.4],
        [94.0, 172.0, 2.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'rice_stem_v',
        z: 0.48,
        points: riceStemV.points,
        spine: riceStemV.spine,
        fill: EXTRA.riceGold,
        fill2: PAL.woodMid,
        stroke: PAL.ink,
        strokeWidth: 1.85,
        material: 'wood',
        inflate: 0.48,
        maxRadius: 7,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      var riceStemH = ribbonFromSpine([
        [66.0, 132.0, 2.6],
        [94.0, 132.0, 3.2],
        [123.0, 132.0, 2.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'rice_stem_h',
        z: 0.52,
        points: riceStemH.points,
        spine: riceStemH.spine,
        fill: EXTRA.riceGold,
        fill2: PAL.woodMid,
        stroke: PAL.ink,
        strokeWidth: 1.8,
        material: 'wood',
        inflate: 0.46,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 四隅と中央のふっくら米粒（6粒で豊かな実りを表現） */
      var grains = [
        { cx: 76.0, cy: 111.5, rx: 7.4, ry: 11.8, rot: -0.52, role: 'main' },
        { cx: 112.0, cy: 111.5, rx: 7.4, ry: 11.8, rot: 0.52, role: 'main' },
        { cx: 75.5, cy: 152.5, rx: 7.6, ry: 12.2, rot: 0.48, role: 'main' },
        { cx: 112.5, cy: 152.5, rx: 7.6, ry: 12.2, rot: -0.48, role: 'main' },
        { cx: 94.0, cy: 107.0, rx: 5.2, ry: 8.2, rot: 0.0, role: 'detail' },
        { cx: 94.0, cy: 157.0, rx: 5.2, ry: 8.2, rot: 0.0, role: 'detail' }
      ];
      for (var gi = 0; gi < grains.length; gi++) {
        var g = grains[gi];
        b.addPolygon({
          id: 'rice_grain_' + gi,
          z: 0.62 + gi * 0.035,
          points: ellipsePolygon(g.cx, g.cy, g.rx, g.ry, g.rot, 20),
          fill: EXTRA.riceLight,
          fill2: EXTRA.riceMid,
          stroke: PAL.ink,
          strokeWidth: 1.65,
          material: 'cloth',
          inflate: 0.64,
          maxRadius: 8,
          textureAngle: g.rot,
          inkRole: g.role
        });
        /* 米粒のつやハイライト筋 */
        var dx = -Math.sin(g.rot) * g.ry * 0.45;
        var dy = Math.cos(g.rot) * g.ry * 0.45;
        var nx = Math.cos(g.rot) * g.rx * 0.28;
        var ny = Math.sin(g.rot) * g.rx * 0.28;
        b.addPolyline({
          id: 'rice_grain_hi_' + gi,
          z: 0.635 + gi * 0.035,
          points: [
            [g.cx - dx - nx, g.cy - dy - ny],
            [g.cx + dx - nx, g.cy + dy - ny]
          ],
          taper: [0.4, 0.4],
          stroke: PAL.white,
          strokeWidth: 1.0,
          opacity: 0.85,
          material: 'cloth',
          carve: 0.28,
          inkRole: 'detail'
        });
      }

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 4. 玉（象形 / 甲骨文原典：王との区別点なし）
   * Stage 1 BBox: [59.5..140.5, 24.4..175.6] (81.0×151.2) 重心 (100.2, 94.7)
   * ========================================================================== */
  P.registerChar('玉', {
    meta: {
      grade: 1,
      group: 'life',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: 'ひもに通した三つの宝石（ひすい）の形から生まれた字'
    },
    build: function (opts) {
      var seed = (opts && opts.seed) || 104;
      var b = createBuilder('tama_');

      /* 翡翠の清らかな光輪（glow） */
      b.addPolygon({
        id: 'jade_aura',
        z: 0.03,
        points: organicBlob({ cx: 100, cy: 98, rx: 48, ry: 72, points: 32, seed: seed }),
        fill: EXTRA.jadeLight,
        fill2: PAL.jade,
        opacity: 0.18,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.14,
        maxRadius: 22,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 上端の結び輪・下端の房飾りを含む中央の赤い組紐（y=25..175） */
      b.addPolygon({
        id: 'cord_top_loop',
        z: 0.16,
        points: ellipsePolygon(100.0, 31.0, 6.4, 6.4, 0, 20),
        fill: PAL.vermilion,
        fill2: PAL.vermilion2,
        stroke: PAL.ink,
        strokeWidth: 1.7,
        material: 'cloth',
        inflate: 0.48,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'cord_top_hole',
        z: 0.19,
        points: circlePolygon(100.0, 31.0, 2.5, 16),
        fill: PAL.paper,
        fill2: PAL.clothTrim,
        stroke: PAL.inkSoft,
        strokeWidth: 0.9,
        material: 'cloth',
        inflate: 0.12,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });

      var cordMain = ribbonFromSpine([
        [100.0, 34.0, 3.6],
        [100.0, 96.0, 3.8],
        [100.0, 168.0, 3.6]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'cord_spine',
        z: 0.24,
        points: cordMain.points,
        spine: cordMain.spine,
        fill: PAL.vermilion,
        fill2: PAL.vermilion2,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'cloth',
        inflate: 0.54,
        maxRadius: 7,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 下端の結び玉と小さな紅房 */
      b.addPolygon({
        id: 'cord_tassel',
        z: 0.28,
        points: teardropPolygon({ cx: 100.0, cy: 169.5, rx: 5.5, ry: 6.2, rotDeg: 180, points: 20 }),
        fill: PAL.vermilion,
        fill2: PAL.vermilion2,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'cloth',
        inflate: 0.46,
        maxRadius: 6,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 3 枚の端正な翡翠（ひすい）平玉プレート（上 y=44 / 中 y=96 / 下 y=148） */
      var jadeYs = [45.0, 96.0, 147.0];
      for (var ji = 0; ji < jadeYs.length; ji++) {
        var jy = jadeYs[ji];
        var jz = 0.36 + ji * 0.16;

        /* 外側の角丸面取り翡翠プレート */
        b.addPolygon({
          id: 'jade_plate_' + ji,
          z: jz,
          points: roundedRectPolygon(60.5, jy - 11.5, 79.0, 23.0, 8.5, 36),
          fill: PAL.jade,
          fill2: EXTRA.jadeDeep,
          stroke: PAL.ink,
          strokeWidth: 2.2,
          material: 'gold',
          inflate: 0.72,
          maxRadius: 12,
          textureAngle: -0.25,
          inkRole: 'main'
        });

        /* 内側の透き通る明翡翠ベベル面 */
        b.addPolygon({
          id: 'jade_inner_' + ji,
          z: jz + 0.03,
          points: roundedRectPolygon(66.5, jy - 7.5, 67.0, 15.0, 5.5, 28),
          fill: EXTRA.jadeLight,
          fill2: PAL.jade,
          opacity: 0.84,
          stroke: null,
          strokeWidth: 0,
          material: 'gold',
          inflate: 0.48,
          maxRadius: 8,
          textureAngle: -0.2,
          inkRole: 'detail'
        });

        /* 斜めガラス光沢ハイライト */
        b.addPolyline({
          id: 'jade_gloss_' + ji,
          z: jz + 0.06,
          points: [[69.0, jy - 5.2], [90.0, jy - 5.2]],
          taper: [0.45, 0.25],
          stroke: EXTRA.jadeHi,
          strokeWidth: 1.5,
          opacity: 0.88,
          material: 'gold',
          carve: 0.38,
          inkRole: 'detail'
        });
        b.addPolyline({
          id: 'jade_gloss_r_' + ji,
          z: jz + 0.07,
          points: [[112.0, jy + 4.8], [131.0, jy + 4.8]],
          taper: [0.3, 0.45],
          stroke: EXTRA.jadeHi,
          strokeWidth: 1.1,
          opacity: 0.72,
          material: 'gold',
          carve: 0.30,
          inkRole: 'detail'
        });

        /* 中央の金金具留め＋前面を通る組紐の結びアクセント */
        b.addPolygon({
          id: 'jade_clasp_' + ji,
          z: jz + 0.10,
          points: roundedRectPolygon(94.5, jy - 12.2, 11.0, 24.4, 3.2, 20),
          fill: PAL.gold,
          fill2: PAL.gold2,
          stroke: PAL.ink,
          strokeWidth: 1.5,
          material: 'gold',
          inflate: 0.56,
          maxRadius: 6,
          textureAngle: 1.57,
          inkRole: 'detail'
        });
        b.addPolyline({
          id: 'jade_cord_over_' + ji,
          z: jz + 0.12,
          points: [[100.0, jy - 10.0], [100.0, jy + 10.0]],
          taper: [0.85, 0.85],
          stroke: PAL.vermilion,
          strokeWidth: 2.1,
          opacity: 0.92,
          material: 'cloth',
          carve: 0.32,
          inkRole: 'detail'
        });
      }

      /* 翡翠のきらめき星（glow） */
      b.addPolygon({
        id: 'jade_spark_1',
        z: 0.92,
        points: sparkleStarPolygon(71.0, 41.0, 5.6, 1.5),
        fill: PAL.white,
        fill2: EXTRA.jadeHi,
        opacity: 0.90,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.22,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'glow'
      });
      b.addPolygon({
        id: 'jade_spark_2',
        z: 0.94,
        points: sparkleStarPolygon(128.0, 92.0, 5.2, 1.4),
        fill: PAL.white,
        fill2: EXTRA.jadeHi,
        opacity: 0.88,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.22,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'glow'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 5. 金（形声・単一シーン登録 / 西周金文原典：左に2つの金属塊〈呂〉＋右上に口を伏せた鈴〈今〉＋右下に青銅の斧〈王〉）
   * Stage 1 BBox: [39.6..160.4, 24.4..175.6] (120.8×151.2) 重心 (100.0, 100.0)
   * ========================================================================== */
  P.registerChar('金', {
    meta: {
      grade: 1,
      group: 'life',
      kind: 'phono',
      stage1Label: '金文',
      officialMemo: '金属の塊と青銅の斧の意味と、音を表す「キン（今）」を合わせた字'
    },
    build: function () {
      var b = createBuilder('kane_');

      /* ----------------------------------------------------------------------
       * 0) 背景の柔らかな光輪・接地影（glow）
       * -------------------------------------------------------------------- */
      b.addPolygon({
        id: 'ingot_top_aura',
        z: 0.03,
        points: ellipsePolygon(58.5, 86.0, 22.0, 15.0, -0.18, 24),
        fill: PAL.goldHi,
        fill2: PAL.gold,
        opacity: 0.24,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.16,
        maxRadius: 13,
        textureAngle: 0,
        inkRole: 'glow'
      });
      b.addPolygon({
        id: 'ingot_bot_aura',
        z: 0.04,
        points: ellipsePolygon(63.5, 127.0, 22.0, 15.0, 0.16, 24),
        fill: PAL.goldHi,
        fill2: PAL.gold,
        opacity: 0.24,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.16,
        maxRadius: 13,
        textureAngle: 0,
        inkRole: 'glow'
      });
      b.addPolygon({
        id: 'bell_aura',
        z: 0.06,
        points: ellipsePolygon(125.0, 54.0, 32.0, 24.0, 0, 24),
        fill: PAL.goldHi,
        fill2: EXTRA.bronzeGold,
        opacity: 0.15,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.14,
        maxRadius: 14,
        textureAngle: 0,
        inkRole: 'glow'
      });
      b.addPolygon({
        id: 'axe_shadow',
        z: 0.08,
        points: ellipsePolygon(125.0, 173.5, 30.0, 4.4, 0, 24),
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

      /* ----------------------------------------------------------------------
       * 1) 右下：刃を下に向けた青銅の斧（小1「王」と同モチーフ・金文右下「王」形）
       *    配置範囲: x≈94..156, y≈83..174.5（上の鈴と明確に空間分離）
       * -------------------------------------------------------------------- */
      /* 縦に貫く木柄軸 */
      var axeShaft = ribbonFromSpine([
        [125.0, 86.0, 4.7],
        [125.0, 108.0, 5.1],
        [125.0, 132.0, 5.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'axe_shaft',
        z: 0.16,
        points: axeShaft.points,
        spine: axeShaft.spine,
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'wood',
        inflate: 0.56,
        maxRadius: 9,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 木柄上端の黄金柄頭キャップ */
      b.addPolygon({
        id: 'axe_pommel',
        z: 0.20,
        points: roundedRectPolygon(118.0, 83.2, 14.0, 5.8, 2.2, 18),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'gold',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 木柄の縦木目 */
      b.addPolyline({
        id: 'axe_shaft_grain',
        z: 0.22,
        points: [[123.6, 91.0], [123.4, 113.0]],
        taper: [0.55, 0.55],
        stroke: PAL.woodHi,
        strokeWidth: 1.0,
        opacity: 0.55,
        material: 'wood',
        carve: 0.25,
        inkRole: 'detail'
      });

      /* 中段の横木・青銅ソケット締め具（金文の中段横画 x≈101..149, y≈115..128 に対応） */
      var axeSocketPts = sampleClosedSpline([
        [101.5, 116.5],
        [125.0, 114.8],
        [148.5, 116.5],
        [147.0, 126.5],
        [125.0, 128.2],
        [103.0, 126.5]
      ], 4);
      b.addPolygon({
        id: 'axe_socket',
        z: 0.28,
        points: axeSocketPts,
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'gold',
        inflate: 0.54,
        maxRadius: 9,
        textureAngle: 0,
        inkRole: 'main'
      });
      b.addPolyline({
        id: 'axe_socket_line',
        z: 0.32,
        points: [[104.5, 121.5], [145.5, 121.5]],
        taper: [0.75, 0.75],
        stroke: PAL.inkSoft,
        strokeWidth: 1.15,
        opacity: 0.76,
        material: 'gold',
        carve: -0.32,
        inkRole: 'detail'
      });

      /* 下段：三日月弧状・扇状に広がる重厚な青銅斧刃（「王」と共通の緑青青銅パレット） */
      var axeBladePts = sampleClosedSpline([
        [113.0, 126.5],
        [125.0, 125.5],
        [137.0, 126.5],
        [146.5, 140.5],
        [156.0, 156.0],
        [152.5, 166.0],
        [139.5, 172.5],
        [125.0, 174.5],
        [110.5, 172.5],
        [97.5, 166.0],
        [94.0, 156.0],
        [103.5, 140.5]
      ], 5);
      b.addPolygon({
        id: 'axe_blade',
        z: 0.36,
        points: axeBladePts,
        spine: [
          [125.0, 130.0, 12],
          [125.0, 148.0, 20],
          [125.0, 164.0, 16]
        ],
        fill: PAL.jade2,
        fill2: PAL.mountainDark,
        stroke: PAL.ink,
        strokeWidth: 2.35,
        material: 'gold',
        inflate: 0.66,
        maxRadius: 16,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 斧刃下縁の銀白研ぎ刃ベベル帯 */
      var axeBevelPts = sampleClosedSpline([
        [96.8, 158.0],
        [109.5, 164.5],
        [125.0, 166.5],
        [140.5, 164.5],
        [153.2, 158.0],
        [150.8, 165.2],
        [138.8, 171.6],
        [125.0, 173.6],
        [111.2, 171.6],
        [99.2, 165.2]
      ], 4);
      b.addPolygon({
        id: 'axe_bevel',
        z: 0.42,
        points: axeBevelPts,
        fill: PAL.silver,
        fill2: PAL.stoneMid,
        opacity: 0.92,
        stroke: PAL.ink,
        strokeWidth: 1.3,
        material: 'gold',
        inflate: 0.38,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 青銅斧中央の黄金円紋レリーフ＆左右対称渦紋（「王」と共通意匠） */
      b.addPolygon({
        id: 'axe_medallion',
        z: 0.48,
        points: circlePolygon(125.0, 147.0, 7.6, 24),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.45,
        material: 'gold',
        inflate: 0.50,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'axe_medallion_core',
        z: 0.51,
        points: circlePolygon(125.0, 147.0, 3.4, 16),
        fill: PAL.goldHi,
        fill2: PAL.gold,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.32,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'axe_relief_l',
        z: 0.54,
        points: sampleOpenSpline([[115.0, 142.5], [108.5, 147.5], [112.0, 154.5]], 3),
        taper: [0.65, 0.45],
        stroke: PAL.goldHi,
        strokeWidth: 1.25,
        opacity: 0.85,
        material: 'gold',
        carve: 0.32,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'axe_relief_r',
        z: 0.55,
        points: sampleOpenSpline([[135.0, 142.5], [141.5, 147.5], [138.0, 154.5]], 3),
        taper: [0.65, 0.45],
        stroke: PAL.goldHi,
        strokeWidth: 1.25,
        opacity: 0.85,
        material: 'gold',
        carve: 0.32,
        inkRole: 'detail'
      });

      /* 刃先ハイライト線 */
      b.addPolyline({
        id: 'axe_edge_glint',
        z: 0.58,
        points: sampleOpenSpline([[105.0, 167.8], [125.0, 171.6], [145.0, 167.8]], 4),
        taper: [0.4, 0.4],
        stroke: PAL.white,
        strokeWidth: 1.4,
        opacity: 0.86,
        material: 'gold',
        carve: 0.36,
        inkRole: 'detail'
      });

      /* ----------------------------------------------------------------------
       * 2) 右上：口を下に向けた金属の鈴（音符「今」、x≈93..157, y≈25..73.5）
       * -------------------------------------------------------------------- */
      /* 頂点の吊り環（鈕：古代青銅鈴の半環つまみ） */
      b.addPolygon({
        id: 'bell_ring',
        z: 0.62,
        points: arcBandPolygon(125.0, 31.5, 6.6, 2.9, -Math.PI * 1.02, Math.PI * 0.02, 18),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.8,
        material: 'gold',
        inflate: 0.46,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 鈴本体（A字〜釣鐘形に裾へ広がる青銅・真鍮の胴体） */
      var bellBodyPts = sampleClosedSpline([
        [116.5, 32.0],
        [125.0, 30.4],
        [133.5, 32.0],
        [144.0, 45.5],
        [155.5, 64.5],
        [144.0, 68.5],
        [125.0, 69.5],
        [106.0, 68.5],
        [94.5, 64.5],
        [106.0, 45.5]
      ], 4);
      b.addPolygon({
        id: 'bell_body',
        z: 0.66,
        points: bellBodyPts,
        spine: [
          [125.0, 32.5, 8],
          [125.0, 48.5, 17],
          [125.0, 64.5, 25]
        ],
        fill: EXTRA.bronzeGold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'gold',
        inflate: 0.66,
        maxRadius: 15,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 鈴の左斜面ハイライト（金属の丸み・光沢） */
      var bellSheenPts = sampleClosedSpline([
        [117.5, 35.5],
        [122.0, 35.0],
        [113.5, 59.5],
        [104.8, 59.0]
      ], 3);
      b.addPolygon({
        id: 'bell_sheen',
        z: 0.69,
        points: bellSheenPts,
        fill: PAL.goldCore,
        fill2: PAL.goldHi,
        opacity: 0.56,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.28,
        maxRadius: 6,
        textureAngle: 1.9,
        inkRole: 'detail'
      });

      /* 鈴中腹の鋳造装飾帯 */
      var bellBand = ribbonFromSpine([
        [104.8, 50.5, 2.0],
        [125.0, 52.3, 2.3],
        [145.2, 50.5, 2.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'bell_band',
        z: 0.71,
        points: bellBand.points,
        spine: bellBand.spine,
        fill: PAL.goldHi,
        fill2: PAL.gold,
        stroke: PAL.inkSoft,
        strokeWidth: 1.1,
        material: 'gold',
        inflate: 0.36,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 下端の伏せた開口部の縁リム */
      b.addPolygon({
        id: 'bell_rim',
        z: 0.74,
        points: ellipsePolygon(125.0, 67.2, 31.4, 5.2, 0, 28),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'gold',
        inflate: 0.48,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 伏せた開口部の暗い内腔 */
      b.addPolygon({
        id: 'bell_mouth',
        z: 0.77,
        points: ellipsePolygon(125.0, 67.6, 26.4, 3.4, 0, 26),
        fill: EXTRA.bronzeDark,
        fill2: PAL.inkDeep,
        stroke: PAL.ink,
        strokeWidth: 1.1,
        material: 'gold',
        inflate: 0.24,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 開口部の内側に覗く横印・鈴の舌（金文「今」の内側横画に対応） */
      var bellClapper = ribbonFromSpine([
        [107.5, 68.2, 1.75],
        [125.0, 69.0, 2.05],
        [142.5, 68.2, 1.75]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'bell_clapper',
        z: 0.80,
        points: bellClapper.points,
        spine: bellClapper.spine,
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
      b.addPolygon({
        id: 'bell_clapper_ball',
        z: 0.82,
        points: circlePolygon(125.0, 70.6, 2.8, 18),
        fill: PAL.goldCore,
        fill2: PAL.gold,
        stroke: PAL.ink,
        strokeWidth: 1.2,
        material: 'gold',
        inflate: 0.44,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* ----------------------------------------------------------------------
       * 3) 左側：上下2つの精錬金属塊（銅・青銅インゴット、金文「呂」配置）
       *    上塊 cx≈58.5, cy≈86.0 / 下塊 cx≈63.5, cy≈127.0
       * -------------------------------------------------------------------- */
      function buildIngotPoly(cx, cy, rx, ry, rotDeg) {
        var rad = rotDeg * Math.PI / 180;
        var cosR = Math.cos(rad);
        var sinR = Math.sin(rad);
        var local = [
          [-0.74 * rx, -0.78 * ry],
          [0.0, -0.96 * ry],
          [0.74 * rx, -0.78 * ry],
          [0.98 * rx, 0.08 * ry],
          [0.82 * rx, 0.84 * ry],
          [0.0, 0.98 * ry],
          [-0.82 * rx, 0.84 * ry],
          [-0.98 * rx, 0.08 * ry]
        ];
        var world = [];
        for (var i = 0; i < local.length; i++) {
          var lx = local[i][0];
          var ly = local[i][1];
          world.push([
            round2(cx + lx * cosR - ly * sinR),
            round2(cy + lx * sinR + ly * cosR)
          ]);
        }
        return sampleClosedSpline(world, 3);
      }

      var ingots = [
        { cx: 58.5, cy: 86.0, rx: 18.0, ry: 11.4, rot: -10, id: 'ingot_top', z: 0.85 },
        { cx: 63.5, cy: 127.0, rx: 18.0, ry: 11.4, rot: 9, id: 'ingot_bot', z: 0.91 }
      ];
      for (var ii = 0; ii < ingots.length; ii++) {
        var ig = ingots[ii];
        var rad = ig.rot * Math.PI / 180;
        var cR = Math.cos(rad);
        var sR = Math.sin(rad);

        /* インゴット本体 */
        b.addPolygon({
          id: ig.id + '_body',
          z: ig.z,
          points: buildIngotPoly(ig.cx, ig.cy, ig.rx, ig.ry, ig.rot),
          fill: PAL.gold,
          fill2: PAL.gold2,
          stroke: PAL.ink,
          strokeWidth: 2.15,
          material: 'gold',
          inflate: 0.72,
          maxRadius: 11,
          textureAngle: rad,
          inkRole: 'main'
        });

        /* 上面の切子ハイライト面（精錬金属インゴットの平面反射） */
        var topFacetLocal = [
          [-0.56 * ig.rx, -0.58 * ig.ry],
          [0.02 * ig.rx, -0.74 * ig.ry],
          [0.54 * ig.rx, -0.56 * ig.ry],
          [0.64 * ig.rx, -0.06 * ig.ry],
          [0.0, 0.04 * ig.ry],
          [-0.64 * ig.rx, -0.08 * ig.ry]
        ];
        var topFacetPts = [];
        for (var fi = 0; fi < topFacetLocal.length; fi++) {
          var flx = topFacetLocal[fi][0];
          var fly = topFacetLocal[fi][1];
          topFacetPts.push([
            round2(ig.cx + flx * cR - fly * sR),
            round2(ig.cy + flx * sR + fly * cR)
          ]);
        }
        b.addPolygon({
          id: ig.id + '_facet',
          z: ig.z + 0.02,
          points: sampleClosedSpline(topFacetPts, 3),
          fill: PAL.goldCore,
          fill2: PAL.goldHi,
          opacity: 0.84,
          stroke: null,
          strokeWidth: 0,
          material: 'gold',
          inflate: 0.36,
          maxRadius: 6,
          textureAngle: rad,
          inkRole: 'detail'
        });

        /* 金属塊の稜線ハイライト */
        var r0x = -0.68 * ig.rx, r0y = 0.02 * ig.ry;
        var r1x = 0.0, r1y = 0.14 * ig.ry;
        var r2x = 0.68 * ig.rx, r2y = 0.02 * ig.ry;
        b.addPolyline({
          id: ig.id + '_ridge',
          z: ig.z + 0.04,
          points: [
            [round2(ig.cx + r0x * cR - r0y * sR), round2(ig.cy + r0x * sR + r0y * cR)],
            [round2(ig.cx + r1x * cR - r1y * sR), round2(ig.cy + r1x * sR + r1y * cR)],
            [round2(ig.cx + r2x * cR - r2y * sR), round2(ig.cy + r2x * sR + r2y * cR)]
          ],
          taper: [0.45, 0.45],
          stroke: PAL.goldHi,
          strokeWidth: 1.2,
          opacity: 0.88,
          material: 'gold',
          carve: 0.30,
          inkRole: 'detail'
        });
      }

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 6. 校（形声 composite：木[semantic] ＋ 交[phonetic]）
   * Stage 1 全体: [6.0..196.2, 11.9..188.0]
   * semantic[木]: [6.0..106.0, 11.9..188.0] 中心 (56.0, 100.0)
   * phonetic[交]: [92.0..196.2, 12.0..188.0] 中心 (144.1, 100.0)
   * ========================================================================== */
  P.registerChar('校', {
    meta: {
      grade: 1,
      group: 'life',
      kind: 'phono',
      stage1Label: '甲骨文＋金文',
      officialMemo: '木（きへん）の意味と、音を表す『コウ（交）』を合わせた字'
    },
    phonoParts: function (opts) {
      var seed = (opts && opts.seed) || 106;
      var semScene = buildLeftTreePartScene('kou_ki_', seed);

      /* 音符「交」：正面を向き両脚を膝〜すねで大きく「×」に交差させて立つ人物 */
      var b = createBuilder('kou_maji_');
      var cx = 144.0;

      /* 足元影（glow） */
      b.addPolygon({
        id: 'shadow',
        z: 0.03,
        points: ellipsePolygon(cx, 184.0, 36.0, 6.5, 0, 24),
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

      /* 交差する両脚（腰と交差点の間に明瞭な菱形空間 [131..157, 94..136] を確保） */
      var legBack = ribbonFromSpine([
        [cx - 10.5, 92.0, 6.4],
        [cx - 21.0, 114.0, 6.0],
        [cx - 4.0, 138.0, 5.6],
        [cx + 18.0, 162.0, 5.0],
        [cx + 34.0, 182.0, 4.4]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'leg_cross_back',
        z: 0.18,
        points: legBack.points,
        spine: legBack.spine,
        fill: PAL.cloth2,
        fill2: PAL.clothDark,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'cloth',
        inflate: 0.56,
        maxRadius: 10,
        textureAngle: 1.0,
        inkRole: 'main'
      });

      var legFront = ribbonFromSpine([
        [cx + 10.5, 92.0, 6.4],
        [cx + 21.0, 114.0, 6.0],
        [cx + 4.0, 138.0, 5.6],
        [cx - 18.0, 162.0, 5.0],
        [cx - 34.0, 182.0, 4.4]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'leg_cross_front',
        z: 0.28,
        points: legFront.points,
        spine: legFront.spine,
        fill: PAL.cloth,
        fill2: PAL.cloth2,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'cloth',
        inflate: 0.60,
        maxRadius: 10,
        textureAngle: 2.1,
        inkRole: 'main'
      });

      /* 両足の草履・履物 */
      b.addPolygon({
        id: 'shoe_left',
        z: 0.34,
        points: ellipsePolygon(cx - 36.5, 183.0, 8.2, 4.4, -0.18, 18),
        fill: PAL.woodDark,
        fill2: PAL.hair2,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'wood',
        inflate: 0.38,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'shoe_right',
        z: 0.35,
        points: ellipsePolygon(cx + 36.5, 183.0, 8.2, 4.4, 0.18, 18),
        fill: PAL.woodDark,
        fill2: PAL.hair2,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'wood',
        inflate: 0.38,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 左右に大きく広げた両腕 */
      var armL = ribbonFromSpine([
        [cx - 12.0, 56.0, 6.2],
        [cx - 29.0, 64.0, 5.4],
        [cx - 44.0, 74.0, 4.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'arm_l',
        z: 0.42,
        points: armL.points,
        spine: armL.spine,
        fill: PAL.clothLight,
        fill2: PAL.cloth,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'cloth',
        inflate: 0.56,
        maxRadius: 9,
        textureAngle: 2.7,
        inkRole: 'main'
      });
      var armR = ribbonFromSpine([
        [cx + 12.0, 56.0, 6.2],
        [cx + 29.0, 64.0, 5.4],
        [cx + 44.0, 74.0, 4.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'arm_r',
        z: 0.44,
        points: armR.points,
        spine: armR.spine,
        fill: PAL.clothLight,
        fill2: PAL.cloth,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'cloth',
        inflate: 0.56,
        maxRadius: 9,
        textureAngle: 0.44,
        inkRole: 'main'
      });

      /* 両手 */
      b.addPolygon({
        id: 'hand_l',
        z: 0.48,
        points: circlePolygon(cx - 46.5, 76.0, 4.8, 18),
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'skin',
        inflate: 0.46,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'hand_r',
        z: 0.49,
        points: circlePolygon(cx + 46.5, 76.0, 4.8, 18),
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'skin',
        inflate: 0.46,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 上半身・着物と腰帯 */
      var torsoPts = sampleClosedSpline([
        [cx - 14.5, 50.0],
        [cx + 14.5, 50.0],
        [cx + 17.5, 76.0],
        [cx + 15.0, 96.0],
        [cx, 99.0],
        [cx - 15.0, 96.0],
        [cx - 17.5, 76.0]
      ], 4);
      b.addPolygon({
        id: 'torso',
        z: 0.56,
        points: torsoPts,
        fill: PAL.cloth,
        fill2: PAL.cloth2,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'cloth',
        inflate: 0.66,
        maxRadius: 13,
        textureAngle: 1.57,
        inkRole: 'main'
      });
      var belt = ribbonFromSpine([
        [cx - 15.5, 91.0, 3.3],
        [cx, 92.8, 3.5],
        [cx + 15.5, 91.0, 3.3]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'belt',
        z: 0.62,
        points: belt.points,
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'gold',
        inflate: 0.40,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 頭部・髪・表情 */
      b.addPolygon({
        id: 'head',
        z: 0.72,
        points: ellipsePolygon(cx, 32.0, 14.5, 14.8, 0, 28),
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'skin',
        inflate: 0.72,
        maxRadius: 13,
        textureAngle: 0,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'hair_bun',
        z: 0.75,
        points: ellipsePolygon(cx, 17.5, 7.6, 5.2, 0, 20),
        fill: PAL.hair,
        fill2: PAL.hair2,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'hair',
        inflate: 0.50,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'main'
      });
      var hairCap = sampleClosedSpline([
        [cx - 14.2, 29.5],
        [cx - 11.0, 18.5],
        [cx, 16.5],
        [cx + 11.0, 18.5],
        [cx + 14.2, 29.5],
        [cx + 7.5, 25.0],
        [cx, 26.5],
        [cx - 7.5, 25.0]
      ], 4);
      b.addPolygon({
        id: 'hair_cap',
        z: 0.78,
        points: hairCap,
        fill: PAL.hair,
        fill2: PAL.hair2,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'hair',
        inflate: 0.46,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'eye_l',
        z: 0.84,
        points: [[cx - 6.8, 32.0], [cx - 4.4, 30.8], [cx - 2.2, 32.0]],
        taper: [0.7, 0.7],
        stroke: PAL.ink,
        strokeWidth: 1.25,
        opacity: 0.92,
        material: 'hair',
        carve: -0.35,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'eye_r',
        z: 0.85,
        points: [[cx + 2.2, 32.0], [cx + 4.4, 30.8], [cx + 6.8, 32.0]],
        taper: [0.7, 0.7],
        stroke: PAL.ink,
        strokeWidth: 1.25,
        opacity: 0.92,
        material: 'hair',
        carve: -0.35,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'collar_v',
        z: 0.88,
        points: [[cx - 8.5, 51.0], [cx, 66.0], [cx + 8.5, 51.0]],
        taper: [0.85, 0.85],
        stroke: PAL.clothTrim,
        strokeWidth: 1.7,
        opacity: 0.92,
        material: 'cloth',
        carve: 0.30,
        inkRole: 'detail'
      });

      return [
        { role: 'semantic', part: '木', scene: semScene },
        { role: 'phonetic', part: '交', scene: b.shapes }
      ];
    }
  });

  /* ==========================================================================
   * 7. 糸（象形 / 甲骨文原典：上の房先＋2連の「8の字」撚り絹糸束ループ）
   * Stage 1 BBox: [72.4..127.6, 24.4..175.6] (55.2×151.2) 重心 (101.3, 99.9)
   * ========================================================================== */
  P.registerChar('糸', {
    meta: {
      grade: 1,
      group: 'life',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: 'より合わせた絹糸の束の形から生まれた字'
    },
    build: function () {
      var b = createBuilder('ito_');

      /* 1) 上端のふわっと開いた絹糸の房先（3 房） */
      var tuftL = ribbonFromSpine([
        [98.0, 62.0, 4.0],
        [86.5, 45.0, 4.8],
        [75.5, 28.0, 2.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.6 });
      b.addPolygon({
        id: 'tuft_left',
        z: 0.16,
        points: tuftL.points,
        spine: tuftL.spine,
        fill: EXTRA.silkLight,
        fill2: EXTRA.silkMid,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'cloth',
        inflate: 0.48,
        maxRadius: 8,
        textureAngle: -2.1,
        inkRole: 'main'
      });
      var tuftR = ribbonFromSpine([
        [102.0, 62.0, 4.0],
        [113.5, 45.0, 4.8],
        [124.5, 28.0, 2.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.6 });
      b.addPolygon({
        id: 'tuft_right',
        z: 0.18,
        points: tuftR.points,
        spine: tuftR.spine,
        fill: EXTRA.silkLight,
        fill2: EXTRA.silkMid,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'cloth',
        inflate: 0.48,
        maxRadius: 8,
        textureAngle: -1.0,
        inkRole: 'main'
      });
      var tuftC = ribbonFromSpine([
        [100.0, 63.0, 4.4],
        [100.0, 43.0, 5.2],
        [100.0, 26.5, 3.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.4 });
      b.addPolygon({
        id: 'tuft_center',
        z: 0.22,
        points: tuftC.points,
        spine: tuftC.spine,
        fill: PAL.white,
        fill2: EXTRA.silkMid,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'cloth',
        inflate: 0.54,
        maxRadius: 8,
        textureAngle: -1.57,
        inkRole: 'main'
      });

      /* 2) 中段ループ（y=62..118）と下段ループ（y=118..166）：左右2本の撚り糸が8の字交差して中央に縦長穴を2つ空ける */
      /* 後ろ側を通るS字糸束 */
      var strandBack = ribbonFromSpine([
        [100.0, 62.0, 4.8],
        [114.5, 78.0, 5.6],
        [115.0, 100.0, 5.4],
        [100.0, 118.0, 4.6],
        [85.5, 134.0, 5.4],
        [86.0, 152.0, 5.2],
        [100.0, 166.0, 4.2]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'twist_back',
        z: 0.34,
        points: strandBack.points,
        spine: strandBack.spine,
        fill: EXTRA.silkMid,
        fill2: EXTRA.silkShadow,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'cloth',
        inflate: 0.58,
        maxRadius: 9,
        textureAngle: 1.5,
        inkRole: 'main'
      });

      /* 手前側を通る逆S字糸束（光沢ある絹の立体交差） */
      var strandFront = ribbonFromSpine([
        [100.0, 62.0, 4.8],
        [85.5, 78.0, 5.6],
        [85.0, 100.0, 5.4],
        [100.0, 118.0, 4.8],
        [114.5, 134.0, 5.4],
        [114.0, 152.0, 5.2],
        [100.0, 166.0, 4.2]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'twist_front',
        z: 0.48,
        points: strandFront.points,
        spine: strandFront.spine,
        fill: EXTRA.silkLight,
        fill2: EXTRA.silkMid,
        stroke: PAL.ink,
        strokeWidth: 2.15,
        material: 'cloth',
        inflate: 0.64,
        maxRadius: 10,
        textureAngle: 1.62,
        inkRole: 'main'
      });

      /* 下端の小さな房先 */
      var botTuftL = ribbonFromSpine([
        [98.0, 165.0, 3.0],
        [92.0, 173.5, 1.8]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 1.8 });
      b.addPolygon({
        id: 'bot_tuft_l',
        z: 0.52,
        points: botTuftL.points,
        fill: EXTRA.silkLight,
        fill2: EXTRA.silkMid,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'cloth',
        inflate: 0.36,
        maxRadius: 5,
        textureAngle: 2.1,
        inkRole: 'detail'
      });
      var botTuftR = ribbonFromSpine([
        [102.0, 165.0, 3.0],
        [108.0, 173.5, 1.8]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 1.8 });
      b.addPolygon({
        id: 'bot_tuft_r',
        z: 0.54,
        points: botTuftR.points,
        fill: EXTRA.silkLight,
        fill2: EXTRA.silkMid,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'cloth',
        inflate: 0.36,
        maxRadius: 5,
        textureAngle: 1.0,
        inkRole: 'detail'
      });

      /* 3 箇所の括り紐（朱赤の絹留めバンド） */
      var ties = [
        { y: 62.0, w: 9.0, z: 0.62 },
        { y: 118.0, w: 8.6, z: 0.66 },
        { y: 165.0, w: 7.4, z: 0.70 }
      ];
      for (var ti = 0; ti < ties.length; ti++) {
        var t = ties[ti];
        b.addPolygon({
          id: 'silk_tie_' + ti,
          z: t.z,
          points: roundedRectPolygon(100.0 - t.w, t.y - 3.6, t.w * 2, 7.2, 3.2, 20),
          fill: PAL.vermilion,
          fill2: PAL.vermilion2,
          stroke: PAL.ink,
          strokeWidth: 1.6,
          material: 'cloth',
          inflate: 0.50,
          maxRadius: 6,
          textureAngle: 0,
          inkRole: 'detail'
        });
      }

      /* 絹糸の繊細な縒り筋・光沢ハイライトポリライン */
      var silkLines = [
        [[97.0, 56.0], [87.0, 42.0], [78.0, 30.0]],
        [[103.0, 56.0], [113.0, 42.0], [122.0, 30.0]],
        [[100.0, 55.0], [100.0, 31.0]],
        [[95.0, 68.0], [83.5, 86.0], [88.5, 106.0], [98.0, 114.0]],
        [[105.0, 68.0], [116.5, 86.0], [111.5, 106.0]],
        [[103.0, 123.0], [115.5, 138.0], [111.0, 155.0], [102.0, 161.0]],
        [[96.0, 124.0], [84.5, 140.0], [89.0, 155.0]]
      ];
      for (var sl = 0; sl < silkLines.length; sl++) {
        b.addPolyline({
          id: 'silk_sheen_' + sl,
          z: 0.78 + sl * 0.025,
          points: sampleOpenSpline(silkLines[sl], 4),
          taper: [0.55, 0.35],
          stroke: sl % 2 === 0 ? PAL.white : EXTRA.silkShadow,
          strokeWidth: 1.05,
          opacity: sl % 2 === 0 ? 0.85 : 0.65,
          material: 'cloth',
          carve: sl % 2 === 0 ? 0.28 : -0.24,
          inkRole: 'detail'
        });
      }

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 8. 字（形声 composite：宀[semantic] ＋ 子[phonetic]）
   * Stage 1 全体: [45.2..154.8, 6.0..196.1]
   * semantic[宀]: [45.2..154.8, 6.0..94.0] 中心 (100.0, 50.0)
   * phonetic[子]: [49.1..150.9, 86.0..196.1] 中心 (100.0, 141.1)
   * ========================================================================== */
  P.registerChar('字', {
    meta: {
      grade: 1,
      group: 'life',
      kind: 'phono',
      stage1Label: '甲骨文＋金文',
      officialMemo: '家の屋根（宀）の意味と、音を表す『シ→ジ（子）』を合わせた字'
    },
    phonoParts: function () {
      /* 意符「宀」：棟木から左右へ優美に軒先を垂らす温かな家の屋根 */
      var sem = createBuilder('ji_roof_');

      /* 頂上の棟柱・棟飾り */
      var ridgeCap = ribbonFromSpine([
        [100.0, 8.5, 4.6],
        [100.0, 26.0, 6.2]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      sem.addPolygon({
        id: 'ridge_post',
        z: 0.16,
        points: ridgeCap.points,
        spine: ridgeCap.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'wood',
        inflate: 0.56,
        maxRadius: 9,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 左右の垂れ壁・軒柱（下端 y≈91） */
      var postL = ribbonFromSpine([
        [52.5, 58.0, 5.4],
        [49.5, 76.0, 4.8],
        [48.0, 91.5, 4.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      sem.addPolygon({
        id: 'eave_post_l',
        z: 0.22,
        points: postL.points,
        spine: postL.spine,
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'wood',
        inflate: 0.54,
        maxRadius: 8,
        textureAngle: 1.66,
        inkRole: 'main'
      });
      var postR = ribbonFromSpine([
        [147.5, 58.0, 5.4],
        [150.5, 76.0, 4.8],
        [152.0, 91.5, 4.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      sem.addPolygon({
        id: 'eave_post_r',
        z: 0.24,
        points: postR.points,
        spine: postR.spine,
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'wood',
        inflate: 0.54,
        maxRadius: 8,
        textureAngle: 1.48,
        inkRole: 'main'
      });

      /* 左右へ優美に広がる切妻屋根面 */
      var roofBody = sampleClosedSpline([
        [100.0, 22.0],
        [128.0, 34.0],
        [153.5, 56.0],
        [150.0, 68.0],
        [124.0, 50.0],
        [100.0, 44.0],
        [76.0, 50.0],
        [50.0, 68.0],
        [46.5, 56.0],
        [72.0, 34.0]
      ], 4);
      sem.addPolygon({
        id: 'roof_slope',
        z: 0.42,
        points: roofBody,
        fill: EXTRA.clayRoof,
        fill2: EXTRA.clayRoof2,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'wood',
        inflate: 0.68,
        maxRadius: 15,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 屋根の瓦筋・軒梁ディテール */
      var tileCoords = [
        [[100.0, 26.0], [82.0, 36.0], [56.0, 56.0]],
        [[100.0, 26.0], [118.0, 36.0], [144.0, 56.0]],
        [[86.0, 38.0], [72.0, 50.0]],
        [[114.0, 38.0], [128.0, 50.0]]
      ];
      for (var tc = 0; tc < tileCoords.length; tc++) {
        sem.addPolyline({
          id: 'roof_tile_' + tc,
          z: 0.56 + tc * 0.05,
          points: sampleOpenSpline(tileCoords[tc], 3),
          taper: [0.5, 0.45],
          stroke: tc < 2 ? EXTRA.clayRoofHi : EXTRA.clayRoof2,
          strokeWidth: tc < 2 ? 1.35 : 1.15,
          opacity: 0.80,
          material: 'wood',
          carve: tc < 2 ? 0.34 : -0.32,
          inkRole: 'detail'
        });
      }
      sem.addPolygon({
        id: 'ridge_ornament',
        z: 0.78,
        points: ellipsePolygon(100.0, 24.5, 9.5, 4.5, 0, 20),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'gold',
        inflate: 0.48,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 音符「子」：屋根の下で丸い頭と元気な両手を広げた赤ん坊（涼やかな水色着物で暖色屋根と好対比） */
      var pho = createBuilder('ji_ko_');
      drawChildRig(pho, {
        cx: 100.0,
        topY: 88.0,
        botY: 194.0,
        armSpan: 48.0,
        zBase: 0.14,
        zSpan: 0.80,
        idPrefix: 'baby_',
        clothLight: PAL.clothLight,
        clothDark: PAL.cloth,
        bodyFill: PAL.cloth,
        bodyFill2: PAL.cloth2
      });

      return [
        { role: 'semantic', part: '宀', scene: sem.shapes },
        { role: 'phonetic', part: '子', scene: pho.shapes }
      ];
    }
  });

  /* ==========================================================================
   * 9. 車（象形 / 甲骨文原典：真上から見た二輪馬車）
   * Stage 1 BBox: [20.4..179.6, 31.7..168.3] (159.2×136.6) 重心 (97.0, 111.3)
   * ========================================================================== */
  P.registerChar('車', {
    meta: {
      grade: 1,
      group: 'life',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '真上から見た二輪の馬車の形から生まれた字'
    },
    build: function () {
      var b = createBuilder('kuruma_');

      /* 地面の淡い影（glow） */
      b.addPolygon({
        id: 'ground_shadow',
        z: 0.03,
        points: ellipsePolygon(100.0, 128.0, 76.0, 32.0, 0, 32),
        fill: PAL.earthShadow,
        fill2: PAL.woodDark,
        opacity: 0.16,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.12,
        maxRadius: 20,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 1) 上部の軛（くびき：馬の首掛けU字金具 2 つ＋横木） */
      var yokeL = ribbonFromSpine([
        [34.0, 62.0, 3.2],
        [36.0, 44.0, 3.8],
        [52.0, 34.5, 4.0],
        [66.0, 44.0, 3.8],
        [68.0, 62.0, 3.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'yoke_left',
        z: 0.16,
        points: yokeL.points,
        spine: yokeL.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'wood',
        inflate: 0.48,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'main'
      });

      var yokeR = ribbonFromSpine([
        [132.0, 62.0, 3.2],
        [134.0, 44.0, 3.8],
        [148.0, 34.5, 4.0],
        [164.0, 44.0, 3.8],
        [166.0, 62.0, 3.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'yoke_right',
        z: 0.18,
        points: yokeR.points,
        spine: yokeR.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'wood',
        inflate: 0.48,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'main'
      });

      var yokeBar = ribbonFromSpine([
        [27.0, 47.0, 3.8],
        [100.0, 47.0, 4.2],
        [173.0, 47.0, 3.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'yoke_bar',
        z: 0.24,
        points: yokeBar.points,
        spine: yokeBar.spine,
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'wood',
        inflate: 0.52,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 2) 中央を縦に貫く轅（ながえ）と左右を貫く車軸 */
      var shaft = ribbonFromSpine([
        [100.0, 35.0, 4.0],
        [100.0, 96.0, 4.6],
        [100.0, 165.0, 4.2]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'center_shaft',
        z: 0.30,
        points: shaft.points,
        spine: shaft.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'wood',
        inflate: 0.56,
        maxRadius: 8,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      var axle = ribbonFromSpine([
        [23.0, 130.0, 4.4],
        [100.0, 130.0, 4.8],
        [177.0, 130.0, 4.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'wheel_axle',
        z: 0.36,
        points: axle.points,
        spine: axle.spine,
        fill: EXTRA.bronzeMid,
        fill2: EXTRA.bronzeDark,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'gold',
        inflate: 0.52,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 3) 左右の大車輪（俯瞰の車輪リング＋放射スポーク＋金ハブ） */
      var wheelCenters = [46.0, 154.0];
      for (var wi = 0; wi < wheelCenters.length; wi++) {
        var wx = wheelCenters[wi];
        var wy = 130.0;
        var wz = 0.44 + wi * 0.14;
        var rOutX = 24.0;
        var rOutY = 35.5;
        var rInX = 16.5;
        var rInY = 26.5;

        /* 外リムと内リムの楕円輪（上下2つの円弧帯で中空車輪を構成） */
        var rimTop = arcBandPolygon(wx, wy, rOutY, rInY, -Math.PI, 0, 18).map(function (pt) {
          return [wx + (pt[0] - wx) * (rOutX / rOutY), pt[1]];
        });
        var rimBot = arcBandPolygon(wx, wy, rOutY, rInY, 0, Math.PI, 18).map(function (pt) {
          return [wx + (pt[0] - wx) * (rOutX / rOutY), pt[1]];
        });
        b.addPolygon({
          id: 'wheel_rim_t_' + wi,
          z: wz,
          points: rimTop,
          fill: PAL.woodMid,
          fill2: PAL.woodDark,
          stroke: PAL.ink,
          strokeWidth: 2.0,
          material: 'wood',
          inflate: 0.52,
          maxRadius: 9,
          textureAngle: 0,
          inkRole: 'main'
        });
        b.addPolygon({
          id: 'wheel_rim_b_' + wi,
          z: wz + 0.02,
          points: rimBot,
          fill: PAL.woodMid,
          fill2: PAL.woodDark,
          stroke: PAL.ink,
          strokeWidth: 2.0,
          material: 'wood',
          inflate: 0.52,
          maxRadius: 9,
          textureAngle: 0,
          inkRole: 'main'
        });

        /* 放射スポーク 6 本 */
        for (var spk = 0; spk < 6; spk++) {
          var ang = (Math.PI * spk) / 3;
          var x2 = wx + Math.cos(ang) * rInX * 1.05;
          var y2 = wy + Math.sin(ang) * rInY * 1.05;
          b.addPolyline({
            id: 'wheel_spoke_' + wi + '_' + spk,
            z: wz + 0.05,
            points: [[wx, wy], [x2, y2]],
            taper: [0.95, 0.75],
            stroke: PAL.woodLight,
            strokeWidth: 2.2,
            opacity: 0.94,
            material: 'wood',
            carve: 0.28,
            inkRole: 'main'
          });
        }

        /* 中央ハブ金具 */
        b.addPolygon({
          id: 'wheel_hub_' + wi,
          z: wz + 0.09,
          points: ellipsePolygon(wx, wy, 7.2, 8.6, 0, 20),
          fill: PAL.gold,
          fill2: PAL.gold2,
          stroke: PAL.ink,
          strokeWidth: 1.7,
          material: 'gold',
          inflate: 0.60,
          maxRadius: 7,
          textureAngle: 0,
          inkRole: 'main'
        });
      }

      /* 4) 中央の木製荷台箱（輿：x=75..125, y=95..158） */
      b.addPolygon({
        id: 'carriage_box',
        z: 0.74,
        points: roundedRectPolygon(75.0, 96.0, 50.0, 62.0, 6.0, 32),
        fill: PAL.woodLight,
        fill2: PAL.woodMid,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'wood',
        inflate: 0.66,
        maxRadius: 13,
        textureAngle: 1.57,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'carriage_floor',
        z: 0.78,
        points: roundedRectPolygon(82.0, 103.0, 36.0, 48.0, 3.5, 24),
        fill: PAL.earthLight,
        fill2: PAL.woodMid,
        stroke: PAL.woodDark,
        strokeWidth: 1.5,
        material: 'wood',
        inflate: 0.34,
        maxRadius: 9,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 荷台床板の格子線と四隅の金金具 */
      var planks = [
        [[84.0, 118.0], [116.0, 118.0]],
        [[84.0, 134.0], [116.0, 134.0]],
        [[100.0, 105.0], [100.0, 149.0]]
      ];
      for (var pi = 0; pi < planks.length; pi++) {
        b.addPolyline({
          id: 'box_plank_' + pi,
          z: 0.82 + pi * 0.02,
          points: planks[pi],
          taper: [0.85, 0.85],
          stroke: PAL.woodDark,
          strokeWidth: 1.3,
          opacity: 0.76,
          material: 'wood',
          carve: -0.30,
          inkRole: 'detail'
        });
      }
      var studs = [[79, 100], [121, 100], [79, 154], [121, 154]];
      for (var st = 0; st < studs.length; st++) {
        b.addPolygon({
          id: 'box_stud_' + st,
          z: 0.90 + st * 0.01,
          points: circlePolygon(studs[st][0], studs[st][1], 2.8, 16),
          fill: PAL.gold,
          fill2: PAL.gold2,
          stroke: PAL.ink,
          strokeWidth: 1.0,
          material: 'gold',
          inflate: 0.45,
          maxRadius: 4,
          textureAngle: 0,
          inkRole: 'detail'
        });
      }

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 10. 出（会意 / 甲骨文原典：くぼみ「凵」から足「止」が外へ踏み出す）
   * Stage 1 BBox: [38.7..156.5, 24.7..173.9] (117.8×149.2) 重心 (94.8, 102.3)
   * ========================================================================== */
  P.registerChar('出', {
    meta: {
      grade: 1,
      group: 'life',
      kind: 'compound',
      stage1Label: '甲骨文',
      officialMemo: 'くぼみ（凵）から足（止）が外へ踏み出す形から生まれた字'
    },
    build: function (opts) {
      var seed = (opts && opts.seed) || 110;
      var b = createBuilder('deru_');

      /* 1) くぼみ底の柔らかな影（U 字の抜け感を保ちつつ穴の深さを演出） */
      b.addPolygon({
        id: 'pit_interior',
        z: 0.10,
        points: ellipsePolygon(98.0, 148.0, 44.0, 14.0, 0, 24),
        fill: EXTRA.pitFloor,
        fill2: EXTRA.pitFloor2,
        opacity: 0.34,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.18,
        maxRadius: 14,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 2) 大地を掘った U 字型の住居穴・くぼみの囲い「凵」 */
      var pitWall = ribbonFromSpine([
        [45.5, 86.0, 6.2],
        [46.5, 134.0, 7.6],
        [58.0, 163.0, 8.8],
        [98.0, 166.5, 9.2],
        [138.0, 163.0, 8.8],
        [149.5, 134.0, 7.6],
        [150.5, 86.0, 6.2]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'pit_u_wall',
        z: 0.26,
        points: pitWall.points,
        spine: pitWall.spine,
        fill: EXTRA.pitWall,
        fill2: EXTRA.pitWall2,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'wood',
        inflate: 0.64,
        maxRadius: 13,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 土壁の縁に生える小さな草と土層筋 */
      b.addPolygon({
        id: 'pit_grass_l',
        z: 0.32,
        points: leafPolygon({ x: 46.0, y: 84.0, len: 13.0, width: 6.2, angleDeg: -135, bend: -1.0 }),
        fill: PAL.leafMid,
        fill2: PAL.leafDeep2,
        stroke: PAL.inkSoft,
        strokeWidth: 1.15,
        material: 'foliage',
        inflate: 0.32,
        maxRadius: 5,
        textureAngle: -2.2,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'pit_grass_r',
        z: 0.34,
        points: leafPolygon({ x: 150.0, y: 84.0, len: 13.0, width: 6.2, angleDeg: -45, bend: 1.0 }),
        fill: PAL.leafFresh,
        fill2: PAL.leafMid2,
        stroke: PAL.inkSoft,
        strokeWidth: 1.15,
        material: 'foliage',
        inflate: 0.32,
        maxRadius: 5,
        textureAngle: -0.8,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'pit_rim_hi',
        z: 0.38,
        points: sampleOpenSpline([[54.0, 159.0], [98.0, 163.0], [142.0, 159.0]], 4),
        taper: [0.45, 0.45],
        stroke: PAL.earthLight,
        strokeWidth: 1.35,
        opacity: 0.72,
        material: 'wood',
        carve: 0.28,
        inkRole: 'detail'
      });

      /* 踏み出しの勢いを示す小石・土粒（2 粒） */
      b.addPolygon({
        id: 'pebble_l',
        z: 0.42,
        points: organicBlob({ cx: 66.0, cy: 146.0, rx: 5.5, ry: 3.6, points: 16, seed: seed + 3 }),
        fill: PAL.stoneMid,
        fill2: PAL.stoneDark,
        stroke: PAL.inkSoft,
        strokeWidth: 1.1,
        material: 'wood',
        inflate: 0.42,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'pebble_r',
        z: 0.43,
        points: organicBlob({ cx: 130.0, cy: 146.0, rx: 5.0, ry: 3.4, points: 16, seed: seed + 7 }),
        fill: PAL.stoneLight,
        fill2: PAL.stoneMid,
        stroke: PAL.inkSoft,
        strokeWidth: 1.1,
        material: 'wood',
        inflate: 0.42,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 3) くぼみから上方へ踏み出す力強い素足「止」 */
      drawFootStopRig(b, {
        cx: 97.5,
        topY: 26.0,
        botY: 138.0,
        halfW: 36.0,
        zBase: 0.48,
        zSpan: 0.48,
        idPrefix: 'step_'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 11. 正（会意 / 甲骨文原典：上の城壁囲い「囗」へ真っ直ぐ進む足「止」）
   * Stage 1 BBox: [60.8..139.2, 26.8..173.2] (78.4×146.4) 重心 (98.3, 88.4)
   * ========================================================================== */
  P.registerChar('正', {
    meta: {
      grade: 1,
      group: 'life',
      kind: 'compound',
      stage1Label: '甲骨文',
      officialMemo: '目標（囗→のち横線一）に向かって足（止）がまっすぐ進む形'
    },
    build: function () {
      var b = createBuilder('tadashi_');

      /* 1) 上部の目指す四角い城壁・集落の囲い枠「囗」（内側中空・4 辺の石壁） */
      var wallTop = ribbonFromSpine([
        [66.0, 32.0, 4.6],
        [100.0, 32.0, 4.8],
        [134.0, 32.0, 4.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      var wallBot = ribbonFromSpine([
        [66.0, 71.0, 4.6],
        [100.0, 71.0, 4.8],
        [134.0, 71.0, 4.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      var wallLeft = ribbonFromSpine([
        [66.0, 32.0, 4.6],
        [66.0, 51.5, 4.8],
        [66.0, 71.0, 4.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      var wallRight = ribbonFromSpine([
        [134.0, 32.0, 4.6],
        [134.0, 51.5, 4.8],
        [134.0, 71.0, 4.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });

      var walls = [
        { id: 'wall_left', rib: wallLeft, z: 0.16, ang: 1.57 },
        { id: 'wall_right', rib: wallRight, z: 0.18, ang: 1.57 },
        { id: 'wall_top', rib: wallTop, z: 0.22, ang: 0 },
        { id: 'wall_bot', rib: wallBot, z: 0.24, ang: 0 }
      ];
      for (var wi = 0; wi < walls.length; wi++) {
        var wl = walls[wi];
        b.addPolygon({
          id: wl.id,
          z: wl.z,
          points: wl.rib.points,
          spine: wl.rib.spine,
          fill: PAL.stoneLight,
          fill2: PAL.stoneMid,
          stroke: PAL.ink,
          strokeWidth: 2.1,
          material: 'wood',
          inflate: 0.56,
          maxRadius: 9,
          textureAngle: wl.ang,
          inkRole: 'main'
        });
      }

      /* 城壁の四隅の角石・石積み目地 */
      var corners = [[66, 32], [134, 32], [66, 71], [134, 71]];
      for (var ci = 0; ci < corners.length; ci++) {
        b.addPolygon({
          id: 'wall_corner_' + ci,
          z: 0.28 + ci * 0.01,
          points: roundedRectPolygon(corners[ci][0] - 4.8, corners[ci][1] - 4.8, 9.6, 9.6, 2.2, 16),
          fill: PAL.earthLight,
          fill2: PAL.stoneDark,
          stroke: PAL.ink,
          strokeWidth: 1.4,
          material: 'wood',
          inflate: 0.44,
          maxRadius: 5,
          textureAngle: 0,
          inkRole: 'detail'
        });
      }
      b.addPolyline({
        id: 'wall_mortar_t',
        z: 0.34,
        points: [[74.0, 32.0], [126.0, 32.0]],
        taper: [0.5, 0.5],
        stroke: PAL.stoneDark,
        strokeWidth: 1.0,
        opacity: 0.64,
        material: 'wood',
        carve: -0.28,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'wall_mortar_b',
        z: 0.35,
        points: [[74.0, 71.0], [126.0, 71.0]],
        taper: [0.5, 0.5],
        stroke: PAL.stoneDark,
        strokeWidth: 1.0,
        opacity: 0.64,
        material: 'wood',
        carve: -0.28,
        inkRole: 'detail'
      });

      /* 2) 下部から目標（囗）へ真っ直ぐ進む素足「止」 */
      drawFootStopRig(b, {
        cx: 100.5,
        topY: 85.0,
        botY: 172.0,
        halfW: 33.5,
        zBase: 0.44,
        zSpan: 0.50,
        idPrefix: 'march_'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 12. 青（会意・形声 / 金文原典：芽生える草木「生」＋井戸枠と青丹「丹」）
   * Stage 1 BBox: [51.2..148.8, 24.4..175.6] (97.6×151.2) 重心 (103.0, 107.9)
   * ========================================================================== */
  P.registerChar('青', {
    meta: {
      grade: 1,
      group: 'life',
      kind: 'compound',
      stage1Label: '金文',
      officialMemo: '芽生える草木（生）と澄んだ井戸・丹砂の泉（丹）を合わせた字'
    },
    build: function (opts) {
      var seed = (opts && opts.seed) || 112;
      var b = createBuilder('ao_');

      /* 1) 下半分の井戸枠「丹」と澄んだ泉（x=53..147, y=100..174） */
      b.addPolygon({
        id: 'well_water',
        z: 0.14,
        points: roundedRectPolygon(64.0, 109.0, 72.0, 56.0, 6.0, 28),
        fill: PAL.waterLight,
        fill2: PAL.waterMid,
        stroke: PAL.waterDeep,
        strokeWidth: 1.4,
        material: 'cloth',
        inflate: 0.36,
        maxRadius: 14,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 水面の波紋ライン */
      b.addPolyline({
        id: 'water_ripple_1',
        z: 0.19,
        points: sampleOpenSpline([[72.0, 122.0], [88.0, 118.0], [112.0, 118.0], [128.0, 122.0]], 4),
        taper: [0.4, 0.4],
        stroke: PAL.waterFoam,
        strokeWidth: 1.15,
        opacity: 0.78,
        material: 'cloth',
        carve: 0.25,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'water_ripple_2',
        z: 0.20,
        points: sampleOpenSpline([[72.0, 152.0], [92.0, 156.0], [108.0, 156.0], [128.0, 152.0]], 4),
        taper: [0.4, 0.4],
        stroke: PAL.waterFoam,
        strokeWidth: 1.1,
        opacity: 0.72,
        material: 'cloth',
        carve: 0.25,
        inkRole: 'detail'
      });

      /* 井桁の 4 本の丸太枠（少し端が突き出す古井戸枠） */
      var logs = [
        { id: 'well_log_l', pts: [[60.5, 102.0, 4.8], [60.5, 137.0, 5.0], [60.5, 172.0, 4.8]], z: 0.26, ang: 1.57 },
        { id: 'well_log_r', pts: [[139.5, 102.0, 4.8], [139.5, 137.0, 5.0], [139.5, 172.0, 4.8]], z: 0.28, ang: 1.57 },
        { id: 'well_log_t', pts: [[53.5, 107.0, 4.8], [100.0, 107.0, 5.0], [146.5, 107.0, 4.8]], z: 0.34, ang: 0 },
        { id: 'well_log_b', pts: [[53.5, 166.5, 4.8], [100.0, 166.5, 5.0], [146.5, 166.5, 4.8]], z: 0.36, ang: 0 }
      ];
      for (var li = 0; li < logs.length; li++) {
        var lg = logs[li];
        var lrib = ribbonFromSpine(lg.pts, { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
        b.addPolygon({
          id: lg.id,
          z: lg.z,
          points: lrib.points,
          spine: lrib.spine,
          fill: PAL.woodLight,
          fill2: PAL.woodDark,
          stroke: PAL.ink,
          strokeWidth: 2.1,
          material: 'wood',
          inflate: 0.56,
          maxRadius: 9,
          textureAngle: lg.ang,
          inkRole: 'main'
        });
      }

      /* 泉中央に輝く青い鉱石（青丹） */
      b.addPolygon({
        id: 'mineral_glow',
        z: 0.42,
        points: ellipsePolygon(100.0, 137.0, 26.0, 16.0, 0, 22),
        fill: EXTRA.indigoCore,
        fill2: PAL.waterLight,
        opacity: 0.36,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.18,
        maxRadius: 12,
        textureAngle: 0,
        inkRole: 'glow'
      });
      b.addPolygon({
        id: 'mineral_crystal',
        z: 0.48,
        points: organicBlob({
          cx: 100.0,
          cy: 137.0,
          rx: 18.5,
          ry: 10.5,
          points: 22,
          seed: seed + 5,
          harmonics: [{ freq: 4, amp: 0.09, phase: 0.6 }]
        }),
        fill: EXTRA.indigoBright,
        fill2: EXTRA.indigoDeep,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'gold',
        inflate: 0.72,
        maxRadius: 10,
        textureAngle: -0.2,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'mineral_hi',
        z: 0.52,
        points: ellipsePolygon(95.5, 134.5, 8.5, 4.4, -0.15, 16),
        fill: PAL.waterFoam,
        fill2: EXTRA.indigoCore,
        opacity: 0.85,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.36,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'mineral_spark',
        z: 0.55,
        points: sparkleStarPolygon(111.0, 131.5, 5.4, 1.4),
        fill: PAL.white,
        fill2: PAL.waterFoam,
        opacity: 0.92,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.22,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 2) 上半分の青々と芽吹く若草「生」（x=66..136, y=25..102） */
      b.addPolygon({
        id: 'sprout_soil',
        z: 0.60,
        points: ellipsePolygon(100.0, 99.0, 26.0, 6.2, 0, 22),
        fill: PAL.earthMid,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 1.7,
        material: 'wood',
        inflate: 0.44,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'main'
      });

      var stem = ribbonFromSpine([
        [100.0, 98.0, 4.2],
        [100.0, 64.0, 3.6],
        [100.0, 27.5, 2.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.2 });
      b.addPolygon({
        id: 'sprout_stem',
        z: 0.66,
        points: stem.points,
        spine: stem.spine,
        fill: PAL.bambooMid,
        fill2: PAL.bambooDark,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'foliage',
        inflate: 0.52,
        maxRadius: 7,
        textureAngle: -1.57,
        inkRole: 'main'
      });

      /* 若草の 5 枚の葉（左右2段＋頂上の若芽） */
      var sproutLeaves = [
        { x: 99.0, y: 74.0, len: 32.0, width: 14.0, angleDeg: -146, bend: -2.4, tone: 'mid' },
        { x: 101.0, y: 74.0, len: 32.0, width: 14.0, angleDeg: -34, bend: 2.4, tone: 'mid' },
        { x: 99.0, y: 50.0, len: 29.0, width: 13.0, angleDeg: -134, bend: -2.0, tone: 'fresh' },
        { x: 101.0, y: 50.0, len: 29.0, width: 13.0, angleDeg: -46, bend: 2.0, tone: 'fresh' },
        { x: 100.0, y: 38.0, len: 16.0, width: 9.0, angleDeg: -90, bend: 0.0, tone: 'fresh' }
      ];
      for (var sl = 0; sl < sproutLeaves.length; sl++) {
        var lf = sproutLeaves[sl];
        var isFresh = lf.tone === 'fresh';
        b.addPolygon({
          id: 'sprout_leaf_' + sl,
          z: 0.72 + sl * 0.04,
          points: leafPolygon(lf),
          fill: isFresh ? PAL.leafFresh : PAL.leafMid,
          fill2: isFresh ? PAL.leafFresh2 : PAL.leafDeep2,
          stroke: PAL.ink,
          strokeWidth: 1.75,
          material: 'foliage',
          inflate: 0.46,
          maxRadius: 8,
          textureAngle: lf.angleDeg * Math.PI / 180,
          inkRole: 'main'
        });
        var rad = lf.angleDeg * Math.PI / 180;
        b.addPolyline({
          id: 'sprout_vein_' + sl,
          z: 0.735 + sl * 0.04,
          points: [
            [lf.x + Math.cos(rad) * 2.5, lf.y + Math.sin(rad) * 2.5],
            [lf.x + Math.cos(rad) * lf.len * 0.76, lf.y + Math.sin(rad) * lf.len * 0.76]
          ],
          taper: [0.85, 0.25],
          stroke: PAL.leafVein,
          strokeWidth: 0.9,
          opacity: 0.70,
          material: 'foliage',
          carve: -0.28,
          inkRole: 'detail'
        });
      }

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 13. 赤（会意 / 甲骨文原典：正面の人「大」＋足元の燃える焚き火「火」）
   * Stage 1 BBox: [69.7..130.3, 24.4..175.6] (60.6×151.2) 重心 (99.0, 116.6)
   * ========================================================================== */
  P.registerChar('赤', {
    meta: {
      grade: 1,
      group: 'life',
      kind: 'compound',
      stage1Label: '甲骨文',
      officialMemo: '大（人）と火を合わせ、火の光に照らされた赤い色を表した字'
    },
    build: function (opts) {
      var seed = (opts && opts.seed) || 113;
      var b = createBuilder('aka_');

      /* 1) 火に照らされる暖かな赤い照り返しオーラ（glow） */
      b.addPolygon({
        id: 'fire_glow_bg',
        z: 0.03,
        points: organicBlob({ cx: 100, cy: 132, rx: 40, ry: 48, points: 28, seed: seed }),
        fill: PAL.flameGlow,
        fill2: PAL.vermilion,
        opacity: 0.24,
        stroke: null,
        strokeWidth: 0,
        material: 'flame',
        inflate: 0.16,
        maxRadius: 18,
        textureAngle: -1.57,
        inkRole: 'glow'
      });

      /* 2) 上部の正面人物「大」（x=70..130, y=25..134、火の光に赤く照らされる） */
      var legL = ribbonFromSpine([
        [95.0, 92.0, 5.2],
        [87.5, 112.0, 4.6],
        [78.5, 131.0, 3.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'person_leg_l',
        z: 0.16,
        points: legL.points,
        spine: legL.spine,
        fill: PAL.vermilion,
        fill2: PAL.vermilion2,
        stroke: PAL.ink,
        strokeWidth: 1.95,
        material: 'cloth',
        inflate: 0.52,
        maxRadius: 8,
        textureAngle: 1.9,
        inkRole: 'main'
      });
      var legR = ribbonFromSpine([
        [105.0, 92.0, 5.2],
        [112.5, 112.0, 4.6],
        [121.5, 131.0, 3.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'person_leg_r',
        z: 0.18,
        points: legR.points,
        spine: legR.spine,
        fill: PAL.vermilion,
        fill2: PAL.vermilion2,
        stroke: PAL.ink,
        strokeWidth: 1.95,
        material: 'cloth',
        inflate: 0.52,
        maxRadius: 8,
        textureAngle: 1.24,
        inkRole: 'main'
      });

      var armL = ribbonFromSpine([
        [91.0, 55.0, 4.6],
        [79.5, 60.5, 4.1],
        [71.0, 68.0, 3.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'person_arm_l',
        z: 0.24,
        points: armL.points,
        spine: armL.spine,
        fill: EXTRA.crimsonHi,
        fill2: PAL.vermilion,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'cloth',
        inflate: 0.48,
        maxRadius: 7,
        textureAngle: 2.6,
        inkRole: 'main'
      });
      var armR = ribbonFromSpine([
        [109.0, 55.0, 4.6],
        [120.5, 60.5, 4.1],
        [129.0, 68.0, 3.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'person_arm_r',
        z: 0.26,
        points: armR.points,
        spine: armR.spine,
        fill: EXTRA.crimsonHi,
        fill2: PAL.vermilion,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'cloth',
        inflate: 0.48,
        maxRadius: 7,
        textureAngle: 0.64,
        inkRole: 'main'
      });

      var torso = sampleClosedSpline([
        [90.5, 51.0],
        [109.5, 51.0],
        [111.5, 76.0],
        [108.5, 96.0],
        [100.0, 99.0],
        [91.5, 96.0],
        [88.5, 76.0]
      ], 4);
      b.addPolygon({
        id: 'person_torso',
        z: 0.34,
        points: torso,
        fill: PAL.vermilion,
        fill2: PAL.vermilion2,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'cloth',
        inflate: 0.62,
        maxRadius: 11,
        textureAngle: 1.57,
        inkRole: 'main'
      });
      /* 焚き火の照り返しハイライト（衣の下辺） */
      b.addPolyline({
        id: 'fire_reflect_hi',
        z: 0.38,
        points: [[92.0, 93.0], [100.0, 95.0], [108.0, 93.0]],
        taper: [0.5, 0.5],
        stroke: PAL.flameIn,
        strokeWidth: 1.5,
        opacity: 0.86,
        material: 'flame',
        carve: 0.34,
        inkRole: 'detail'
      });

      /* 頭部（火の光を受ける顔） */
      b.addPolygon({
        id: 'person_head',
        z: 0.44,
        points: ellipsePolygon(100.0, 37.5, 11.2, 11.6, 0, 24),
        fill: PAL.skin,
        fill2: PAL.skinCheek,
        stroke: PAL.ink,
        strokeWidth: 1.95,
        material: 'skin',
        inflate: 0.68,
        maxRadius: 11,
        textureAngle: 0,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'person_hair',
        z: 0.48,
        points: sampleClosedSpline([
          [89.2, 35.5], [92.0, 26.5], [100.0, 25.2], [108.0, 26.5], [110.8, 35.5],
          [105.0, 31.5], [100.0, 32.5], [95.0, 31.5]
        ], 4),
        fill: PAL.hair,
        fill2: PAL.hair2,
        stroke: PAL.ink,
        strokeWidth: 1.4,
        material: 'hair',
        inflate: 0.42,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 3) 足元下部で赤々と燃え上がる焚き火の炎「火」（x=70..130, y=124..175） */
      var log1 = ribbonFromSpine([[76.0, 168.0, 3.6], [124.0, 164.0, 3.6]], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'fire_log_1',
        z: 0.54,
        points: log1.points,
        fill: PAL.woodDark,
        fill2: PAL.hair2,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'wood',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: -0.1,
        inkRole: 'detail'
      });

      var flameOuter = sampleClosedSpline([
        [71.5, 134.0],
        [81.0, 148.0],
        [89.0, 146.0],
        [100.0, 118.0],
        [111.0, 146.0],
        [119.0, 148.0],
        [128.5, 134.0],
        [129.0, 158.0],
        [117.0, 172.0],
        [100.0, 174.5],
        [83.0, 172.0],
        [71.0, 158.0]
      ], 4);
      b.addPolygon({
        id: 'bonfire_outer',
        z: 0.62,
        points: flameOuter,
        fill: PAL.flameOut,
        fill2: PAL.flameDeep2,
        stroke: PAL.ink,
        strokeWidth: 2.15,
        material: 'flame',
        inflate: 0.68,
        maxRadius: 16,
        textureAngle: -1.57,
        inkRole: 'main'
      });

      var flameMid = sampleClosedSpline([
        [79.0, 150.0],
        [89.5, 154.0],
        [100.0, 130.0],
        [110.5, 154.0],
        [121.0, 150.0],
        [119.0, 165.0],
        [100.0, 170.5],
        [81.0, 165.0]
      ], 4);
      b.addPolygon({
        id: 'bonfire_mid',
        z: 0.70,
        points: flameMid,
        fill: PAL.flameMid,
        fill2: PAL.flameMid2,
        stroke: null,
        strokeWidth: 0,
        material: 'flame',
        inflate: 0.52,
        maxRadius: 12,
        textureAngle: -1.57,
        inkRole: 'detail'
      });

      var flameCore = sampleClosedSpline([
        [91.0, 158.0],
        [100.0, 144.0],
        [109.0, 158.0],
        [106.0, 167.0],
        [94.0, 167.0]
      ], 4);
      b.addPolygon({
        id: 'bonfire_core',
        z: 0.78,
        points: flameCore,
        fill: PAL.flameCore,
        fill2: PAL.flameIn,
        stroke: null,
        strokeWidth: 0,
        material: 'flame',
        inflate: 0.44,
        maxRadius: 8,
        textureAngle: -1.57,
        inkRole: 'detail'
      });

      /* 舞い上がる火の粉 */
      var sparks = [
        { cx: 83.0, cy: 118.0, rx: 2.5, ry: 4.5, rot: -14 },
        { cx: 117.0, cy: 116.0, rx: 2.5, ry: 4.5, rot: 14 },
        { cx: 100.0, cy: 108.0, rx: 2.2, ry: 4.0, rot: 0 }
      ];
      for (var sp = 0; sp < sparks.length; sp++) {
        var sk = sparks[sp];
        b.addPolygon({
          id: 'bonfire_spark_' + sp,
          z: 0.86 + sp * 0.03,
          points: teardropPolygon({ cx: sk.cx, cy: sk.cy, rx: sk.rx, ry: sk.ry, rotDeg: sk.rot, points: 18 }),
          fill: PAL.flameIn,
          fill2: PAL.ember,
          stroke: PAL.ink,
          strokeWidth: 1.0,
          material: 'ember',
          inflate: 0.42,
          maxRadius: 5,
          textureAngle: sk.rot * Math.PI / 180,
          inkRole: 'detail'
        });
      }

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 14. 早（会意 / 小篆原典：草木の上に昇る朝日「日」＋十字若芽「十」）
   * Stage 1 BBox: [61.1..138.9, 24.4..175.6] (77.8×151.2) 重心 (99.6, 83.0)
   * ========================================================================== */
  P.registerChar('早', {
    meta: {
      grade: 1,
      group: 'life',
      kind: 'compound',
      stage1Label: '小篆',
      officialMemo: '草木の上にいち早く昇る朝日（日）の形とされる字'
    },
    build: function () {
      var b = createBuilder('hayai_');

      /* 1) 上部の朝日（x=62..138, y=25..110、太陽円盤の存在感を強めて朝日らしく） */
      rigs.sunRig(b, {
        cx: 100.0,
        cy: 67.5,
        rOuter: 27.5,
        rInner: 21.2,
        rCore: 10.2,
        rayRx: 37.5,
        rayRy: 40.5,
        rayCount: 8,
        zBase: 0.06,
        zSpan: 0.44
      });

      /* 2) 下部の朝露を浴びて真っ直ぐ芽吹く十字形の若芽・草の梢（x=68..132, y=108..175） */
      b.addPolygon({
        id: 'dew_ground',
        z: 0.52,
        points: ellipsePolygon(100.0, 172.0, 22.0, 4.5, 0, 20),
        fill: PAL.earthShadow,
        fill2: PAL.woodDark,
        opacity: 0.24,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.14,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'glow'
      });

      var sproutStem = ribbonFromSpine([
        [100.0, 174.5, 4.2],
        [100.0, 142.0, 4.4],
        [100.0, 111.0, 3.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.2 });
      b.addPolygon({
        id: 'early_stem',
        z: 0.60,
        points: sproutStem.points,
        spine: sproutStem.spine,
        fill: PAL.bambooMid,
        fill2: PAL.bambooDark,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'foliage',
        inflate: 0.54,
        maxRadius: 8,
        textureAngle: -1.57,
        inkRole: 'main'
      });

      /* 左右にすっと水平気味に広がる十字若葉 */
      var crossLeaves = [
        { x: 99.0, y: 135.0, len: 32.0, width: 14.5, angleDeg: -172, bend: -2.2, tone: 'fresh' },
        { x: 101.0, y: 135.0, len: 32.0, width: 14.5, angleDeg: -8, bend: 2.2, tone: 'fresh' },
        { x: 99.5, y: 128.0, len: 18.0, width: 9.0, angleDeg: -135, bend: -1.0, tone: 'mid' },
        { x: 100.5, y: 128.0, len: 18.0, width: 9.0, angleDeg: -45, bend: 1.0, tone: 'mid' }
      ];
      for (var cl = 0; cl < crossLeaves.length; cl++) {
        var clf = crossLeaves[cl];
        b.addPolygon({
          id: 'early_leaf_' + cl,
          z: 0.68 + cl * 0.05,
          points: leafPolygon(clf),
          fill: clf.tone === 'fresh' ? PAL.leafFresh : PAL.leafMid,
          fill2: clf.tone === 'fresh' ? PAL.leafFresh2 : PAL.leafDeep2,
          stroke: PAL.ink,
          strokeWidth: 1.85,
          material: 'foliage',
          inflate: 0.48,
          maxRadius: 8,
          textureAngle: clf.angleDeg * Math.PI / 180,
          inkRole: 'main'
        });
        var rad = clf.angleDeg * Math.PI / 180;
        b.addPolyline({
          id: 'early_vein_' + cl,
          z: 0.70 + cl * 0.05,
          points: [
            [clf.x + Math.cos(rad) * 2.5, clf.y + Math.sin(rad) * 2.5],
            [clf.x + Math.cos(rad) * clf.len * 0.78, clf.y + Math.sin(rad) * clf.len * 0.78]
          ],
          taper: [0.85, 0.25],
          stroke: PAL.leafVein,
          strokeWidth: 0.9,
          opacity: 0.70,
          material: 'foliage',
          carve: -0.28,
          inkRole: 'detail'
        });
      }

      /* 葉先に光る朝露 2 粒 */
      b.addPolygon({
        id: 'dew_drop_l',
        z: 0.92,
        points: circlePolygon(75.0, 131.5, 3.0, 16),
        fill: PAL.waterFoam,
        fill2: PAL.waterLight,
        stroke: PAL.waterDeep,
        strokeWidth: 0.9,
        material: 'gold',
        inflate: 0.48,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'dew_drop_r',
        z: 0.94,
        points: circlePolygon(125.0, 131.5, 3.0, 16),
        fill: PAL.waterFoam,
        fill2: PAL.waterLight,
        stroke: PAL.waterDeep,
        strokeWidth: 0.9,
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
   * 15. 村（形声 composite：木[semantic] ＋ 寸[phonetic]）
   * Stage 1 全体: [6.0..196.0, 10.0..194.0]
   * semantic[木]: [6.0..106.0, 11.9..188.0] 中心 (56.0, 100.0)
   * phonetic[寸]: [92.0..196.0, 10.0..194.0] 中心 (144.0, 102.0)
   * ========================================================================== */
  P.registerChar('村', {
    meta: {
      grade: 1,
      group: 'life',
      kind: 'phono',
      stage1Label: '甲骨文＋金文',
      officialMemo: '木（きへん）の意味と、音を表す『ソン（寸）』を合わせた字'
    },
    phonoParts: function (opts) {
      var seed = (opts && opts.seed) || 115;
      var semScene = buildLeftTreePartScene('mura_ki_', seed);

      /* 音符「寸」：手首の脈所を指し示す手と朱金の印棒 */
      var b = createBuilder('mura_sun_');

      /* 1) 下から上へ伸びる前腕・手首・手のひら（右側 x=128..194, y=14..186） */
      var wristArm = ribbonFromSpine([
        [152.0, 184.0, 10.0],
        [156.0, 148.0, 9.6],
        [158.0, 112.0, 11.4],
        [156.0, 82.0, 13.8]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'wrist_arm',
        z: 0.20,
        points: wristArm.points,
        spine: wristArm.spine,
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'skin',
        inflate: 0.66,
        maxRadius: 15,
        textureAngle: -1.52,
        inkRole: 'main'
      });

      /* 袖口（下部アクセント） */
      var cuff = ribbonFromSpine([
        [139.0, 181.0, 5.8],
        [153.0, 182.5, 6.2],
        [167.0, 180.0, 5.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'sleeve_cuff',
        z: 0.28,
        points: cuff.points,
        fill: PAL.cloth,
        fill2: PAL.cloth2,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'cloth',
        inflate: 0.48,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 上へ伸びる 4 本の指（古文字「又／手」の力強い三叉＋親指構成） */
      var fingers = [
        { id: 'thumb', pts: [[148.0, 94.0, 5.8], [134.0, 74.0, 5.0], [127.0, 54.0, 4.2]], z: 0.34 },
        { id: 'index', pts: [[148.0, 76.0, 5.8], [146.0, 46.0, 5.0], [146.0, 18.0, 4.0]], z: 0.38 },
        { id: 'middle', pts: [[160.0, 74.0, 6.0], [164.0, 44.0, 5.2], [166.0, 15.0, 4.2]], z: 0.42 },
        { id: 'ring', pts: [[170.0, 82.0, 5.4], [181.0, 58.0, 4.6], [190.0, 36.0, 3.8]], z: 0.40 }
      ];
      for (var fi = 0; fi < fingers.length; fi++) {
        var fg = fingers[fi];
        var frib = ribbonFromSpine(fg.pts, { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
        b.addPolygon({
          id: 'finger_' + fg.id,
          z: fg.z,
          points: frib.points,
          spine: frib.spine,
          fill: PAL.skin,
          fill2: PAL.skin2,
          stroke: PAL.ink,
          strokeWidth: 2.05,
          material: 'skin',
          inflate: 0.58,
          maxRadius: 9,
          textureAngle: -1.5,
          inkRole: 'main'
        });
      }

      /* 手のひらの丸み立体ハイライトと手首のしわ線 */
      b.addPolygon({
        id: 'palm_hi',
        z: 0.52,
        points: ellipsePolygon(155.0, 94.0, 9.0, 14.0, -0.1, 20),
        fill: PAL.skinHi,
        fill2: PAL.skin,
        opacity: 0.58,
        stroke: null,
        strokeWidth: 0,
        material: 'skin',
        inflate: 0.32,
        maxRadius: 9,
        textureAngle: -1.57,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'wrist_crease',
        z: 0.56,
        points: [[144.0, 126.0], [156.0, 128.0], [168.0, 125.0]],
        taper: [0.55, 0.55],
        stroke: PAL.inkSoft,
        strokeWidth: 1.25,
        opacity: 0.72,
        material: 'skin',
        carve: -0.28,
        inkRole: 'detail'
      });

      /* 2) 左側に配置された「手首一寸の脈所」を示す朱金の印棒と脈点（x=95..134, y=42..144） */
      b.addPolygon({
        id: 'pulse_aura',
        z: 0.62,
        points: circlePolygon(114.0, 124.0, 18.0, 20),
        fill: PAL.flameGlow,
        fill2: PAL.goldHi,
        opacity: 0.30,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.16,
        maxRadius: 12,
        textureAngle: 0,
        inkRole: 'glow'
      });

      var measureStick = ribbonFromSpine([
        [98.0, 118.0, 4.4],
        [116.0, 124.0, 4.8],
        [136.0, 128.0, 4.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.6 });
      b.addPolygon({
        id: 'pulse_marker',
        z: 0.72,
        points: measureStick.points,
        spine: measureStick.spine,
        fill: PAL.vermilion,
        fill2: PAL.vermilion2,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'gold',
        inflate: 0.58,
        maxRadius: 8,
        textureAngle: 0.25,
        inkRole: 'main'
      });

      /* 脈の鼓動を示す金の星・印点 */
      b.addPolygon({
        id: 'pulse_dot',
        z: 0.80,
        points: circlePolygon(146.0, 132.0, 5.2, 18),
        fill: PAL.gold,
        fill2: PAL.vermilion,
        stroke: PAL.ink,
        strokeWidth: 1.4,
        material: 'gold',
        inflate: 0.56,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'main'
      });
      b.addPolyline({
        id: 'pulse_wave_1',
        z: 0.86,
        points: sampleOpenSpline([[102.0, 96.0], [112.0, 102.0], [120.0, 98.0]], 3),
        taper: [0.45, 0.45],
        stroke: PAL.gold,
        strokeWidth: 1.4,
        opacity: 0.82,
        material: 'gold',
        carve: 0.30,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'pulse_wave_2',
        z: 0.88,
        points: sampleOpenSpline([[102.0, 146.0], [112.0, 140.0], [120.0, 144.0]], 3),
        taper: [0.45, 0.45],
        stroke: PAL.gold,
        strokeWidth: 1.4,
        opacity: 0.82,
        material: 'gold',
        carve: 0.30,
        inkRole: 'detail'
      });

      return [
        { role: 'semantic', part: '木', scene: semScene },
        { role: 'phonetic', part: '寸', scene: b.shapes }
      ];
    }
  });

  /* ==========================================================================
   * 16. 町（形声 composite：田[semantic] ＋ 丁[phonetic]）
   * Stage 1 全体: [7.9..192.1, 28.0..170.2]
   * semantic[田]: [7.9..102.0, 44.0..156.0] 中心 (55.0, 100.0)
   * phonetic[丁]: [100.0..192.1, 28.0..170.2] 中心 (146.1, 99.1)
   * ※重要：甲骨文「丁」は T 字ではなく「釘・鋲の大きな四角頭を真上から見た形」
   * ========================================================================== */
  P.registerChar('町', {
    meta: {
      grade: 1,
      group: 'life',
      kind: 'phono',
      stage1Label: '甲骨文＋金文',
      officialMemo: '田んぼ（田）の意味と、音を表す『チョウ（丁）』を合わせた字'
    },
    phonoParts: function () {
      /* 意符「田」：十字あぜ道で区切られた 4 区画の豊かな水田（x=10..100, y=45..155） */
      var sem = createBuilder('machi_ta_');

      /* 外枠の土あぜ土台 */
      sem.addPolygon({
        id: 'paddy_frame',
        z: 0.14,
        points: roundedRectPolygon(10.0, 46.0, 90.0, 108.0, 8.0, 36),
        fill: PAL.earthMid,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'wood',
        inflate: 0.56,
        maxRadius: 12,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 4 区画の水田面 */
      var plots = [
        { x: 17.5, y: 53.5, w: 33.5, h: 42.0 },
        { x: 59.0, y: 53.5, w: 33.5, h: 42.0 },
        { x: 17.5, y: 104.5, w: 33.5, h: 42.0 },
        { x: 59.0, y: 104.5, w: 33.5, h: 42.0 }
      ];
      for (var pi = 0; pi < plots.length; pi++) {
        var pl = plots[pi];
        sem.addPolygon({
          id: 'plot_water_' + pi,
          z: 0.24 + pi * 0.02,
          points: roundedRectPolygon(pl.x, pl.y, pl.w, pl.h, 3.2, 20),
          fill: PAL.waterLight,
          fill2: PAL.waterMid,
          stroke: PAL.earthDark,
          strokeWidth: 1.35,
          material: 'cloth',
          inflate: 0.30,
          maxRadius: 9,
          textureAngle: 0,
          inkRole: 'main'
        });

        /* 各区画に青々とした稲の苗束（2 束） */
        var mx1 = pl.x + pl.w * 0.34;
        var mx2 = pl.x + pl.w * 0.68;
        var my = pl.y + pl.h * 0.68;
        sem.addPolygon({
          id: 'seedling_a_' + pi,
          z: 0.44 + pi * 0.04,
          points: leafPolygon({ x: mx1, y: my, len: 14.5, width: 5.5, angleDeg: -102, bend: -1.0 }),
          fill: PAL.leafFresh,
          fill2: PAL.leafMid2,
          stroke: PAL.inkSoft,
          strokeWidth: 0.95,
          material: 'foliage',
          inflate: 0.32,
          maxRadius: 5,
          textureAngle: -1.7,
          inkRole: 'detail'
        });
        sem.addPolygon({
          id: 'seedling_b_' + pi,
          z: 0.46 + pi * 0.04,
          points: leafPolygon({ x: mx2, y: my, len: 14.5, width: 5.5, angleDeg: -78, bend: 1.0 }),
          fill: PAL.leafMid,
          fill2: PAL.leafDeep2,
          stroke: PAL.inkSoft,
          strokeWidth: 0.95,
          material: 'foliage',
          inflate: 0.32,
          maxRadius: 5,
          textureAngle: -1.4,
          inkRole: 'detail'
        });
      }

      /* 十字のあぜ道ハイライト */
      sem.addPolyline({
        id: 'ridge_v_hi',
        z: 0.72,
        points: [[55.0, 49.0], [55.0, 151.0]],
        taper: [0.7, 0.7],
        stroke: PAL.earthLight,
        strokeWidth: 1.8,
        opacity: 0.80,
        material: 'wood',
        carve: 0.28,
        inkRole: 'detail'
      });
      sem.addPolyline({
        id: 'ridge_h_hi',
        z: 0.74,
        points: [[13.0, 100.0], [97.0, 100.0]],
        taper: [0.7, 0.7],
        stroke: PAL.earthLight,
        strokeWidth: 1.8,
        opacity: 0.80,
        material: 'wood',
        carve: 0.28,
        inkRole: 'detail'
      });

      /* 音符「丁」：上に大きな頭を持つ釘・鋲を真上から見た重厚な四角面取り釘頭（x=103..189, y=31..167） */
      var pho = createBuilder('machi_cho_');

      /* 釘頭の 4 辺の重厚な鍛造金属リム（中央が中空陰影になる角丸四角枠） */
      var nailTop = ribbonFromSpine([
        [111.0, 39.0, 7.6],
        [146.0, 37.5, 8.2],
        [181.0, 39.0, 7.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      var nailBot = ribbonFromSpine([
        [111.0, 159.0, 7.6],
        [146.0, 160.5, 8.2],
        [181.0, 159.0, 7.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      var nailLeft = ribbonFromSpine([
        [111.0, 39.0, 7.6],
        [109.5, 99.0, 8.2],
        [111.0, 159.0, 7.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      var nailRight = ribbonFromSpine([
        [181.0, 39.0, 7.6],
        [182.5, 99.0, 8.2],
        [181.0, 159.0, 7.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });

      /* 打ち込み面の中央凹みプレート（深い鍛造陰影） */
      pho.addPolygon({
        id: 'nail_center_recess',
        z: 0.14,
        points: roundedRectPolygon(115.0, 45.0, 62.0, 108.0, 9.0, 32),
        fill: EXTRA.bronzeMid,
        fill2: EXTRA.bronzeDark,
        opacity: 0.62,
        stroke: PAL.inkSoft,
        strokeWidth: 1.5,
        material: 'gold',
        inflate: 0.30,
        maxRadius: 14,
        textureAngle: 0.7,
        inkRole: 'detail'
      });

      /* 4 辺の面取り金属リム本体 */
      var rims = [
        { id: 'nail_rim_l', rib: nailLeft, z: 0.28, ang: 1.57, fill: EXTRA.bronzeLight, fill2: EXTRA.bronzeMid },
        { id: 'nail_rim_r', rib: nailRight, z: 0.30, ang: 1.57, fill: EXTRA.bronzeMid, fill2: EXTRA.bronzeDark },
        { id: 'nail_rim_t', rib: nailTop, z: 0.36, ang: 0, fill: EXTRA.bronzeHi, fill2: EXTRA.bronzeLight },
        { id: 'nail_rim_b', rib: nailBot, z: 0.38, ang: 0, fill: EXTRA.bronzeMid, fill2: EXTRA.bronzeDark }
      ];
      for (var ri = 0; ri < rims.length; ri++) {
        var rm = rims[ri];
        pho.addPolygon({
          id: rm.id,
          z: rm.z,
          points: rm.rib.points,
          spine: rm.rib.spine,
          fill: rm.fill,
          fill2: rm.fill2,
          stroke: PAL.ink,
          strokeWidth: 2.3,
          material: 'gold',
          inflate: 0.68,
          maxRadius: 12,
          textureAngle: rm.ang,
          inkRole: 'main'
        });
      }

      /* 四隅の面取り稜線（上から見た四角錐・面取り釘頭の立体感） */
      var bevelLines = [
        [[108.0, 36.0], [122.0, 52.0]],
        [[184.0, 36.0], [170.0, 52.0]],
        [[108.0, 162.0], [122.0, 146.0]],
        [[184.0, 162.0], [170.0, 146.0]]
      ];
      for (var bi = 0; bi < bevelLines.length; bi++) {
        pho.addPolyline({
          id: 'nail_bevel_' + bi,
          z: 0.52 + bi * 0.03,
          points: bevelLines[bi],
          taper: [0.85, 0.55],
          stroke: bi < 2 ? PAL.white : PAL.inkDeep,
          strokeWidth: 1.45,
          opacity: 0.78,
          material: 'gold',
          carve: bi < 2 ? 0.36 : -0.36,
          inkRole: 'detail'
        });
      }

      /* 上辺・左辺の金属光沢ハイライトと中央の打ち込み鍛造丸跡 */
      pho.addPolyline({
        id: 'nail_gloss_t',
        z: 0.68,
        points: [[116.0, 35.5], [146.0, 34.5], [176.0, 35.5]],
        taper: [0.4, 0.4],
        stroke: PAL.white,
        strokeWidth: 1.6,
        opacity: 0.86,
        material: 'gold',
        carve: 0.38,
        inkRole: 'detail'
      });
      pho.addPolyline({
        id: 'nail_gloss_l',
        z: 0.70,
        points: [[107.0, 46.0], [106.0, 99.0], [107.0, 152.0]],
        taper: [0.4, 0.4],
        stroke: EXTRA.bronzeHi,
        strokeWidth: 1.4,
        opacity: 0.80,
        material: 'gold',
        carve: 0.34,
        inkRole: 'detail'
      });
      pho.addPolygon({
        id: 'nail_hammer_mark',
        z: 0.78,
        points: ellipsePolygon(146.0, 99.0, 16.0, 24.0, 0, 24),
        fill: EXTRA.bronzeLight,
        fill2: EXTRA.bronzeMid,
        opacity: 0.42,
        stroke: EXTRA.bronzeDark,
        strokeWidth: 1.2,
        material: 'gold',
        inflate: 0.28,
        maxRadius: 10,
        textureAngle: 0,
        inkRole: 'detail'
      });

      return [
        { role: 'semantic', part: '田', scene: sem.shapes },
        { role: 'phonetic', part: '丁', scene: pho.shapes }
      ];
    }
  });

  /* ==========================================================================
   * 17. 白（象形 / 甲骨文原典：殻をむいた白いどんぐりの実）
   * Stage 1 BBox: [63.3..149.6, 43.6..176.3] (86.3×132.7) 重心 (107.1, 116.1)
   * ========================================================================== */
  P.registerChar('白', {
    meta: {
      grade: 1,
      group: 'life',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: 'どんぐりの実（殻をむいた白い中身）の形とされる字'
    },
    build: function () {
      var b = createBuilder('shiro_');

      /* 柔らかな接地影（glow） */
      b.addPolygon({
        id: 'acorn_shadow',
        z: 0.03,
        points: ellipsePolygon(106.5, 174.0, 34.0, 7.2, 0, 24),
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

      /* 1) 上端 (106, 44) がツンと尖り下がふっくら丸い白いどんぐりの実 */
      var acornPts = sampleClosedSpline([
        [106.0, 44.5],
        [114.5, 58.0],
        [134.0, 82.0],
        [147.5, 114.0],
        [144.5, 146.0],
        [128.0, 168.0],
        [106.5, 175.0],
        [85.0, 168.0],
        [68.5, 146.0],
        [65.5, 114.0],
        [79.0, 82.0],
        [97.5, 58.0]
      ], 4);
      b.addPolygon({
        id: 'acorn_body',
        z: 0.18,
        points: acornPts,
        spine: [
          [106.0, 56.0, 10.0],
          [106.5, 114.0, 36.0],
          [106.5, 160.0, 24.0]
        ],
        fill: PAL.white,
        fill2: PAL.paper,
        stroke: PAL.ink,
        strokeWidth: 2.35,
        material: 'cloth',
        inflate: 0.86,
        maxRadius: 24,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 下半分の柔らかな陰影カーブ（卵形の立体感） */
      var shadePts = sampleClosedSpline([
        [70.0, 126.0],
        [84.0, 146.0],
        [108.0, 156.0],
        [134.0, 142.0],
        [144.0, 118.0],
        [143.0, 146.0],
        [126.0, 166.5],
        [106.5, 173.0],
        [86.0, 166.5],
        [70.5, 146.0]
      ], 4);
      b.addPolygon({
        id: 'acorn_shade',
        z: 0.28,
        points: shadePts,
        fill: EXTRA.acornCrest,
        fill2: PAL.shellMid,
        opacity: 0.26,
        stroke: null,
        strokeWidth: 0,
        material: 'cloth',
        inflate: 0.32,
        maxRadius: 14,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 左上からの艶やかな乳白ハイライト層 */
      b.addPolygon({
        id: 'acorn_gloss_main',
        z: 0.36,
        points: ellipsePolygon(93.5, 96.0, 14.5, 27.0, 0.24, 24),
        fill: PAL.white,
        fill2: PAL.paper,
        opacity: 0.88,
        stroke: null,
        strokeWidth: 0,
        material: 'cloth',
        inflate: 0.42,
        maxRadius: 12,
        textureAngle: 0.24,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'acorn_gloss_dot',
        z: 0.40,
        points: ellipsePolygon(88.0, 84.0, 5.2, 9.5, 0.26, 18),
        fill: PAL.white,
        fill2: PAL.white,
        opacity: 0.94,
        stroke: null,
        strokeWidth: 0,
        material: 'cloth',
        inflate: 0.26,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 2) 中ほど y≈114 の殻帽子の跡・横筋（甲骨文「白」の中央横線骨格に対応） */
      var capBand = ribbonFromSpine([
        [69.0, 113.5, 2.8],
        [88.0, 117.5, 3.2],
        [106.5, 118.5, 3.4],
        [125.0, 117.5, 3.2],
        [144.0, 113.5, 2.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'acorn_cap_mark',
        z: 0.52,
        points: capBand.points,
        spine: capBand.spine,
        fill: PAL.shellLight,
        fill2: EXTRA.acornCapMark,
        opacity: 0.85,
        stroke: PAL.inkSoft,
        strokeWidth: 1.5,
        material: 'wood',
        inflate: 0.38,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 頂点のツンとした尖り先の小さな木質先端 */
      b.addPolygon({
        id: 'acorn_tip',
        z: 0.62,
        points: teardropPolygon({ cx: 106.0, cy: 48.0, rx: 4.0, ry: 5.5, rotDeg: 0, points: 16 }),
        fill: EXTRA.acornCapMark,
        fill2: PAL.earthMid,
        stroke: PAL.ink,
        strokeWidth: 1.4,
        material: 'wood',
        inflate: 0.44,
        maxRadius: 5,
        textureAngle: 1.57,
        inkRole: 'detail'
      });

      /* 繊細な白い実の縦繊維ライン・艶弧線 */
      var fibers = [
        [[106.0, 56.0], [92.0, 84.0], [88.0, 112.0]],
        [[106.0, 56.0], [120.0, 84.0], [124.0, 112.0]],
        [[78.0, 126.0], [96.0, 134.0], [116.0, 134.0], [134.0, 126.0]]
      ];
      for (var fi = 0; fi < fibers.length; fi++) {
        b.addPolyline({
          id: 'acorn_fiber_' + fi,
          z: 0.70 + fi * 0.05,
          points: sampleOpenSpline(fibers[fi], 4),
          taper: [0.35, 0.35],
          stroke: fi === 2 ? EXTRA.acornCapMark : PAL.shellMid,
          strokeWidth: 1.0,
          opacity: 0.62,
          material: 'cloth',
          carve: -0.22,
          inkRole: 'detail'
        });
      }

      /* 輝く白さのハイライト弧線 */
      b.addPolyline({
        id: 'acorn_rim_hi',
        z: 0.88,
        points: sampleOpenSpline([[74.0, 108.0], [82.0, 84.0], [96.0, 62.0]], 4),
        taper: [0.3, 0.5],
        stroke: PAL.white,
        strokeWidth: 1.55,
        opacity: 0.88,
        material: 'cloth',
        carve: 0.34,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 18. 文（象形 / 甲骨文原典：正面人物の胸元に描かれた交差あや文様）
   * Stage 1 BBox: [61.3..138.8, 24.4..175.7] (77.5×151.3) 重心 (101.2, 96.7)
   * ========================================================================== */
  P.registerChar('文', {
    meta: {
      grade: 1,
      group: 'life',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '胸に描かれた交差するあや模様の形から生まれた字'
    },
    build: function () {
      var b = createBuilder('bun_');
      var cx = 100.0;

      /* 足元影（glow） */
      b.addPolygon({
        id: 'shadow',
        z: 0.03,
        points: ellipsePolygon(cx, 174.0, 32.0, 5.8, 0, 22),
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

      /* 1) 八の字にしっかり踏ん張る両脚（y=106..174） */
      var legL = ribbonFromSpine([
        [cx - 9.0, 108.0, 6.2],
        [cx - 17.0, 140.0, 5.6],
        [cx - 24.0, 171.0, 4.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'leg_l',
        z: 0.16,
        points: legL.points,
        spine: legL.spine,
        fill: PAL.cloth2,
        fill2: PAL.clothDark,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'cloth',
        inflate: 0.56,
        maxRadius: 9,
        textureAngle: 1.78,
        inkRole: 'main'
      });
      var legR = ribbonFromSpine([
        [cx + 9.0, 108.0, 6.2],
        [cx + 17.0, 140.0, 5.6],
        [cx + 24.0, 171.0, 4.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'leg_r',
        z: 0.18,
        points: legR.points,
        spine: legR.spine,
        fill: PAL.cloth2,
        fill2: PAL.clothDark,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'cloth',
        inflate: 0.56,
        maxRadius: 9,
        textureAngle: 1.36,
        inkRole: 'main'
      });

      /* 2) 左右へ堂々と広げた両腕（x=63..137, y=54..84） */
      var armL = ribbonFromSpine([
        [cx - 14.0, 58.0, 5.4],
        [cx - 25.0, 68.0, 4.6],
        [cx - 34.0, 80.0, 3.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'arm_l',
        z: 0.24,
        points: armL.points,
        spine: armL.spine,
        fill: PAL.clothTrim,
        fill2: PAL.clothTrim2,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'cloth',
        inflate: 0.52,
        maxRadius: 8,
        textureAngle: 2.4,
        inkRole: 'main'
      });
      var armR = ribbonFromSpine([
        [cx + 14.0, 58.0, 5.4],
        [cx + 25.0, 68.0, 4.6],
        [cx + 34.0, 80.0, 3.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'arm_r',
        z: 0.26,
        points: armR.points,
        spine: armR.spine,
        fill: PAL.clothTrim,
        fill2: PAL.clothTrim2,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'cloth',
        inflate: 0.52,
        maxRadius: 8,
        textureAngle: 0.74,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'hand_l',
        z: 0.30,
        points: circlePolygon(cx - 35.5, 82.0, 4.0, 16),
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'skin',
        inflate: 0.44,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'hand_r',
        z: 0.31,
        points: circlePolygon(cx + 35.5, 82.0, 4.0, 16),
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'skin',
        inflate: 0.44,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 3) 文様が映える広い生成り麻の胸元（x=80..120, y=52..112） */
      var chestPts = sampleClosedSpline([
        [cx - 17.0, 53.0],
        [cx + 17.0, 53.0],
        [cx + 21.5, 78.0],
        [cx + 17.0, 110.0],
        [cx, 114.0],
        [cx - 17.0, 110.0],
        [cx - 21.5, 78.0]
      ], 4);
      b.addPolygon({
        id: 'chest_tunic',
        z: 0.38,
        points: chestPts,
        fill: PAL.clothTrim,
        fill2: PAL.clothTrim2,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'cloth',
        inflate: 0.66,
        maxRadius: 14,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 4) 胸元中央の主役：鮮やかな朱と藍の交差あや模様（菱形紋＋大きな「×」） */
      var diamondPts = sampleClosedSpline([
        [cx, 57.5],
        [cx + 15.5, 80.0],
        [cx, 102.5],
        [cx - 15.5, 80.0]
      ], 4);
      b.addPolygon({
        id: 'chest_diamond',
        z: 0.46,
        points: diamondPts,
        fill: PAL.clothLight,
        fill2: PAL.cloth,
        opacity: 0.88,
        stroke: PAL.clothDark,
        strokeWidth: 1.6,
        material: 'cloth',
        inflate: 0.36,
        maxRadius: 10,
        textureAngle: 0,
        inkRole: 'main'
      });

      var crossA = ribbonFromSpine([
        [cx - 14.5, 62.5, 3.4],
        [cx, 80.0, 3.7],
        [cx + 14.5, 97.5, 3.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'chest_cross_a',
        z: 0.54,
        points: crossA.points,
        spine: crossA.spine,
        fill: PAL.vermilion,
        fill2: PAL.vermilion2,
        stroke: PAL.ink,
        strokeWidth: 1.65,
        material: 'cloth',
        inflate: 0.48,
        maxRadius: 7,
        textureAngle: 0.86,
        inkRole: 'main'
      });
      var crossB = ribbonFromSpine([
        [cx + 14.5, 62.5, 3.4],
        [cx, 80.0, 3.7],
        [cx - 14.5, 97.5, 3.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'chest_cross_b',
        z: 0.58,
        points: crossB.points,
        spine: crossB.spine,
        fill: PAL.vermilion,
        fill2: PAL.vermilion2,
        stroke: PAL.ink,
        strokeWidth: 1.65,
        material: 'cloth',
        inflate: 0.48,
        maxRadius: 7,
        textureAngle: -0.86,
        inkRole: 'main'
      });

      /* 交差中心の金の紋章飾り */
      b.addPolygon({
        id: 'chest_emblem',
        z: 0.64,
        points: circlePolygon(cx, 80.0, 4.4, 18),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.25,
        material: 'gold',
        inflate: 0.52,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 腰帯 */
      var waistBelt = ribbonFromSpine([
        [cx - 17.0, 108.0, 3.0],
        [cx, 110.0, 3.2],
        [cx + 17.0, 108.0, 3.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'waist_belt',
        z: 0.68,
        points: waistBelt.points,
        fill: PAL.cloth,
        fill2: PAL.clothDark,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'cloth',
        inflate: 0.40,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 5) 頭部・髪・穏やかな表情（y=25..50） */
      b.addPolygon({
        id: 'head',
        z: 0.76,
        points: ellipsePolygon(cx, 38.0, 12.2, 12.5, 0, 24),
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'skin',
        inflate: 0.70,
        maxRadius: 12,
        textureAngle: 0,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'hair',
        z: 0.80,
        points: sampleClosedSpline([
          [cx - 12.0, 36.0], [cx - 9.0, 26.5], [cx, 25.0], [cx + 9.0, 26.5], [cx + 12.0, 36.0],
          [cx + 6.0, 32.0], [cx, 33.2], [cx - 6.0, 32.0]
        ], 4),
        fill: PAL.hair,
        fill2: PAL.hair2,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'hair',
        inflate: 0.44,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'eye_l',
        z: 0.86,
        points: [[cx - 5.6, 38.2], [cx - 3.6, 37.2], [cx - 1.8, 38.2]],
        taper: [0.7, 0.7],
        stroke: PAL.ink,
        strokeWidth: 1.15,
        opacity: 0.90,
        material: 'hair',
        carve: -0.32,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'eye_r',
        z: 0.87,
        points: [[cx + 1.8, 38.2], [cx + 3.6, 37.2], [cx + 5.6, 38.2]],
        taper: [0.7, 0.7],
        stroke: PAL.ink,
        strokeWidth: 1.15,
        opacity: 0.90,
        material: 'hair',
        carve: -0.32,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 19. 本（指事 / 金文原典：立木「木」の根元下部に鮮やかな横印バーを重ねる）
   * Stage 1 BBox: [50.9..149.2, 24.6..175.4] (98.3×150.8) 重心 (101.2, 102.3)
   * ========================================================================== */
  P.registerChar('本', {
    meta: {
      grade: 1,
      group: 'life',
      kind: 'ideograph',
      stage1Label: '金文',
      officialMemo: '木の根元に印をつけて、もとを表した字'
    },
    build: function (opts) {
      var seed = (opts && opts.seed) || 119;
      var treeBuilder = createBuilder('hon_ki_');
      rigs.treeRig(treeBuilder, { seed: seed });
      var treeDoc = transformScene({
        key: 'hon_tree_raw',
        width: 200,
        height: 200,
        shapes: treeBuilder.shapes
      }, {
        x: 6.0,
        y: 6.5,
        w: 194.0,
        h: 190.5
      }, {
        key: '本',
        idPrefix: '',
        zRange: [0.02, 0.72]
      });

      var b = createBuilder('hon_mark_');
      b.addShapes(treeDoc.shapes);

      /* 根元を指し示す柔らかな金紅の光輪（glow） */
      b.addPolygon({
        id: 'root_mark_aura',
        z: 0.75,
        points: ellipsePolygon(100.0, 146.0, 52.0, 16.0, 0, 26),
        fill: PAL.goldHi,
        fill2: PAL.flameGlow,
        opacity: 0.34,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.18,
        maxRadius: 16,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 根元を横断する鮮やかな朱赤の太い指事横印バー（x=53..147, y=139..153） */
      var markBar = ribbonFromSpine([
        [54.5, 147.0, 5.2],
        [78.0, 145.5, 6.2],
        [100.0, 145.0, 6.6],
        [122.0, 145.5, 6.2],
        [145.5, 147.0, 5.2]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'root_mark_bar',
        z: 0.82,
        points: markBar.points,
        spine: markBar.spine,
        fill: PAL.vermilion,
        fill2: PAL.vermilion2,
        stroke: PAL.ink,
        strokeWidth: 2.25,
        material: 'gold',
        inflate: 0.66,
        maxRadius: 10,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 横印バー中央の金の結び飾り＋光沢ハイライト線 */
      b.addPolygon({
        id: 'root_mark_center',
        z: 0.88,
        points: ellipsePolygon(100.0, 145.0, 12.5, 6.6, 0, 20),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'gold',
        inflate: 0.56,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'main'
      });
      b.addPolyline({
        id: 'root_mark_hi',
        z: 0.92,
        points: [[62.0, 143.0], [100.0, 141.5], [138.0, 143.0]],
        taper: [0.4, 0.4],
        stroke: PAL.goldCore,
        strokeWidth: 1.4,
        opacity: 0.86,
        material: 'gold',
        carve: 0.34,
        inkRole: 'detail'
      });

      /* 左右端に小さな輝き印星（glow） */
      b.addPolygon({
        id: 'root_spark_l',
        z: 0.95,
        points: sparkleStarPolygon(56.0, 138.0, 5.4, 1.5),
        fill: PAL.goldCore,
        fill2: PAL.goldHi,
        opacity: 0.90,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.22,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'glow'
      });
      b.addPolygon({
        id: 'root_spark_r',
        z: 0.96,
        points: sparkleStarPolygon(144.0, 138.0, 5.4, 1.5),
        fill: PAL.goldCore,
        fill2: PAL.goldHi,
        opacity: 0.90,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.22,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'glow'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 20. 名（会意 / 甲骨文原典：左中下に「口」、右全体に縦長三日月「夕」の左右配置！）
   * Stage 1 BBox: [51.2..154.6, 25.9..170.5] (103.4×144.6) 重心 (109.8, 101.4)
   * ========================================================================== */
  P.registerChar('名', {
    meta: {
      grade: 1,
      group: 'life',
      kind: 'compound',
      stage1Label: '甲骨文',
      officialMemo: '夕暮れの三日月（夕）と口（口）を合わせ、暗い中で声に出して名乗る形'
    },
    build: function (opts) {
      var seed = (opts && opts.seed) || 120;
      var b = createBuilder('na_');

      /* 夕暮れの柔らかな月光ハロー（glow） */
      b.addPolygon({
        id: 'moon_glow',
        z: 0.03,
        points: organicBlob({ cx: 124.0, cy: 98.0, rx: 36.0, ry: 72.0, points: 32, seed: seed }),
        fill: PAL.moonLight,
        fill2: PAL.skyLight,
        opacity: 0.24,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.16,
        maxRadius: 20,
        textureAngle: 1.57,
        inkRole: 'glow'
      });

      /* 1) 右側全体 [103..154, 26..170] の大きく縦長に弧を描く夕暮れの三日月「夕」（右膨らみ・顔なし） */
      var crescentOuter = sampleClosedSpline([
        [108.0, 27.0],
        [134.0, 44.0],
        [150.5, 74.0],
        [153.0, 106.0],
        [142.0, 140.0],
        [114.0, 169.5],
        [124.0, 140.0],
        [130.0, 106.0],
        [128.0, 72.0],
        [118.0, 46.0]
      ], 5);
      b.addPolygon({
        id: 'crescent_moon',
        z: 0.24,
        points: crescentOuter,
        spine: [
          [116.0, 38.0, 5.5],
          [139.0, 76.0, 11.5],
          [141.0, 112.0, 11.0],
          [124.0, 154.0, 5.5]
        ],
        fill: PAL.moonLight,
        fill2: PAL.moonDark,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'gold',
        inflate: 0.72,
        maxRadius: 15,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 三日月の内側グラデーション陰影層 */
      var crescentInner = sampleClosedSpline([
        [117.0, 40.0],
        [136.0, 62.0],
        [144.0, 96.0],
        [139.0, 128.0],
        [124.0, 154.0],
        [131.0, 124.0],
        [134.5, 96.0],
        [130.0, 66.0]
      ], 4);
      b.addPolygon({
        id: 'crescent_inner_glow',
        z: 0.34,
        points: crescentInner,
        fill: PAL.goldCore,
        fill2: PAL.moonMid,
        opacity: 0.84,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.42,
        maxRadius: 10,
        textureAngle: 1.57,
        inkRole: 'detail'
      });

      /* 三日月の柔らかな光沢弧線（顔は描かず純粋な月の美しさ） */
      b.addPolyline({
        id: 'crescent_hi_arc',
        z: 0.42,
        points: sampleOpenSpline([[122.0, 44.0], [142.0, 76.0], [144.0, 108.0], [132.0, 142.0]], 4),
        taper: [0.35, 0.35],
        stroke: PAL.white,
        strokeWidth: 1.6,
        opacity: 0.86,
        material: 'gold',
        carve: 0.36,
        inkRole: 'detail'
      });

      /* 夕暮れの星きらめき（glow） */
      b.addPolygon({
        id: 'dusk_star_1',
        z: 0.46,
        points: sparkleStarPolygon(104.0, 52.0, 5.5, 1.5),
        fill: PAL.goldCore,
        fill2: PAL.moonLight,
        opacity: 0.90,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.24,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'glow'
      });
      b.addPolygon({
        id: 'dusk_star_2',
        z: 0.48,
        points: sparkleStarPolygon(112.0, 76.0, 3.8, 1.1),
        fill: PAL.white,
        fill2: PAL.moonLight,
        opacity: 0.82,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.20,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 2) 左側中下段 [52..98, 84..128] の声を出して名乗る「口」 */
      drawMouthRig(b, {
        cx: 75.5,
        cy: 106.0,
        rx: 23.0,
        ry: 21.0,
        zBase: 0.56,
        zSpan: 0.30,
        idPrefix: 'call_mouth_',
        soundMark: false
      });

      /* 口から月へ向かって呼びかける声の波紋弧 2 本 */
      b.addPolyline({
        id: 'voice_wave_1',
        z: 0.90,
        points: sampleOpenSpline([[100.5, 95.0], [105.5, 106.0], [100.5, 117.0]], 3),
        taper: [0.55, 0.55],
        stroke: PAL.vermilion,
        strokeWidth: 1.85,
        opacity: 0.90,
        material: 'gold',
        carve: 0.34,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'voice_wave_2',
        z: 0.92,
        points: sampleOpenSpline([[107.0, 90.0], [113.0, 106.0], [107.0, 122.0]], 3),
        taper: [0.45, 0.45],
        stroke: PAL.gold,
        strokeWidth: 1.65,
        opacity: 0.88,
        material: 'gold',
        carve: 0.32,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
