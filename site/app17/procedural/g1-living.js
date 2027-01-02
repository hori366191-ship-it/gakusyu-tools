/* ============================================================================
 * 漢字の成り立ち（app17）小 1 プロシージャル造形：生き物・人（g1-living.js）
 * ----------------------------------------------------------------------------
 * 登録担当（生き物・人 20 字）:
 *   休, 足, 犬, 王, 貝, 口, 子, 耳, 手, 女, 小, 人, 大, 男, 入, 見, 虫, 目, 立, 力
 * ブラウザ（window.App17Procedural）および Node（require('./rig-core.js')）両対応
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
  var rigs = P.rigs;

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

  /* 回転変換ヘルパ（ローカル点列を中心 (cx, cy) まわりに rotDeg 度回転） */
  function rotatePts(pts, cx, cy, rotDeg) {
    if (!rotDeg) return pts;
    var rad = rotDeg * Math.PI / 180;
    var c = Math.cos(rad);
    var s = Math.sin(rad);
    var out = [];
    for (var i = 0; i < pts.length; i++) {
      var dx = pts[i][0] - cx;
      var dy = pts[i][1] - cy;
      var p = [cx + dx * c - dy * s, cy + dx * s + dy * c];
      if (pts[i].length > 2) p.push(pts[i][2]);
      out.push(p);
    }
    return out;
  }

  /* ==========================================================================
   * 共通ローカルリグ（g1-living.js 内専用・グローバル部品レジストリ非登録）
   * ========================================================================== */

  /* 1) 目リグ（目・見で共用）: アーモンド形のまぶた・白目・虹彩・瞳孔・瞳光 */
  function eyeRig(b, opts) {
    opts = opts || {};
    var pfx = opts.idPrefix || 'eye_';
    var cx = opts.cx !== undefined ? opts.cx : 100;
    var cy = opts.cy !== undefined ? opts.cy : 100;
    var rx = opts.rx !== undefined ? opts.rx : 74;
    var ry = opts.ry !== undefined ? opts.ry : 34;
    var rotDeg = opts.rotDeg || 0;
    var z0 = opts.zBase !== undefined ? opts.zBase : 0.08;
    var zSpan = opts.zSpan !== undefined ? opts.zSpan : 0.84;
    var sc = clamp(rx / 74, 0.42, 1.15);
    function zAt(f) { return round2(clamp(z0 + zSpan * f, 0, 1)); }
    function rPts(pts) { return rotatePts(pts, cx, cy, rotDeg); }

    /* 上下まぶたの柔らかな肌帯（外側シルエットをふっくら包み込む） */
    var lidOuter = sampleClosedSpline([
      [cx - rx * 1.03, cy + ry * 0.04],
      [cx - rx * 0.56, cy - ry * 0.94],
      [cx, cy - ry * 1.18],
      [cx + rx * 0.56, cy - ry * 0.94],
      [cx + rx * 1.03, cy + ry * 0.02],
      [cx + rx * 0.56, cy + ry * 0.94],
      [cx, cy + ry * 1.14],
      [cx - rx * 0.56, cy + ry * 0.94]
    ], 5);
    b.addPolygon({
      id: pfx + 'lid_skin',
      z: zAt(0.06),
      points: rPts(lidOuter),
      fill: PAL.skin,
      fill2: PAL.skin2,
      stroke: PAL.inkSoft,
      strokeWidth: round2(1.4 * sc),
      material: 'skin',
      inflate: 0.48,
      maxRadius: round2(clamp(ry * 0.55, 6, 22)),
      textureAngle: rotDeg * Math.PI / 180,
      inkRole: 'main'
    });

    /* 上まぶたのふっくら陰影 */
    var upperLidShade = sampleClosedSpline([
      [cx - rx * 0.96, cy - ry * 0.02],
      [cx - rx * 0.52, cy - ry * 0.84],
      [cx, cy - ry * 1.04],
      [cx + rx * 0.52, cy - ry * 0.84],
      [cx + rx * 0.96, cy - ry * 0.02],
      [cx + rx * 0.48, cy - ry * 0.56],
      [cx, cy - ry * 0.72],
      [cx - rx * 0.48, cy - ry * 0.56]
    ], 4);
    b.addPolygon({
      id: pfx + 'upper_lid_shade',
      z: zAt(0.14),
      points: rPts(upperLidShade),
      fill: PAL.skinCheek,
      fill2: PAL.skin2,
      opacity: 0.46,
      stroke: null,
      strokeWidth: 0,
      material: 'skin',
      inflate: 0.24,
      maxRadius: 10,
      textureAngle: rotDeg * Math.PI / 180,
      inkRole: 'detail'
    });

    /* アーモンド形の白目 */
    var scleraPts = sampleClosedSpline([
      [cx - rx * 0.94, cy + ry * 0.04],
      [cx - rx * 0.52, cy - ry * 0.62],
      [cx, cy - ry * 0.82],
      [cx + rx * 0.52, cy - ry * 0.62],
      [cx + rx * 0.94, cy + ry * 0.02],
      [cx + rx * 0.52, cy + ry * 0.64],
      [cx, cy + ry * 0.82],
      [cx - rx * 0.52, cy + ry * 0.64]
    ], 5);
    b.addPolygon({
      id: pfx + 'sclera',
      z: zAt(0.24),
      points: rPts(scleraPts),
      fill: PAL.paper,
      fill2: PAL.birdBelly2,
      stroke: PAL.ink,
      strokeWidth: round2(clamp(2.3 * sc, 1.5, 2.6)),
      material: 'feather',
      inflate: 0.56,
      maxRadius: round2(clamp(ry * 0.62, 6, 20)),
      textureAngle: rotDeg * Math.PI / 180,
      inkRole: 'main'
    });

    /* 目頭・目尻の柔らかな血色陰影 */
    b.addPolygon({
      id: pfx + 'inner_corner',
      z: zAt(0.30),
      points: rPts(ellipsePolygon(cx - rx * 0.78, cy + ry * 0.03, rx * 0.13, ry * 0.18, 0, 18)),
      fill: PAL.petalPink,
      fill2: PAL.skinCheek,
      opacity: 0.55,
      stroke: null,
      strokeWidth: 0,
      material: 'skin',
      inflate: 0.18,
      maxRadius: 5,
      textureAngle: 0,
      inkRole: 'detail'
    });

    /* 上まぶたが白目に落とす淡い影 */
    var scleraShadow = sampleClosedSpline([
      [cx - rx * 0.80, cy - ry * 0.12],
      [cx - rx * 0.42, cy - ry * 0.62],
      [cx, cy - ry * 0.78],
      [cx + rx * 0.42, cy - ry * 0.62],
      [cx + rx * 0.80, cy - ry * 0.12],
      [cx + rx * 0.36, cy - ry * 0.40],
      [cx, cy - ry * 0.50],
      [cx - rx * 0.36, cy - ry * 0.40]
    ], 4);
    b.addPolygon({
      id: pfx + 'sclera_shadow',
      z: zAt(0.34),
      points: rPts(scleraShadow),
      fill: PAL.stoneMid,
      fill2: PAL.stoneLight,
      opacity: 0.24,
      stroke: null,
      strokeWidth: 0,
      material: 'feather',
      inflate: 0.14,
      maxRadius: 8,
      textureAngle: rotDeg * Math.PI / 180,
      inkRole: 'detail'
    });

    /* 虹彩（外輪：深い墨茶） */
    var irisR = ry * 0.70;
    var irisCx = cx + (opts.gazeX || 0);
    var irisCy = cy + (opts.gazeY || 0);
    b.addPolygon({
      id: pfx + 'iris_outer',
      z: zAt(0.46),
      points: rPts(circlePolygon(irisCx, irisCy, irisR, 34)),
      fill: PAL.woodDark,
      fill2: PAL.hair2,
      stroke: PAL.inkDeep,
      strokeWidth: round2(clamp(1.9 * sc, 1.3, 2.2)),
      material: 'hair',
      inflate: 0.62,
      maxRadius: round2(clamp(irisR * 0.75, 5, 16)),
      textureAngle: 0,
      inkRole: 'main'
    });

    /* 虹彩の内側温色リング（琥珀茶の輝き） */
    b.addPolygon({
      id: pfx + 'iris_ring',
      z: zAt(0.54),
      points: rPts(circlePolygon(irisCx, irisCy + irisR * 0.08, irisR * 0.74, 28)),
      fill: PAL.woodLight,
      fill2: PAL.woodDark,
      opacity: 0.78,
      stroke: null,
      strokeWidth: 0,
      material: 'gold',
      inflate: 0.42,
      maxRadius: round2(clamp(irisR * 0.55, 4, 12)),
      textureAngle: 0,
      inkRole: 'detail'
    });

    /* 瞳孔（漆黒の中心） */
    b.addPolygon({
      id: pfx + 'pupil',
      z: zAt(0.64),
      points: rPts(circlePolygon(irisCx, irisCy, irisR * 0.46, 24)),
      fill: PAL.hair2,
      fill2: PAL.inkDeep,
      stroke: null,
      strokeWidth: 0,
      material: 'hair',
      inflate: 0.48,
      maxRadius: round2(clamp(irisR * 0.45, 4, 10)),
      textureAngle: 0,
      inkRole: 'main'
    });

    /* 瞳の主ハイライト＋副ハイライト（生命感） */
    b.addPolygon({
      id: pfx + 'glint_main',
      z: zAt(0.74),
      points: rPts(ellipsePolygon(irisCx - irisR * 0.30, irisCy - irisR * 0.28, irisR * 0.22, irisR * 0.19, -0.4, 18)),
      fill: PAL.white,
      fill2: PAL.paper,
      opacity: 0.96,
      stroke: null,
      strokeWidth: 0,
      material: 'feather',
      inflate: 0.22,
      maxRadius: 4,
      textureAngle: 0,
      inkRole: 'detail'
    });
    b.addPolygon({
      id: pfx + 'glint_sub',
      z: zAt(0.78),
      points: rPts(circlePolygon(irisCx + irisR * 0.28, irisCy + irisR * 0.30, Math.max(1.3, irisR * 0.10), 16)),
      fill: PAL.paper,
      fill2: PAL.goldCore,
      opacity: 0.85,
      stroke: null,
      strokeWidth: 0,
      material: 'gold',
      inflate: 0.14,
      maxRadius: 4,
      textureAngle: 0,
      inkRole: 'detail'
    });

    /* 上まぶた・まつ毛縁の引き締め輪郭線 */
    b.addPolyline({
      id: pfx + 'upper_lash',
      z: zAt(0.84),
      points: rPts(sampleOpenSpline([
        [cx - rx * 0.97, cy + ry * 0.04],
        [cx - rx * 0.54, cy - ry * 0.64],
        [cx, cy - ry * 0.84],
        [cx + rx * 0.54, cy - ry * 0.64],
        [cx + rx * 0.98, cy - ry * 0.02]
      ], 4)),
      taper: [0.55, 0.72],
      stroke: PAL.inkDeep,
      strokeWidth: round2(clamp(2.8 * sc, 1.6, 3.2)),
      opacity: 0.96,
      material: 'hair',
      carve: -0.45,
      inkRole: 'main'
    });

    /* 二重まぶたの優美な折れ線 */
    b.addPolyline({
      id: pfx + 'double_crease',
      z: zAt(0.90),
      points: rPts(sampleOpenSpline([
        [cx - rx * 0.72, cy - ry * 0.54],
        [cx - rx * 0.30, cy - ry * 0.96],
        [cx + rx * 0.16, cy - ry * 1.00],
        [cx + rx * 0.66, cy - ry * 0.66]
      ], 4)),
      taper: [0.35, 0.35],
      stroke: PAL.inkSoft,
      strokeWidth: round2(clamp(1.35 * sc, 0.8, 1.6)),
      opacity: 0.78,
      material: 'skin',
      carve: -0.32,
      inkRole: 'detail'
    });

    /* 下まぶたの涙袋ライン */
    b.addPolyline({
      id: pfx + 'lower_crease',
      z: zAt(0.94),
      points: rPts(sampleOpenSpline([
        [cx - rx * 0.64, cy + ry * 0.70],
        [cx, cy + ry * 1.00],
        [cx + rx * 0.62, cy + ry * 0.72]
      ], 4)),
      taper: [0.3, 0.3],
      stroke: PAL.inkSoft,
      strokeWidth: round2(clamp(1.1 * sc, 0.7, 1.3)),
      opacity: 0.60,
      material: 'skin',
      carve: -0.25,
      inkRole: 'detail'
    });
  }

  /* 2) すき（農具「耒・力」）リグ（力・男で共用） */
  function plowRig(b, opts) {
    opts = opts || {};
    var pfx = opts.idPrefix || 'plow_';
    var ox = opts.ox !== undefined ? opts.ox : 0;
    var oy = opts.oy !== undefined ? opts.oy : 0;
    var sx = opts.sx !== undefined ? opts.sx : 1.0;
    var sy = opts.sy !== undefined ? opts.sy : 1.0;
    var sc = Math.sqrt(Math.abs(sx * sy));
    var z0 = opts.zBase !== undefined ? opts.zBase : 0.08;
    var zSpan = opts.zSpan !== undefined ? opts.zSpan : 0.84;
    function zAt(f) { return round2(clamp(z0 + zSpan * f, 0, 1)); }
    function pt(x, y, r) {
      var nx = ox + x * sx;
      var ny = oy + y * sy;
      return r !== undefined ? [nx, ny, Math.max(0.9, r * sc)] : [nx, ny];
    }

    /* 刃先の土の陰影（glow） */
    b.addPolygon({
      id: pfx + 'soil_shadow',
      z: zAt(0.03),
      points: organicBlob({
        cx: ox + 90 * sx,
        cy: oy + 168 * sy,
        rx: 28 * sx,
        ry: 9 * sy,
        points: 24,
        seed: 512,
        harmonics: [{ freq: 3, amp: 0.08, phase: 0.6 }]
      }),
      fill: PAL.earthShadow,
      fill2: PAL.earthDark,
      opacity: 0.24,
      stroke: null,
      strokeWidth: 0,
      material: 'wood',
      inflate: 0.14,
      maxRadius: 9,
      textureAngle: 0,
      inkRole: 'glow'
    });

    /* 下端の副すき刃（左向き二又の奥刃） */
    var subBladePts = sampleClosedSpline([
      pt(102, 128),
      pt(94, 144),
      pt(84, 161),
      pt(76, 174),
      pt(88, 170),
      pt(101, 152),
      pt(112, 132)
    ], 4);
    b.addPolygon({
      id: pfx + 'blade_sub',
      z: zAt(0.18),
      points: subBladePts,
      fill: PAL.stoneMid,
      fill2: PAL.stoneDark,
      stroke: PAL.ink,
      strokeWidth: round2(clamp(1.8 * sc, 1.1, 2.2)),
      material: 'gold',
      inflate: 0.44,
      maxRadius: 8,
      textureAngle: 2.1,
      inkRole: 'main'
    });

    /* 下端の主すき刃（大きく鋭い青銅・鉄のすき先） */
    var mainBladePts = sampleClosedSpline([
      pt(99, 114),
      pt(84, 126),
      pt(70, 144),
      pt(63, 163),
      pt(73, 166),
      pt(91, 154),
      pt(106, 136),
      pt(115, 118)
    ], 4);
    b.addPolygon({
      id: pfx + 'blade_main',
      z: zAt(0.28),
      points: mainBladePts,
      spine: [pt(107, 120, 6.0), pt(86, 143, 5.8), pt(67, 162, 2.2)],
      fill: PAL.silver,
      fill2: PAL.stoneDark,
      stroke: PAL.ink,
      strokeWidth: round2(clamp(2.2 * sc, 1.3, 2.5)),
      material: 'gold',
      inflate: 0.56,
      maxRadius: 11,
      textureAngle: 2.2,
      inkRole: 'main'
    });

    /* すき刃の研ぎ光沢ハイライト */
    b.addPolyline({
      id: pfx + 'blade_edge',
      z: zAt(0.36),
      points: sampleOpenSpline([pt(93, 124), pt(76, 144), pt(67, 160)], 3),
      taper: [0.45, 0.85],
      stroke: PAL.white,
      strokeWidth: round2(clamp(1.35 * sc, 0.8, 1.6)),
      opacity: 0.84,
      material: 'gold',
      carve: 0.35,
      inkRole: 'detail'
    });

    /* 足掛け踏み木（右中段へはっきり張り出す踏み込み突起） */
    var stepPeg = ribbonFromSpine([
      pt(106, 86, 5.0),
      pt(121, 84, 4.6),
      pt(134, 89, 3.8),
      pt(136, 100, 2.8)
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
    b.addPolygon({
      id: pfx + 'step_peg',
      z: zAt(0.44),
      points: stepPeg.points,
      spine: stepPeg.spine,
      fill: PAL.woodMid,
      fill2: PAL.woodDark,
      stroke: PAL.ink,
      strokeWidth: round2(clamp(2.0 * sc, 1.2, 2.3)),
      material: 'wood',
      inflate: 0.54,
      maxRadius: 8,
      textureAngle: 0.25,
      inkRole: 'main'
    });

    /* 丈夫な曲がり木柄（右上握りから左下刃元へ大きく弧を描く主幹） */
    var shaftRib = ribbonFromSpine([
      pt(128, 28, 4.4),
      pt(123, 46, 5.2),
      pt(114, 72, 5.8),
      pt(105, 98, 6.2),
      pt(102, 122, 6.0)
    ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
    b.addPolygon({
      id: pfx + 'shaft',
      z: zAt(0.54),
      points: shaftRib.points,
      spine: shaftRib.spine,
      fill: PAL.woodLight,
      fill2: PAL.woodDark,
      stroke: PAL.ink,
      strokeWidth: round2(clamp(2.3 * sc, 1.4, 2.6)),
      material: 'wood',
      inflate: 0.64,
      maxRadius: 11,
      textureAngle: 1.78,
      inkRole: 'main'
    });

    /* 握り頭の横手・T字柄頭（上端） */
    var gripRib = ribbonFromSpine([
      pt(114, 30, 3.6),
      pt(126, 27, 4.2),
      pt(135, 31, 3.4)
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
    b.addPolygon({
      id: pfx + 'grip',
      z: zAt(0.62),
      points: gripRib.points,
      spine: gripRib.spine,
      fill: PAL.woodHi,
      fill2: PAL.woodMid,
      stroke: PAL.ink,
      strokeWidth: round2(clamp(1.9 * sc, 1.1, 2.2)),
      material: 'wood',
      inflate: 0.52,
      maxRadius: 7,
      textureAngle: 0.08,
      inkRole: 'main'
    });

    /* 踏み木と柄を縛る太い藁縄バンド */
    var rope1 = ribbonFromSpine([
      pt(100, 82, 2.8),
      pt(109, 86, 3.0),
      pt(117, 92, 2.6)
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
    b.addPolygon({
      id: pfx + 'rope_step',
      z: zAt(0.70),
      points: rope1.points,
      fill: PAL.gold,
      fill2: PAL.gold2,
      stroke: PAL.ink,
      strokeWidth: round2(clamp(1.4 * sc, 0.9, 1.7)),
      material: 'cloth',
      inflate: 0.42,
      maxRadius: 6,
      textureAngle: 0.5,
      inkRole: 'detail'
    });

    /* 柄と青銅刃の接合締め縄（ソケット結束） */
    var rope2 = ribbonFromSpine([
      pt(94, 114, 3.0),
      pt(104, 119, 3.2),
      pt(114, 123, 2.8)
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
    b.addPolygon({
      id: pfx + 'rope_blade',
      z: zAt(0.76),
      points: rope2.points,
      fill: PAL.clothTrim,
      fill2: PAL.earthMid,
      stroke: PAL.ink,
      strokeWidth: round2(clamp(1.4 * sc, 0.9, 1.7)),
      material: 'cloth',
      inflate: 0.42,
      maxRadius: 6,
      textureAngle: 0.4,
      inkRole: 'detail'
    });

    /* 木柄の木目ハイライトと節筋 */
    b.addPolyline({
      id: pfx + 'wood_hi',
      z: zAt(0.84),
      points: sampleOpenSpline([pt(125, 36), pt(116, 64), pt(106, 94), pt(102, 112)], 4),
      taper: [0.65, 0.35],
      stroke: PALETTE_WOOD_HI(),
      strokeWidth: round2(clamp(1.3 * sc, 0.8, 1.6)),
      opacity: 0.72,
      material: 'wood',
      carve: 0.28,
      inkRole: 'detail'
    });
    b.addPolyline({
      id: pfx + 'wood_grain',
      z: zAt(0.88),
      points: sampleOpenSpline([pt(122, 46), pt(112, 76), pt(105, 106)], 4),
      taper: [0.4, 0.75],
      stroke: PAL.woodDark,
      strokeWidth: round2(clamp(1.05 * sc, 0.7, 1.3)),
      opacity: 0.72,
      material: 'wood',
      carve: -0.35,
      inkRole: 'detail'
    });
  }

  function PALETTE_WOOD_HI() { return PAL.woodHi; }

  /* 3) 正面立ち人物リグ（大・立で共用） */
  function standingFrontPersonRig(b, opts) {
    opts = opts || {};
    var pfx = opts.idPrefix || 'front_';
    var cx = opts.cx !== undefined ? opts.cx : 100;
    var topY = opts.topY !== undefined ? opts.topY : 25;
    var footY = opts.footY !== undefined ? opts.footY : 175;
    var h = footY - topY;
    var sc = h / 150;
    var armSpan = opts.armSpan !== undefined ? opts.armSpan : 35;
    var legSpan = opts.legSpan !== undefined ? opts.legSpan : 24;
    var robeFill = opts.robeFill || PAL.cloth;
    var robeFill2 = opts.robeFill2 || PAL.cloth2;
    var sleeveFill = opts.sleeveFill || PAL.clothLight;
    var sleeveFill2 = opts.sleeveFill2 || PAL.cloth;
    var z0 = opts.zBase !== undefined ? opts.zBase : 0.08;
    var zSpan = opts.zSpan !== undefined ? opts.zSpan : 0.84;
    function zAt(f) { return round2(clamp(z0 + zSpan * f, 0, 1)); }

    var headR = 13.5 * sc;
    var headCy = topY + headR + 2.5 * sc;
    var neckY = headCy + headR + 1.5 * sc;
    var shoulderY = neckY + 5.8 * sc;
    var waistY = topY + h * 0.56;
    var hipY = topY + h * 0.68;

    /* 接地影（glow） */
    b.addPolygon({
      id: pfx + 'shadow',
      z: zAt(0.02),
      points: ellipsePolygon(cx, footY - 1.5, legSpan * 1.15, 4.8 * sc, 0, 24),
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

    /* 左右の脚（ハの字に力強く踏みしめる） */
    var leftLeg = ribbonFromSpine([
      [cx - 6.2 * sc, hipY - 6 * sc, 5.4 * sc],
      [cx - legSpan * 0.62, lerp(hipY, footY, 0.52), 4.4 * sc],
      [cx - legSpan * 0.96, footY - 4.5 * sc, 3.4 * sc]
    ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
    b.addPolygon({
      id: pfx + 'leg_l',
      z: zAt(0.14),
      points: leftLeg.points,
      spine: leftLeg.spine,
      fill: PAL.cloth2,
      fill2: PAL.clothDark,
      stroke: PAL.ink,
      strokeWidth: round2(2.1 * sc),
      material: 'cloth',
      inflate: 0.50,
      maxRadius: 8,
      textureAngle: 1.75,
      inkRole: 'main'
    });

    var rightLeg = ribbonFromSpine([
      [cx + 6.2 * sc, hipY - 6 * sc, 5.4 * sc],
      [cx + legSpan * 0.62, lerp(hipY, footY, 0.52), 4.4 * sc],
      [cx + legSpan * 0.96, footY - 4.5 * sc, 3.4 * sc]
    ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
    b.addPolygon({
      id: pfx + 'leg_r',
      z: zAt(0.16),
      points: rightLeg.points,
      spine: rightLeg.spine,
      fill: PAL.cloth2,
      fill2: PAL.clothDark,
      stroke: PAL.ink,
      strokeWidth: round2(2.1 * sc),
      material: 'cloth',
      inflate: 0.50,
      maxRadius: 8,
      textureAngle: 1.38,
      inkRole: 'main'
    });

    /* 左右の履物 */
    b.addPolygon({
      id: pfx + 'shoe_l',
      z: zAt(0.20),
      points: ellipsePolygon(cx - legSpan * 1.04, footY - 2.6 * sc, 5.8 * sc, 3.0 * sc, -0.1, 18),
      fill: PAL.woodDark,
      fill2: PAL.hair2,
      stroke: PAL.ink,
      strokeWidth: round2(1.6 * sc),
      material: 'wood',
      inflate: 0.36,
      maxRadius: 5,
      textureAngle: 0,
      inkRole: 'detail'
    });
    b.addPolygon({
      id: pfx + 'shoe_r',
      z: zAt(0.22),
      points: ellipsePolygon(cx + legSpan * 1.04, footY - 2.6 * sc, 5.8 * sc, 3.0 * sc, 0.1, 18),
      fill: PAL.woodDark,
      fill2: PAL.hair2,
      stroke: PAL.ink,
      strokeWidth: round2(1.6 * sc),
      material: 'wood',
      inflate: 0.36,
      maxRadius: 5,
      textureAngle: 0,
      inkRole: 'detail'
    });

    /* 広げた両腕の袖と手 */
    var armEndY = shoulderY + 18 * sc;
    var leftArm = ribbonFromSpine([
      [cx - 8.5 * sc, shoulderY + 2 * sc, 5.6 * sc],
      [cx - armSpan * 0.58, shoulderY + 9 * sc, 5.0 * sc],
      [cx - armSpan * 0.88, armEndY, 4.0 * sc]
    ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
    b.addPolygon({
      id: pfx + 'arm_l',
      z: zAt(0.28),
      points: leftArm.points,
      spine: leftArm.spine,
      fill: sleeveFill,
      fill2: sleeveFill2,
      stroke: PAL.ink,
      strokeWidth: round2(2.0 * sc),
      material: 'cloth',
      inflate: 0.54,
      maxRadius: 9,
      textureAngle: 2.65,
      inkRole: 'main'
    });

    var rightArm = ribbonFromSpine([
      [cx + 8.5 * sc, shoulderY + 2 * sc, 5.6 * sc],
      [cx + armSpan * 0.58, shoulderY + 9 * sc, 5.0 * sc],
      [cx + armSpan * 0.88, armEndY, 4.0 * sc]
    ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
    b.addPolygon({
      id: pfx + 'arm_r',
      z: zAt(0.30),
      points: rightArm.points,
      spine: rightArm.spine,
      fill: sleeveFill,
      fill2: sleeveFill2,
      stroke: PAL.ink,
      strokeWidth: round2(2.0 * sc),
      material: 'cloth',
      inflate: 0.54,
      maxRadius: 9,
      textureAngle: 0.48,
      inkRole: 'main'
    });

    b.addPolygon({
      id: pfx + 'hand_l',
      z: zAt(0.34),
      points: ellipsePolygon(cx - armSpan * 0.94, armEndY + 2.0 * sc, 3.8 * sc, 3.2 * sc, -0.4, 18),
      fill: PAL.skin,
      fill2: PAL.skin2,
      stroke: PAL.ink,
      strokeWidth: round2(1.5 * sc),
      material: 'skin',
      inflate: 0.42,
      maxRadius: 5,
      textureAngle: 0,
      inkRole: 'main'
    });
    b.addPolygon({
      id: pfx + 'hand_r',
      z: zAt(0.36),
      points: ellipsePolygon(cx + armSpan * 0.94, armEndY + 2.0 * sc, 3.8 * sc, 3.2 * sc, 0.4, 18),
      fill: PAL.skin,
      fill2: PAL.skin2,
      stroke: PAL.ink,
      strokeWidth: round2(1.5 * sc),
      material: 'skin',
      inflate: 0.42,
      maxRadius: 5,
      textureAngle: 0,
      inkRole: 'main'
    });

    /* 上衣の胴体（腰で締まって裾がわずかに広がる古代装束） */
    var tunicPts = sampleClosedSpline([
      [cx - 11.0 * sc, shoulderY - 1.5 * sc],
      [cx, shoulderY - 3.0 * sc],
      [cx + 11.0 * sc, shoulderY - 1.5 * sc],
      [cx + 10.5 * sc, waistY],
      [cx + 14.5 * sc, hipY + 5 * sc],
      [cx + 4.0 * sc, hipY + 7 * sc],
      [cx - 4.0 * sc, hipY + 7 * sc],
      [cx - 14.5 * sc, hipY + 5 * sc],
      [cx - 10.5 * sc, waistY]
    ], 4);
    b.addPolygon({
      id: pfx + 'tunic',
      z: zAt(0.44),
      points: tunicPts,
      spine: [
        [cx, shoulderY + 2 * sc, 9.0 * sc],
        [cx, waistY, 8.8 * sc],
        [cx, hipY + 2 * sc, 11.0 * sc]
      ],
      fill: robeFill,
      fill2: robeFill2,
      stroke: PAL.ink,
      strokeWidth: round2(2.2 * sc),
      material: 'cloth',
      inflate: 0.64,
      maxRadius: 13,
      textureAngle: 1.57,
      inkRole: 'main'
    });

    /* 合わせ襟（V字）と金の帯・垂れ */
    var collarPts = sampleClosedSpline([
      [cx - 6.8 * sc, neckY + 0.5 * sc],
      [cx + 6.8 * sc, neckY + 0.5 * sc],
      [cx + 7.5 * sc, shoulderY + 4.5 * sc],
      [cx, shoulderY + 15.0 * sc],
      [cx - 7.5 * sc, shoulderY + 4.5 * sc]
    ], 4);
    b.addPolygon({
      id: pfx + 'collar',
      z: zAt(0.50),
      points: collarPts,
      fill: PAL.clothTrim,
      fill2: PAL.clothTrim2,
      stroke: PAL.ink,
      strokeWidth: round2(1.4 * sc),
      material: 'cloth',
      inflate: 0.34,
      maxRadius: 6,
      textureAngle: 1.57,
      inkRole: 'detail'
    });

    var sash = ribbonFromSpine([
      [cx - 10.8 * sc, waistY + 1.5 * sc, 2.9 * sc],
      [cx, waistY + 2.8 * sc, 3.1 * sc],
      [cx + 10.8 * sc, waistY + 1.5 * sc, 2.9 * sc]
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
    b.addPolygon({
      id: pfx + 'sash',
      z: zAt(0.56),
      points: sash.points,
      fill: PAL.gold,
      fill2: PAL.gold2,
      stroke: PAL.ink,
      strokeWidth: round2(1.4 * sc),
      material: 'gold',
      inflate: 0.38,
      maxRadius: 6,
      textureAngle: 0,
      inkRole: 'detail'
    });

    var sashDrop = ribbonFromSpine([
      [cx, waistY + 4.0 * sc, 2.4 * sc],
      [cx, hipY + 9.0 * sc, 1.8 * sc]
    ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.2 * sc });
    b.addPolygon({
      id: pfx + 'sash_drop',
      z: zAt(0.60),
      points: sashDrop.points,
      fill: PAL.gold,
      fill2: PAL.gold2,
      stroke: PAL.ink,
      strokeWidth: round2(1.25 * sc),
      material: 'gold',
      inflate: 0.30,
      maxRadius: 5,
      textureAngle: 1.57,
      inkRole: 'detail'
    });

    /* 首・頭頂の結い髪・正面顔 */
    var neck = ribbonFromSpine([
      [cx, headCy + headR * 0.72, 4.0 * sc],
      [cx, neckY + 4.5 * sc, 4.2 * sc]
    ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
    b.addPolygon({
      id: pfx + 'neck',
      z: zAt(0.64),
      points: neck.points,
      fill: PAL.skin,
      fill2: PAL.skin2,
      stroke: PAL.ink,
      strokeWidth: round2(1.6 * sc),
      material: 'skin',
      inflate: 0.42,
      maxRadius: 6,
      textureAngle: 1.57,
      inkRole: 'main'
    });

    b.addPolygon({
      id: pfx + 'topknot',
      z: zAt(0.68),
      points: ellipsePolygon(cx, topY + 4.2 * sc, 5.4 * sc, 4.2 * sc, 0, 20),
      fill: PAL.hair,
      fill2: PAL.hair2,
      stroke: PAL.ink,
      strokeWidth: round2(1.6 * sc),
      material: 'hair',
      inflate: 0.48,
      maxRadius: 6,
      textureAngle: 0,
      inkRole: 'main'
    });

    b.addPolygon({
      id: pfx + 'head',
      z: zAt(0.74),
      points: ellipsePolygon(cx, headCy, headR * 0.96, headR, 0, 28),
      spine: [[cx, headCy - headR * 0.45, headR * 0.55], [cx, headCy + headR * 0.45, headR * 0.52]],
      fill: PAL.skin,
      fill2: PAL.skin2,
      stroke: PAL.ink,
      strokeWidth: round2(2.0 * sc),
      material: 'skin',
      inflate: 0.66,
      maxRadius: 11,
      textureAngle: 1.57,
      inkRole: 'main'
    });

    var hairFront = sampleClosedSpline([
      [cx - headR * 0.94, headCy - headR * 0.05],
      [cx - headR * 0.80, headCy - headR * 0.82],
      [cx, headCy - headR * 1.06],
      [cx + headR * 0.80, headCy - headR * 0.82],
      [cx + headR * 0.94, headCy - headR * 0.05],
      [cx + headR * 0.64, headCy - headR * 0.34],
      [cx, headCy - headR * 0.44],
      [cx - headR * 0.64, headCy - headR * 0.34]
    ], 4);
    b.addPolygon({
      id: pfx + 'hair_front',
      z: zAt(0.80),
      points: hairFront,
      fill: PAL.hair,
      fill2: PAL.hair2,
      stroke: PAL.ink,
      strokeWidth: round2(1.7 * sc),
      material: 'hair',
      inflate: 0.48,
      maxRadius: 8,
      textureAngle: 0,
      inkRole: 'detail'
    });

    /* 頬の血色・目・穏やかな笑顔 */
    b.addPolygon({
      id: pfx + 'cheek_l',
      z: zAt(0.84),
      points: ellipsePolygon(cx - headR * 0.46, headCy + headR * 0.22, headR * 0.20, headR * 0.14, 0, 16),
      fill: PAL.skinCheek,
      fill2: PAL.skin,
      opacity: 0.48,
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
      z: zAt(0.85),
      points: ellipsePolygon(cx + headR * 0.46, headCy + headR * 0.22, headR * 0.20, headR * 0.14, 0, 16),
      fill: PAL.skinCheek,
      fill2: PAL.skin,
      opacity: 0.48,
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
      z: zAt(0.90),
      points: [
        [cx - headR * 0.48, headCy - headR * 0.04],
        [cx - headR * 0.32, headCy - headR * 0.10],
        [cx - headR * 0.18, headCy - headR * 0.04]
      ],
      taper: [0.7, 0.7],
      stroke: PAL.ink,
      strokeWidth: round2(1.25 * sc),
      opacity: 0.92,
      material: 'hair',
      carve: -0.35,
      inkRole: 'detail'
    });
    b.addPolyline({
      id: pfx + 'eye_r',
      z: zAt(0.91),
      points: [
        [cx + headR * 0.18, headCy - headR * 0.04],
        [cx + headR * 0.32, headCy - headR * 0.10],
        [cx + headR * 0.48, headCy - headR * 0.04]
      ],
      taper: [0.7, 0.7],
      stroke: PAL.ink,
      strokeWidth: round2(1.25 * sc),
      opacity: 0.92,
      material: 'hair',
      carve: -0.35,
      inkRole: 'detail'
    });
    b.addPolyline({
      id: pfx + 'mouth',
      z: zAt(0.94),
      points: [
        [cx - headR * 0.24, headCy + headR * 0.40],
        [cx, headCy + headR * 0.48],
        [cx + headR * 0.24, headCy + headR * 0.40]
      ],
      taper: [0.55, 0.55],
      stroke: PAL.inkSoft,
      strokeWidth: round2(1.0 * sc),
      opacity: 0.82,
      material: 'skin',
      carve: -0.25,
      inkRole: 'detail'
    });
  }

  /* 4) ひざまずく身体リグ（女・見の下半身で共用） */
  function kneelingBodyRig(b, opts) {
    opts = opts || {};
    var pfx = opts.idPrefix || 'kneel_';
    var cx = opts.cx !== undefined ? opts.cx : 100;
    var shoulderY = opts.shoulderY !== undefined ? opts.shoulderY : 60;
    var footY = opts.footY !== undefined ? opts.footY : 174;
    var sc = opts.scale !== undefined ? opts.scale : 1.0;
    var robeFill = opts.robeFill || PAL.clothWarm;
    var robeFill2 = opts.robeFill2 || PAL.clothWarm2;
    var sleeveFill = opts.sleeveFill || PAL.clothTrim;
    var sleeveFill2 = opts.sleeveFill2 || PAL.clothWarm;
    var crossHands = Boolean(opts.crossHands);
    var z0 = opts.zBase !== undefined ? opts.zBase : 0.08;
    var zSpan = opts.zSpan !== undefined ? opts.zSpan : 0.62;
    function zAt(f) { return round2(clamp(z0 + zSpan * f, 0, 1)); }

    var h = footY - shoulderY;
    var waistY = shoulderY + h * 0.44;
    var kneeY = shoulderY + h * 0.78;

    /* 接地影（glow） */
    b.addPolygon({
      id: pfx + 'shadow',
      z: zAt(0.02),
      points: ellipsePolygon(cx + 2 * sc, footY - 1.5, 28 * sc, 5.0 * sc, 0, 24),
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

    /* 後方へ折り畳んだ足先（正座・跪坐のかかと側） */
    var footBack = sampleClosedSpline([
      [cx + 6 * sc, footY - 10 * sc],
      [cx + 22 * sc, footY - 12 * sc],
      [cx + 26 * sc, footY - 3 * sc],
      [cx + 18 * sc, footY + 1 * sc],
      [cx + 4 * sc, footY - 1 * sc]
    ], 4);
    b.addPolygon({
      id: pfx + 'foot_back',
      z: zAt(0.12),
      points: footBack,
      fill: PAL.skin,
      fill2: PAL.skin2,
      stroke: PAL.ink,
      strokeWidth: round2(1.7 * sc),
      material: 'skin',
      inflate: 0.42,
      maxRadius: 7,
      textureAngle: 0,
      inkRole: 'detail'
    });

    /* ひざまずく下半身の裳裾（左前へ膝を突き、後ろへ裾をたたむ優美な曲線） */
    var lowerRobe = sampleClosedSpline([
      [cx - 12 * sc, waistY - 2 * sc],
      [cx + 14 * sc, waistY - 4 * sc],
      [cx + 22 * sc, lerp(waistY, kneeY, 0.60)],
      [cx + 17 * sc, footY - 5 * sc],
      [cx - 6 * sc, footY - 1 * sc],
      [cx - 24 * sc, footY - 5 * sc],
      [cx - 25 * sc, kneeY - 4 * sc],
      [cx - 14 * sc, lerp(waistY, kneeY, 0.45)]
    ], 5);
    b.addPolygon({
      id: pfx + 'lower_robe',
      z: zAt(0.24),
      points: lowerRobe,
      spine: [
        [cx + 2 * sc, waistY + 4 * sc, 11 * sc],
        [cx + 4 * sc, kneeY, 14 * sc],
        [cx - 12 * sc, footY - 7 * sc, 9 * sc]
      ],
      fill: robeFill,
      fill2: robeFill2,
      stroke: PAL.ink,
      strokeWidth: round2(2.2 * sc),
      material: 'cloth',
      inflate: 0.64,
      maxRadius: 14,
      textureAngle: 1.35,
      inkRole: 'main'
    });

    /* 上半身の胴（しなやかに前傾した背中と胸元） */
    var upperRobe = sampleClosedSpline([
      [cx - 7 * sc, shoulderY - 2 * sc],
      [cx + 10 * sc, shoulderY + 1 * sc],
      [cx + 17 * sc, lerp(shoulderY, waistY, 0.60)],
      [cx + 14 * sc, waistY + 4 * sc],
      [cx - 11 * sc, waistY + 5 * sc],
      [cx - 14 * sc, lerp(shoulderY, waistY, 0.50)]
    ], 4);
    b.addPolygon({
      id: pfx + 'upper_robe',
      z: zAt(0.36),
      points: upperRobe,
      spine: [
        [cx + 2 * sc, shoulderY + 4 * sc, 8.5 * sc],
        [cx + 2 * sc, waistY, 9.5 * sc]
      ],
      fill: robeFill,
      fill2: robeFill2,
      stroke: PAL.ink,
      strokeWidth: round2(2.1 * sc),
      material: 'cloth',
      inflate: 0.60,
      maxRadius: 12,
      textureAngle: 1.48,
      inkRole: 'main'
    });

    /* 襟と帯 */
    var collar = sampleClosedSpline([
      [cx - 7 * sc, shoulderY - 1 * sc],
      [cx + 5 * sc, shoulderY - 1 * sc],
      [cx + 3 * sc, shoulderY + 11 * sc],
      [cx - 11 * sc, shoulderY + 14 * sc],
      [cx - 11 * sc, shoulderY + 5 * sc]
    ], 4);
    b.addPolygon({
      id: pfx + 'collar',
      z: zAt(0.44),
      points: collar,
      fill: PAL.clothTrim,
      fill2: PAL.clothTrim2,
      stroke: PAL.ink,
      strokeWidth: round2(1.4 * sc),
      material: 'cloth',
      inflate: 0.32,
      maxRadius: 6,
      textureAngle: 1.2,
      inkRole: 'detail'
    });

    var sash = ribbonFromSpine([
      [cx - 13 * sc, waistY + 1 * sc, 3.0 * sc],
      [cx + 1 * sc, waistY + 3.5 * sc, 3.3 * sc],
      [cx + 16 * sc, waistY + 0.5 * sc, 2.8 * sc]
    ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
    b.addPolygon({
      id: pfx + 'sash',
      z: zAt(0.52),
      points: sash.points,
      fill: PAL.gold,
      fill2: PAL.gold2,
      stroke: PAL.ink,
      strokeWidth: round2(1.4 * sc),
      material: 'gold',
      inflate: 0.38,
      maxRadius: 6,
      textureAngle: 0.08,
      inkRole: 'detail'
    });

    /* 膝まわりの衣のひだポリライン */
    b.addPolyline({
      id: pfx + 'fold_1',
      z: zAt(0.58),
      points: sampleOpenSpline([
        [cx + 6 * sc, waistY + 10 * sc],
        [cx - 2 * sc, kneeY + 2 * sc],
        [cx - 18 * sc, footY - 8 * sc]
      ], 4),
      taper: [0.85, 0.30],
      stroke: PAL.inkSoft,
      strokeWidth: round2(1.2 * sc),
      opacity: 0.68,
      material: 'cloth',
      carve: -0.35,
      inkRole: 'detail'
    });
    b.addPolyline({
      id: pfx + 'fold_2',
      z: zAt(0.60),
      points: sampleOpenSpline([
        [cx + 13 * sc, waistY + 12 * sc],
        [cx + 11 * sc, kneeY + 8 * sc],
        [cx - 2 * sc, footY - 5 * sc]
      ], 4),
      taper: [0.80, 0.30],
      stroke: PAL.inkSoft,
      strokeWidth: round2(1.1 * sc),
      opacity: 0.62,
      material: 'cloth',
      carve: -0.32,
      inkRole: 'detail'
    });

    /* 胸の前で重ねる優美な両袖と手（女）または前へ添える腕（見） */
    if (crossHands) {
      var backSleeve = sampleClosedSpline([
        [cx - 4 * sc, shoulderY + 6 * sc],
        [cx - 20 * sc, shoulderY + 14 * sc],
        [cx - 29 * sc, shoulderY + 28 * sc],
        [cx - 18 * sc, shoulderY + 34 * sc],
        [cx - 4 * sc, shoulderY + 24 * sc]
      ], 4);
      b.addPolygon({
        id: pfx + 'sleeve_back',
        z: zAt(0.68),
        points: backSleeve,
        fill: robeFill,
        fill2: robeFill2,
        stroke: PAL.ink,
        strokeWidth: round2(1.8 * sc),
        material: 'cloth',
        inflate: 0.48,
        maxRadius: 8,
        textureAngle: 2.3,
        inkRole: 'main'
      });

      var frontSleeve = sampleClosedSpline([
        [cx + 4 * sc, shoulderY + 8 * sc],
        [cx + 8 * sc, shoulderY + 22 * sc],
        [cx - 8 * sc, shoulderY + 33 * sc],
        [cx - 24 * sc, shoulderY + 28 * sc],
        [cx - 22 * sc, shoulderY + 18 * sc],
        [cx - 6 * sc, shoulderY + 16 * sc]
      ], 4);
      b.addPolygon({
        id: pfx + 'sleeve_front',
        z: zAt(0.76),
        points: frontSleeve,
        fill: sleeveFill,
        fill2: sleeveFill2,
        stroke: PAL.ink,
        strokeWidth: round2(1.9 * sc),
        material: 'cloth',
        inflate: 0.54,
        maxRadius: 9,
        textureAngle: 2.6,
        inkRole: 'main'
      });

      /* 胸の前でそっと重ねた両手 */
      b.addPolygon({
        id: pfx + 'hands_crossed',
        z: zAt(0.86),
        points: ellipsePolygon(cx - 25 * sc, shoulderY + 23 * sc, 5.2 * sc, 4.0 * sc, -0.3, 20),
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: round2(1.5 * sc),
        material: 'skin',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'main'
      });
    } else {
      var armRib = ribbonFromSpine([
        [cx + 2 * sc, shoulderY + 9 * sc, 5.0 * sc],
        [cx - 8 * sc, waistY - 2 * sc, 4.6 * sc],
        [cx - 19 * sc, waistY + 10 * sc, 3.8 * sc]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: pfx + 'arm',
        z: zAt(0.74),
        points: armRib.points,
        spine: armRib.spine,
        fill: sleeveFill,
        fill2: sleeveFill2,
        stroke: PAL.ink,
        strokeWidth: round2(1.9 * sc),
        material: 'cloth',
        inflate: 0.52,
        maxRadius: 8,
        textureAngle: 2.4,
        inkRole: 'main'
      });
      b.addPolygon({
        id: pfx + 'hand',
        z: zAt(0.84),
        points: ellipsePolygon(cx - 22 * sc, waistY + 12 * sc, 4.2 * sc, 3.2 * sc, -0.25, 18),
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: round2(1.5 * sc),
        material: 'skin',
        inflate: 0.42,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'main'
      });
    }
  }

  /* ==========================================================================
   * 1. 休（会意・甲骨文原典・実装済みそのまま維持）
   * ========================================================================== */
  P.registerChar('休', {
    meta: {
      grade: 1,
      group: 'living',
      kind: 'ideograph',
      stage1Label: '甲骨文',
      officialMemo: '木のよこで人がからだを休める形'
    },
    build: function () {
      var b = createBuilder('kyu_');
      /* 右の木（甲骨文「休」SP1: x:89.2..145.5, y:39.7..168.6） */
      rigs.treeRig(b, {
        seed: 711,
        compact: true,
        zBase: 0.04,
        zSpan: 0.46,
        groundRx: 34,
        trunkSpine: [
          [121.1, 41.6, 1.0],
          [120.7, 54.0, 1.9],
          [120.2, 72.0, 3.4],
          [119.4, 106.0, 4.2],
          [118.8, 136.0, 4.4],
          [118.4, 167.0, 1.5]
        ],
        leftBranchSpine: [
          [119.4, 77.0, 3.1],
          [111.0, 66.2, 2.4],
          [101.6, 56.8, 1.2]
        ],
        rightBranchSpine: [
          [120.4, 78.5, 3.1],
          [128.5, 67.8, 2.4],
          [136.8, 58.0, 1.2]
        ],
        leftRootSpine: [
          [118.4, 128.0, 3.6],
          [105.8, 139.0, 2.8],
          [90.2, 149.2, 1.3]
        ],
        rightRootSpine: [
          [119.6, 132.0, 3.6],
          [132.2, 144.2, 2.8],
          [144.4, 155.2, 1.3]
        ],
        twigs: [
          [[108.5, 64.0, 1.35], [100.2, 64.5, 0.85]],
          [[120.4, 59.5, 1.4], [113.2, 51.0, 0.85]],
          [[120.5, 56.5, 1.35], [128.2, 48.5, 0.85]],
          [[129.0, 67.5, 1.35], [136.8, 69.2, 0.85]]
        ],
        foliageClusters: [
          { cx: 100.5, cy: 55.2, rx: 10.6, ry: 7.6, rot: -20, tone: 'deep' },
          { cx: 110.2, cy: 48.5, rx: 9.8, ry: 7.2, rot: -12, tone: 'mid' },
          { cx: 120.8, cy: 42.2, rx: 11.4, ry: 8.0, rot: -4, tone: 'deep' },
          { cx: 130.5, cy: 48.5, rx: 9.8, ry: 7.2, rot: 14, tone: 'mid' },
          { cx: 136.2, cy: 57.2, rx: 10.2, ry: 7.4, rot: 20, tone: 'deep' },
          { cx: 101.2, cy: 64.2, rx: 8.2, ry: 6.0, rot: -14, tone: 'mid' },
          { cx: 135.2, cy: 67.5, rx: 8.2, ry: 6.0, rot: 16, tone: 'mid' }
        ],
        leaves: [
          { x: 101.2, y: 56.0, len: 10.4, width: 5.6, angleDeg: -152, bend: -1.0, tone: 'fresh' },
          { x: 103.5, y: 56.5, len: 10.0, width: 5.4, angleDeg: -106, bend: 0.9, tone: 'mid' },
          { x: 111.5, y: 50.5, len: 9.8, width: 5.4, angleDeg: -128, bend: -0.9, tone: 'fresh' },
          { x: 120.2, y: 43.2, len: 10.6, width: 5.8, angleDeg: -126, bend: -0.9, tone: 'fresh' },
          { x: 121.0, y: 42.8, len: 9.8, width: 5.6, angleDeg: -82, bend: 0.8, tone: 'fresh' },
          { x: 121.8, y: 43.2, len: 10.4, width: 5.6, angleDeg: -42, bend: 0.9, tone: 'mid' },
          { x: 129.0, y: 49.5, len: 9.8, width: 5.4, angleDeg: -52, bend: 0.9, tone: 'fresh' },
          { x: 134.8, y: 57.5, len: 10.2, width: 5.6, angleDeg: -36, bend: 1.0, tone: 'fresh' },
          { x: 133.8, y: 60.2, len: 9.6, width: 5.2, angleDeg: 14, bend: 0.9, tone: 'mid' },
          { x: 102.0, y: 63.5, len: 9.2, width: 5.0, angleDeg: 168, bend: 0.8, tone: 'fresh' },
          { x: 133.2, y: 68.5, len: 9.0, width: 5.0, angleDeg: 22, bend: -0.8, tone: 'mid' }
        ]
      });

      /* 左の人（甲骨文「休」SP0: x:54.5..87.5, y:22.1..177.9、等方自然頭身） */
      rigs.humanSideRig(b, {
        cx: 74.0,
        topY: 22.8,
        footY: 177.0,
        scale: 0.98,
        slim: 0.72,
        backBulgeX: 86.2,
        handX: 55.6,
        handY: 94.4,
        footX: 69.2,
        resting: true,
        zBase: 0.54,
        zSpan: 0.42
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 2. 足（象形・金文原典）
   * 公式解説: ひざ（口）と足の形（止）を合わせた、あしの字
   * Stage 1 BBox=[62.1..137.9, 25.5..176.8](75.7x151.2) 重心(96.9, 94.4)
   * ========================================================================== */
  P.registerChar('足', {
    meta: {
      grade: 1,
      group: 'living',
      kind: 'pictograph',
      stage1Label: '金文',
      officialMemo: 'ひざ（口）と足の形（止）を合わせた、あしの字'
    },
    build: function () {
      var b = createBuilder('ashi_');

    /* 接地影（glow） */
      b.addPolygon({
        id: 'ground_shadow',
        z: 0.04,
        points: ellipsePolygon(100, 174, 38, 6.0, 0, 26),
        fill: PAL.earthShadow,
        fill2: PAL.woodDark,
        opacity: 0.24,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.14,
        maxRadius: 10,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 自然な 3/4 側面の下肢（丸い膝〜ふくらはぎ〜足首〜左向きに踏みしめる素足） */
      var shinFootPts = sampleClosedSpline([
        [88, 54],
        [118, 54],
        [124, 84],
        [118, 118],
        [122, 142],
        [134, 158],
        [130, 172],
        [112, 174],
        [94, 170],
        [72, 174],
        [63, 168],
        [67, 155],
        [86, 145],
        [94, 128],
        [90, 94]
      ], 5);
      b.addPolygon({
        id: 'leg_foot',
        z: 0.24,
        points: shinFootPts,
        spine: [
          [103, 56, 14],
          [107, 92, 15],
          [108, 130, 12],
          [116, 160, 13],
          [78, 164, 10]
        ],
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'skin',
        inflate: 0.68,
        maxRadius: 16,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 上部：太もも〜膝の丸い袴裾（金文上部の丸いまとまり「口」に対応） */
      var thighCloth = sampleClosedSpline([
        [72, 30],
        [100, 26],
        [128, 30],
        [133, 47],
        [122, 60],
        [100, 64],
        [78, 60],
        [67, 47]
      ], 4);
      b.addPolygon({
        id: 'thigh_hem',
        z: 0.34,
        points: thighCloth,
        fill: PAL.cloth,
        fill2: PAL.cloth2,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'cloth',
        inflate: 0.58,
        maxRadius: 14,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 袴の縁飾り帯 */
      var hemBand = ribbonFromSpine([
        [71, 52, 3.0],
        [100, 58, 3.4],
        [128, 52, 3.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'hem_trim',
        z: 0.42,
        points: hemBand.points,
        fill: PAL.clothTrim,
        fill2: PAL.clothTrim2,
        stroke: PAL.ink,
        strokeWidth: 1.4,
        material: 'cloth',
        inflate: 0.34,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 丸い膝頭・膝皿（前側に丸く張り出す膝） */
      b.addPolygon({
        id: 'kneecap',
        z: 0.50,
        points: ellipsePolygon(95, 65, 13.5, 11.5, -0.15, 24),
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 1.7,
        material: 'skin',
        inflate: 0.62,
        maxRadius: 10,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 膝皿の明るいハイライト */
      b.addPolygon({
        id: 'kneecap_hi',
        z: 0.56,
        points: ellipsePolygon(91, 62, 6.5, 4.8, -0.2, 18),
        fill: PAL.skinHi,
        fill2: PAL.skin,
        opacity: 0.72,
        stroke: null,
        strokeWidth: 0,
        material: 'skin',
        inflate: 0.22,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* ふくらはぎ・かかとの立体陰影 */
      b.addPolygon({
        id: 'calf_shade',
        z: 0.60,
        points: sampleClosedSpline([
          [112, 74],
          [122, 90],
          [117, 126],
          [129, 160],
          [118, 168],
          [108, 128],
          [109, 94]
        ], 4),
        fill: PAL.skin2,
        fill2: PAL.skinCheek,
        opacity: 0.50,
        stroke: null,
        strokeWidth: 0,
        material: 'skin',
        inflate: 0.24,
        maxRadius: 8,
        textureAngle: 1.57,
        inkRole: 'detail'
      });

      /* 3/4 側面から見える親指と寄り添う足指先（足本体と一体化した自然なシルエット） */
      b.addPolygon({
        id: 'toe_big',
        z: 0.68,
        points: ellipsePolygon(70, 167, 7.6, 5.2, -0.12, 20),
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'skin',
        inflate: 0.48,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'toe_second',
        z: 0.66,
        points: ellipsePolygon(76, 161, 5.8, 4.0, -0.25, 18),
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 1.3,
        material: 'skin',
        inflate: 0.42,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'toe_nail',
        z: 0.72,
        points: ellipsePolygon(67, 164.5, 3.0, 2.0, -0.2, 16),
        fill: PAL.skinHi,
        fill2: PAL.paper,
        opacity: 0.85,
        stroke: PAL.inkSoft,
        strokeWidth: 0.7,
        material: 'feather',
        inflate: 0.16,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* すねのハイライト・くるぶし・土踏まずライン */
      b.addPolyline({
        id: 'shin_line',
        z: 0.82,
        points: sampleOpenSpline([[94, 80], [97, 110], [97, 138]], 4),
        taper: [0.65, 0.35],
        stroke: PAL.skinHi,
        strokeWidth: 1.4,
        opacity: 0.72,
        material: 'skin',
        carve: 0.30,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'ankle_mark',
        z: 0.86,
        points: sampleOpenSpline([[110, 140], [116, 146], [112, 152]], 3),
        taper: [0.45, 0.45],
        stroke: PAL.inkSoft,
        strokeWidth: 1.25,
        opacity: 0.72,
        material: 'skin',
        carve: -0.28,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'arch_line',
        z: 0.90,
        points: sampleOpenSpline([[84, 168], [97, 164], [112, 169]], 3),
        taper: [0.4, 0.4],
        stroke: PAL.inkSoft,
        strokeWidth: 1.15,
        opacity: 0.68,
        material: 'skin',
        carve: -0.28,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 3. 犬（象形・甲骨文原典：縦立ち姿勢）
   * 公式解説: 耳を立ててしっぽを巻いた犬の形
   * Stage 1 BBox=[62.8..137.2, 24.4..175.6](74.4x151.2) 重心(96.8, 93.6)
   * ========================================================================== */
  P.registerChar('犬', {
    meta: {
      grade: 1,
      group: 'living',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '耳を立ててしっぽを巻いた犬の形'
    },
    build: function () {
      var b = createBuilder('inu_');

      /* 足元の柔らかな影（glow） */
      b.addPolygon({
        id: 'ground_shadow',
        z: 0.04,
        points: ellipsePolygon(96, 173, 30, 5.5, 0, 22),
        fill: PAL.earthShadow,
        fill2: PAL.woodDark,
        opacity: 0.20,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.12,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 背側右上へくるりと巻いた柴犬のしっぽ */
      var tailRib = ribbonFromSpine([
        [113, 102, 5.2],
        [124, 92, 6.2],
        [132, 74, 6.6],
        [129, 57, 5.8],
        [119, 54, 4.4]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'tail',
        z: 0.14,
        points: tailRib.points,
        spine: tailRib.spine,
        fill: PAL.furLight,
        fill2: PAL.furMid,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'feather',
        inflate: 0.58,
        maxRadius: 10,
        textureAngle: -1.1,
        inkRole: 'main'
      });

      /* 左下へ張り出す後ろ脚（奥・手前） */
      var hindBack = ribbonFromSpine([
        [98, 136, 5.8],
        [82, 149, 4.6],
        [72, 166, 3.6]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'hind_leg_back',
        z: 0.18,
        points: hindBack.points,
        fill: PAL.furDark,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 1.8,
        material: 'feather',
        inflate: 0.44,
        maxRadius: 7,
        textureAngle: 2.2,
        inkRole: 'detail'
      });

      var hindFront = ribbonFromSpine([
        [104, 136, 7.6],
        [96, 152, 5.6],
        [84, 168, 4.2],
        [72, 171, 3.8]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'hind_leg_front',
        z: 0.28,
        points: hindFront.points,
        spine: hindFront.spine,
        fill: PAL.furMid,
        fill2: PAL.furDark,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'feather',
        inflate: 0.56,
        maxRadius: 9,
        textureAngle: 2.1,
        inkRole: 'main'
      });

      /* 左側へ張り出す前脚（2本で生き生きと） */
      var foreBack = ribbonFromSpine([
        [94, 80, 4.8],
        [78, 86, 4.0],
        [66, 94, 3.4]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'fore_leg_back',
        z: 0.22,
        points: foreBack.points,
        fill: PAL.furDark,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 1.8,
        material: 'feather',
        inflate: 0.44,
        maxRadius: 7,
        textureAngle: 2.7,
        inkRole: 'detail'
      });

      var foreFront = ribbonFromSpine([
        [96, 86, 5.8],
        [80, 96, 4.6],
        [67, 106, 3.8]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'fore_leg_front',
        z: 0.46,
        points: foreFront.points,
        spine: foreFront.spine,
        fill: PAL.furLight,
        fill2: PAL.furMid,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'feather',
        inflate: 0.52,
        maxRadius: 8,
        textureAngle: 2.6,
        inkRole: 'main'
      });

      /* 縦立ちのしなやかな胴体（胸〜くびれた腰〜尻） */
      var bodyPts = sampleClosedSpline([
        [96, 56],
        [114, 62],
        [120, 86],
        [117, 114],
        [121, 138],
        [108, 152],
        [92, 146],
        [88, 120],
        [86, 92],
        [88, 68]
      ], 5);
      b.addPolygon({
        id: 'body',
        z: 0.36,
        points: bodyPts,
        spine: [
          [102, 66, 12],
          [103, 98, 13],
          [105, 136, 13]
        ],
        fill: PAL.furMid,
        fill2: PAL.furDark,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'feather',
        inflate: 0.68,
        maxRadius: 15,
        textureAngle: 1.55,
        inkRole: 'main'
      });

      /* 胸元〜腹側の明るいクリーム毛（和犬の特徴） */
      var bellyPts = sampleClosedSpline([
        [90, 70],
        [102, 76],
        [102, 108],
        [98, 136],
        [90, 126],
        [87, 94]
      ], 4);
      b.addPolygon({
        id: 'belly_fur',
        z: 0.42,
        points: bellyPts,
        fill: PAL.birdBelly,
        fill2: PAL.furLight,
        opacity: 0.92,
        stroke: null,
        strokeWidth: 0,
        material: 'feather',
        inflate: 0.36,
        maxRadius: 9,
        textureAngle: 1.57,
        inkRole: 'detail'
      });

      /* ピンと立った後ろ耳 */
      var earBack = sampleClosedSpline([
        [92, 39],
        [96, 25],
        [105, 36],
        [99, 44]
      ], 4);
      b.addPolygon({
        id: 'ear_back',
        z: 0.50,
        points: earBack,
        fill: PAL.furDark,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 1.8,
        material: 'feather',
        inflate: 0.42,
        maxRadius: 6,
        textureAngle: -1.4,
        inkRole: 'main'
      });

      /* 左向きの犬の頭部（ふっくら頬＋突き出たマズル） */
      var headPts = sampleClosedSpline([
        [101, 34],
        [114, 41],
        [116, 56],
        [106, 67],
        [88, 66],
        [72, 57],
        [70, 49],
        [84, 44],
        [92, 36]
      ], 5);
      b.addPolygon({
        id: 'head',
        z: 0.58,
        points: headPts,
        spine: [[104, 48, 10], [88, 54, 8]],
        fill: PAL.furLight,
        fill2: PAL.furMid,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'feather',
        inflate: 0.64,
        maxRadius: 12,
        textureAngle: 0.2,
        inkRole: 'main'
      });

      /* 頬〜口元の白い毛（柴犬のウラジロ） */
      var muzzleWhite = sampleClosedSpline([
        [72, 53],
        [86, 52],
        [96, 58],
        [90, 65],
        [76, 61]
      ], 4);
      b.addPolygon({
        id: 'muzzle_white',
        z: 0.62,
        points: muzzleWhite,
        fill: PAL.birdBelly,
        fill2: PAL.paper,
        opacity: 0.90,
        stroke: null,
        strokeWidth: 0,
        material: 'feather',
        inflate: 0.28,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* ピンと立った手前耳＋内耳 */
      var earFront = sampleClosedSpline([
        [103, 41],
        [110, 26],
        [118, 40],
        [111, 47]
      ], 4);
      b.addPolygon({
        id: 'ear_front',
        z: 0.68,
        points: earFront,
        fill: PAL.furMid,
        fill2: PAL.furDark,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'feather',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: -1.4,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'ear_inner',
        z: 0.72,
        points: sampleClosedSpline([[107, 40], [110, 32], [114, 40], [110, 43]], 3),
        fill: PAL.skinCheek,
        fill2: PAL.petalPink2,
        opacity: 0.85,
        stroke: null,
        strokeWidth: 0,
        material: 'skin',
        inflate: 0.20,
        maxRadius: 4,
        textureAngle: -1.4,
        inkRole: 'detail'
      });

      /* 黒い鼻頭・生き生きとした目・首輪 */
      b.addPolygon({
        id: 'nose',
        z: 0.78,
        points: ellipsePolygon(72.5, 51.0, 3.6, 2.8, -0.2, 18),
        fill: PAL.hair2,
        fill2: PAL.inkDeep,
        stroke: PAL.inkDeep,
        strokeWidth: 1.0,
        material: 'hair',
        inflate: 0.44,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'eye',
        z: 0.82,
        points: circlePolygon(90.5, 48.0, 3.0, 18),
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
        id: 'eye_glint',
        z: 0.85,
        points: circlePolygon(89.5, 47.0, 1.05, 16),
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

      /* 赤い首輪のアクセント＋しっぽの巻き線・毛並み線 */
      var collarRib = ribbonFromSpine([
        [89, 66, 2.4],
        [102, 69, 2.6],
        [114, 64, 2.4]
      ], { samplesPerSeg: 3, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'collar',
        z: 0.88,
        points: collarRib.points,
        fill: PAL.vermilion,
        fill2: PAL.vermilion2,
        stroke: PAL.ink,
        strokeWidth: 1.3,
        material: 'cloth',
        inflate: 0.38,
        maxRadius: 5,
        textureAngle: 0.1,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'tail_curl',
        z: 0.92,
        points: sampleOpenSpline([[126, 76], [127, 62], [119, 58]], 3),
        taper: [0.75, 0.3],
        stroke: PAL.furDark,
        strokeWidth: 1.2,
        opacity: 0.72,
        material: 'feather',
        carve: -0.3,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'mouth_smile',
        z: 0.94,
        points: sampleOpenSpline([[74, 56], [80, 58], [86, 56]], 3),
        taper: [0.55, 0.45],
        stroke: PAL.ink,
        strokeWidth: 1.05,
        opacity: 0.85,
        material: 'hair',
        carve: -0.3,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 4. 王（象形・甲骨文原典：刃を下に向けた大まさかり）
   * 公式解説: 刃を下に向けた大きなまさかり（斧）の形
   * Stage 1 BBox=[45.8..154.2, 24.4..175.6](108.5x151.2) 重心(96.6, 114.3)
   * ========================================================================== */
  P.registerChar('王', {
    meta: {
      grade: 1,
      group: 'living',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '刃を下に向けた大きなまさかり（斧）の形'
    },
    build: function () {
      var b = createBuilder('ou_');

      /* 刃先の下の柔らかな影（glow） */
      b.addPolygon({
        id: 'axe_shadow',
        z: 0.04,
        points: ellipsePolygon(100, 174, 48, 6.5, 0, 26),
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

      /* 中央の縦木柄軸（上横木〜大まさかり刃元を貫く） */
      var shaftRib = ribbonFromSpine([
        [100, 28, 7.0],
        [100, 68, 7.6],
        [100, 114, 8.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'shaft',
        z: 0.18,
        points: shaftRib.points,
        spine: shaftRib.spine,
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'wood',
        inflate: 0.58,
        maxRadius: 10,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 上部：横木柄頭・権威の冠横棒（x=50..150, y=26..44） */
      var topBar = ribbonFromSpine([
        [54, 35, 6.8],
        [100, 34, 8.0],
        [146, 35, 6.8]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'top_handle',
        z: 0.28,
        points: topBar.points,
        spine: topBar.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'wood',
        inflate: 0.60,
        maxRadius: 10,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 横木両端の黄金飾り金具 */
      b.addPolygon({
        id: 'cap_left',
        z: 0.34,
        points: roundedRectPolygon(49, 28, 12, 14, 3.5, 20),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'gold',
        inflate: 0.46,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'cap_right',
        z: 0.36,
        points: roundedRectPolygon(139, 28, 12, 14, 3.5, 20),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'gold',
        inflate: 0.46,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 中段のくびれ締め具・青銅ソケット（幅約 50） */
      var socketPts = sampleClosedSpline([
        [75, 78],
        [100, 74],
        [125, 78],
        [123, 98],
        [100, 102],
        [77, 98]
      ], 4);
      b.addPolygon({
        id: 'bronze_socket',
        z: 0.44,
        points: socketPts,
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'gold',
        inflate: 0.56,
        maxRadius: 10,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 下段：大きく三日月弧状に広がる重厚な青銅の大まさかり刃（x=46..154, y=102..175） */
      var axeBladePts = sampleClosedSpline([
        [80, 100],
        [100, 98],
        [120, 100],
        [136, 122],
        [152, 146],
        [146, 162],
        [124, 172],
        [100, 175],
        [76, 172],
        [54, 162],
        [48, 146],
        [64, 122]
      ], 5);
      b.addPolygon({
        id: 'axe_blade',
        z: 0.54,
        points: axeBladePts,
        spine: [
          [100, 106, 18],
          [100, 134, 28],
          [100, 158, 22]
        ],
        fill: PAL.jade2,
        fill2: PAL.mountainDark,
        stroke: PAL.ink,
        strokeWidth: 2.5,
        material: 'gold',
        inflate: 0.68,
        maxRadius: 20,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 斧刃の研ぎ澄まされた三日月エッジ（銀・金光沢の刃先帯） */
      var bladeEdgePts = sampleClosedSpline([
        [52, 150],
        [74, 160],
        [100, 163],
        [126, 160],
        [148, 150],
        [144, 161],
        [123, 171],
        [100, 174],
        [77, 171],
        [56, 161]
      ], 4);
      b.addPolygon({
        id: 'blade_bevel',
        z: 0.64,
        points: bladeEdgePts,
        fill: PAL.silver,
        fill2: PAL.stoneMid,
        opacity: 0.92,
        stroke: PAL.ink,
        strokeWidth: 1.4,
        material: 'gold',
        inflate: 0.40,
        maxRadius: 9,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 青銅斧の古代文様レリーフ（中央の黄金円紋＋左右の対称渦線） */
      b.addPolygon({
        id: 'axe_medallion',
        z: 0.72,
        points: circlePolygon(100, 132, 12.5, 26),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'gold',
        inflate: 0.52,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'axe_medallion_core',
        z: 0.78,
        points: circlePolygon(100, 132, 5.5, 18),
        fill: PAL.goldHi,
        fill2: PAL.gold,
        stroke: null,
        strokeWidth: 0,
        material: 'gold',
        inflate: 0.34,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 彫り紋・刃先ハイライト・柄の木目 */
      b.addPolyline({
        id: 'relief_left',
        z: 0.84,
        points: sampleOpenSpline([[84, 124], [73, 132], [79, 144]], 3),
        taper: [0.7, 0.5],
        stroke: PAL.goldHi,
        strokeWidth: 1.4,
        opacity: 0.86,
        material: 'gold',
        carve: 0.35,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'relief_right',
        z: 0.86,
        points: sampleOpenSpline([[116, 124], [127, 132], [121, 144]], 3),
        taper: [0.7, 0.5],
        stroke: PAL.goldHi,
        strokeWidth: 1.4,
        opacity: 0.86,
        material: 'gold',
        carve: 0.35,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'edge_glint',
        z: 0.90,
        points: sampleOpenSpline([[66, 165], [100, 171], [134, 165]], 4),
        taper: [0.4, 0.4],
        stroke: PAL.white,
        strokeWidth: 1.5,
        opacity: 0.86,
        material: 'gold',
        carve: 0.38,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'socket_line',
        z: 0.93,
        points: [[79, 88], [121, 88]],
        taper: [0.8, 0.8],
        stroke: PAL.inkSoft,
        strokeWidth: 1.25,
        opacity: 0.78,
        material: 'gold',
        carve: -0.35,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 5. 貝（象形・甲骨文原典：海のタカラガイ）
   * 公式解説: 海のタカラガイ（子安貝）の形。古代のお金
   * Stage 1 BBox=[48.8..151.2, 18.8..181.2](102.4x162.4) 重心(98.3, 106.6)
   * ========================================================================== */
  P.registerChar('貝', {
    meta: {
      grade: 1,
      group: 'living',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '海のタカラガイ（子安貝）の形。古代のお金'
    },
    build: function () {
      var b = createBuilder('kai_');

      /* 柔らかな影（glow） */
      b.addPolygon({
        id: 'shell_shadow',
        z: 0.04,
        points: ellipsePolygon(100, 172, 42, 7.5, 0, 24),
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

      /* 下端左右からハの字に覗く触角・軟体の足 */
      var feelerL = ribbonFromSpine([
        [86, 154, 4.4],
        [77, 168, 3.2],
        [69, 178, 1.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.6 });
      b.addPolygon({
        id: 'feeler_l',
        z: 0.16,
        points: feelerL.points,
        spine: feelerL.spine,
        fill: PAL.shellDark,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'beak',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: 2.1,
        inkRole: 'main'
      });

      var feelerR = ribbonFromSpine([
        [114, 154, 4.4],
        [123, 168, 3.2],
        [131, 178, 1.8]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'pointed', tipEndLen: 2.6 });
      b.addPolygon({
        id: 'feeler_r',
        z: 0.18,
        points: feelerR.points,
        spine: feelerR.spine,
        fill: PAL.shellDark,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 1.9,
        material: 'beak',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: 1.0,
        inkRole: 'main'
      });

      /* タカラガイの外殻本体（丸みある縦長楕円：x=50..150, y=20..164） */
      var shellBase = sampleClosedSpline([
        [100, 20],
        [130, 32],
        [148, 66],
        [150, 104],
        [140, 140],
        [118, 162],
        [100, 166],
        [82, 162],
        [60, 140],
        [50, 104],
        [52, 66],
        [70, 32]
      ], 5);
      b.addPolygon({
        id: 'shell_outer',
        z: 0.28,
        points: shellBase,
        spine: [[100, 34, 24], [100, 94, 38], [100, 152, 22]],
        fill: PAL.shellLight,
        fill2: PAL.shellDark,
        stroke: PAL.ink,
        strokeWidth: 2.4,
        material: 'beak',
        inflate: 0.78,
        maxRadius: 24,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 左半身のふっくら貝殻リップ */
      var lobeL = sampleClosedSpline([
        [94, 29],
        [72, 42],
        [57, 74],
        [57, 112],
        [68, 144],
        [92, 158],
        [95, 134],
        [94, 94],
        [95, 54]
      ], 4);
      b.addPolygon({
        id: 'lobe_left',
        z: 0.38,
        points: lobeL,
        fill: PAL.shellLight,
        fill2: PAL.shellMid,
        stroke: PAL.inkSoft,
        strokeWidth: 1.2,
        material: 'beak',
        inflate: 0.56,
        maxRadius: 14,
        textureAngle: 1.57,
        inkRole: 'detail'
      });

      /* 右半身のふっくら貝殻リップ */
      var lobeR = sampleClosedSpline([
        [106, 29],
        [105, 54],
        [106, 94],
        [105, 134],
        [108, 158],
        [132, 144],
        [143, 112],
        [143, 74],
        [128, 42]
      ], 4);
      b.addPolygon({
        id: 'lobe_right',
        z: 0.40,
        points: lobeR,
        fill: PAL.shellLight,
        fill2: PAL.shellMid,
        stroke: PAL.inkSoft,
        strokeWidth: 1.2,
        material: 'beak',
        inflate: 0.56,
        maxRadius: 14,
        textureAngle: 1.57,
        inkRole: 'detail'
      });

      /* 貝殻の艶やかな光沢ハイライト（左右） */
      b.addPolygon({
        id: 'gloss_left',
        z: 0.48,
        points: ellipsePolygon(72, 84, 9.5, 34, -0.14, 22),
        fill: PAL.white,
        fill2: PAL.paper,
        opacity: 0.66,
        stroke: null,
        strokeWidth: 0,
        material: 'feather',
        inflate: 0.22,
        maxRadius: 8,
        textureAngle: 1.45,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'gloss_right',
        z: 0.50,
        points: ellipsePolygon(128, 86, 8.0, 30, 0.14, 22),
        fill: PAL.paper,
        fill2: PAL.shellLight,
        opacity: 0.48,
        stroke: null,
        strokeWidth: 0,
        material: 'feather',
        inflate: 0.20,
        maxRadius: 7,
        textureAngle: 1.68,
        inkRole: 'detail'
      });

      /* 中央の縦割れ目（殻口：深い暗影） */
      var slitPts = sampleClosedSpline([
        [100, 32],
        [105, 52],
        [104, 94],
        [106, 136],
        [100, 156],
        [94, 136],
        [96, 94],
        [95, 52]
      ], 4);
      b.addPolygon({
        id: 'center_slit',
        z: 0.60,
        points: slitPts,
        fill: PAL.earthDark,
        fill2: PAL.inkDeep,
        stroke: PAL.ink,
        strokeWidth: 1.8,
        material: 'wood',
        inflate: 0.24,
        maxRadius: 6,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 縦溝沿いに並ぶタカラガイ特有の歯状刻み目（左右各 6 本） */
      var toothYs = [46, 64, 82, 100, 118, 136];
      for (var ti = 0; ti < toothYs.length; ti++) {
        var ty = toothYs[ti];
        b.addPolyline({
          id: 'tooth_l_' + ti,
          z: 0.72 + ti * 0.015,
          points: [[82, ty], [95, ty]],
          taper: [0.45, 0.95],
          stroke: PAL.shellDark,
          strokeWidth: 1.45,
          opacity: 0.88,
          material: 'beak',
          carve: -0.40,
          inkRole: 'detail'
        });
        b.addPolyline({
          id: 'tooth_r_' + ti,
          z: 0.73 + ti * 0.015,
          points: [[118, ty], [105, ty]],
          taper: [0.45, 0.95],
          stroke: PAL.shellDark,
          strokeWidth: 1.45,
          opacity: 0.88,
          material: 'beak',
          carve: -0.40,
          inkRole: 'detail'
        });
      }

      /* 古代貨幣の紐通し穴（上端の小さな丸） */
      b.addPolygon({
        id: 'top_cord_hole',
        z: 0.92,
        points: circlePolygon(100, 27, 3.0, 16),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.1,
        material: 'gold',
        inflate: 0.30,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 6. 口（象形・甲骨文原典：大きく開いた口とくちびる）
   * 公式解説: 大きく開いた口とくちびるの形
   * Stage 1 BBox=[54.0..146.0, 24.4..175.6](92.1x151.2) 重心(98.8, 106.5)
   * ========================================================================== */
  P.registerChar('口', {
    meta: {
      grade: 1,
      group: 'living',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '大きく開いた口とくちびるの形'
    },
    build: function () {
      var b = createBuilder('kuchi_');

      /* 柔らかな下影（glow） */
      b.addPolygon({
        id: 'chin_shadow',
        z: 0.04,
        points: ellipsePolygon(100, 173, 38, 6.0, 0, 22),
        fill: PAL.earthShadow,
        fill2: PAL.woodDark,
        opacity: 0.18,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.12,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 柔らかな口元の肌輪郭（頬・顎が温かく口を包み、甲骨文の深いU字輪郭と調和） */
      var mouthFramePts = sampleClosedSpline([
        [56, 46],
        [72, 34],
        [100, 38],
        [128, 34],
        [144, 46],
        [146, 94],
        [140, 138],
        [124, 166],
        [100, 174],
        [76, 166],
        [60, 138],
        [54, 94]
      ], 5);
      b.addPolygon({
        id: 'mouth_frame',
        z: 0.14,
        points: mouthFramePts,
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.inkSoft,
        strokeWidth: 1.6,
        material: 'skin',
        inflate: 0.56,
        maxRadius: 20,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* ふっくらした唇の外周（柔らかなキューピッドボウと笑顔の口角） */
      var outerLipPts = sampleClosedSpline([
        [58, 56],
        [78, 42],
        [100, 48],
        [122, 42],
        [142, 56],
        [142, 96],
        [136, 138],
        [122, 162],
        [100, 171],
        [78, 162],
        [64, 138],
        [58, 96]
      ], 5);
      b.addPolygon({
        id: 'lips_outer',
        z: 0.22,
        points: outerLipPts,
        spine: [[100, 56, 30], [100, 112, 34], [100, 160, 24]],
        fill: PAL.petalPink,
        fill2: PAL.petalPink2,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'skin',
        inflate: 0.64,
        maxRadius: 18,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 上唇のふっくらボリューム（キューピッドボウ） */
      var upperLipPts = sampleClosedSpline([
        [60, 58],
        [80, 44],
        [100, 52],
        [120, 44],
        [140, 58],
        [130, 74],
        [100, 78],
        [70, 74]
      ], 4);
      b.addPolygon({
        id: 'upper_lip',
        z: 0.30,
        points: upperLipPts,
        fill: PAL.petalRed,
        fill2: PAL.petalPink2,
        stroke: PAL.inkSoft,
        strokeWidth: 1.3,
        material: 'skin',
        inflate: 0.50,
        maxRadius: 12,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 大きく開いた暗い口腔内腔 */
      var cavityPts = sampleClosedSpline([
        [68, 74],
        [100, 70],
        [132, 74],
        [132, 114],
        [124, 144],
        [100, 152],
        [76, 144],
        [68, 114]
      ], 5);
      b.addPolygon({
        id: 'mouth_cavity',
        z: 0.38,
        points: cavityPts,
        fill: PAL.vermilion2,
        fill2: PAL.hair2,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'cloth',
        inflate: 0.32,
        maxRadius: 12,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 上の歯並び（自然な白い丸み） */
      var upperTeeth = sampleClosedSpline([
        [74, 75],
        [100, 73],
        [126, 75],
        [123, 91],
        [100, 94],
        [77, 91]
      ], 4);
      b.addPolygon({
        id: 'upper_teeth',
        z: 0.48,
        points: upperTeeth,
        fill: PAL.paper,
        fill2: PAL.birdBelly2,
        stroke: PAL.inkSoft,
        strokeWidth: 1.3,
        material: 'feather',
        inflate: 0.34,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 口腔奥の柔らかな舌 */
      var tonguePts = sampleClosedSpline([
        [75, 128],
        [88, 116],
        [100, 120],
        [112, 116],
        [125, 128],
        [120, 144],
        [100, 150],
        [80, 144]
      ], 4);
      b.addPolygon({
        id: 'tongue',
        z: 0.56,
        points: tonguePts,
        fill: PAL.petalPink,
        fill2: PAL.vermilion,
        stroke: PAL.inkSoft,
        strokeWidth: 1.2,
        material: 'skin',
        inflate: 0.46,
        maxRadius: 10,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 下唇のふっくらボリューム */
      var lowerLipPts = sampleClosedSpline([
        [66, 138],
        [84, 151],
        [100, 153],
        [116, 151],
        [134, 138],
        [124, 162],
        [100, 171],
        [76, 162]
      ], 4);
      b.addPolygon({
        id: 'lower_lip',
        z: 0.66,
        points: lowerLipPts,
        fill: PAL.petalPink,
        fill2: PAL.petalRed2,
        stroke: PAL.ink,
        strokeWidth: 1.7,
        material: 'skin',
        inflate: 0.58,
        maxRadius: 11,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 下唇の艶ハイライト＋歯の区切り＋えくぼ・口角線 */
      b.addPolygon({
        id: 'lower_lip_hi',
        z: 0.76,
        points: ellipsePolygon(100, 160, 17, 4.2, 0, 18),
        fill: PAL.petalHi,
        fill2: PAL.paper,
        opacity: 0.76,
        stroke: null,
        strokeWidth: 0,
        material: 'skin',
        inflate: 0.18,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'tongue_groove',
        z: 0.82,
        points: [[100, 122], [100, 142]],
        taper: [0.65, 0.25],
        stroke: PAL.petalRed2,
        strokeWidth: 1.15,
        opacity: 0.68,
        material: 'skin',
        carve: -0.30,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'teeth_sep_c',
        z: 0.85,
        points: [[100, 76], [100, 91]],
        taper: [0.5, 0.5],
        stroke: PAL.stoneMid,
        strokeWidth: 0.9,
        opacity: 0.55,
        material: 'feather',
        carve: -0.20,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'corner_left',
        z: 0.90,
        points: sampleOpenSpline([[56, 52], [60, 68], [64, 84]], 3),
        taper: [0.45, 0.75],
        stroke: PAL.inkSoft,
        strokeWidth: 1.35,
        opacity: 0.78,
        material: 'skin',
        carve: -0.30,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'corner_right',
        z: 0.92,
        points: sampleOpenSpline([[144, 52], [140, 68], [136, 84]], 3),
        taper: [0.45, 0.75],
        stroke: PAL.inkSoft,
        strokeWidth: 1.35,
        opacity: 0.78,
        material: 'skin',
        carve: -0.30,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 7. 子（象形・甲骨文原典：両手を広げた赤ちゃん）
   * 公式解説: 両手を広げた赤ちゃんの形
   * Stage 1 BBox=[65.0..135.0, 24.4..175.6](69.9x151.2) 重心(97.2, 84.2)
   * ========================================================================== */
  P.registerChar('子', {
    meta: {
      grade: 1,
      group: 'living',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '両手を広げた赤ちゃんの形'
    },
    build: function () {
      var b = createBuilder('ko_');

      /* 柔らかな下影（glow） */
      b.addPolygon({
        id: 'baby_shadow',
        z: 0.04,
        points: ellipsePolygon(100, 174, 22, 4.8, 0, 20),
        fill: PAL.earthShadow,
        fill2: PAL.woodDark,
        opacity: 0.20,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.12,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 元気に左右へ広げた小さな両腕と手（x=65..135, y=68..100） */
      var leftArm = ribbonFromSpine([
        [89, 86, 6.0],
        [78, 82, 5.2],
        [69, 76, 4.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'arm_l',
        z: 0.18,
        points: leftArm.points,
        spine: leftArm.spine,
        fill: PAL.clothWarm,
        fill2: PAL.clothWarm2,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'cloth',
        inflate: 0.54,
        maxRadius: 8,
        textureAngle: 0.4,
        inkRole: 'main'
      });

      var rightArm = ribbonFromSpine([
        [111, 86, 6.0],
        [122, 82, 5.2],
        [131, 76, 4.2]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'arm_r',
        z: 0.20,
        points: rightArm.points,
        spine: rightArm.spine,
        fill: PAL.clothWarm,
        fill2: PAL.clothWarm2,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'cloth',
        inflate: 0.54,
        maxRadius: 8,
        textureAngle: -0.4,
        inkRole: 'main'
      });

      /* 丸い小さな両手 */
      b.addPolygon({
        id: 'hand_l',
        z: 0.26,
        points: circlePolygon(67.5, 74.5, 4.6, 18),
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'skin',
        inflate: 0.48,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'main'
      });
      b.addPolygon({
        id: 'hand_r',
        z: 0.28,
        points: circlePolygon(132.5, 74.5, 4.6, 18),
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'skin',
        inflate: 0.48,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 下段：おくるみに包まれて細くすぼまった下半身（y=74..174） */
      var swaddlePts = sampleClosedSpline([
        [85, 76],
        [100, 74],
        [115, 76],
        [117, 108],
        [113, 146],
        [106, 173],
        [94, 173],
        [87, 146],
        [83, 108]
      ], 5);
      b.addPolygon({
        id: 'swaddle_body',
        z: 0.36,
        points: swaddlePts,
        spine: [[100, 82, 13], [100, 122, 13], [100, 162, 8]],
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

      /* おくるみの斜め掛け布レイヤー */
      var wrapLayer = sampleClosedSpline([
        [86, 86],
        [114, 102],
        [113, 140],
        [105, 168],
        [94, 168],
        [86, 134]
      ], 4);
      b.addPolygon({
        id: 'swaddle_wrap',
        z: 0.44,
        points: wrapLayer,
        fill: PAL.clothLight,
        fill2: PAL.cloth,
        opacity: 0.88,
        stroke: PAL.inkSoft,
        strokeWidth: 1.4,
        material: 'cloth',
        inflate: 0.46,
        maxRadius: 11,
        textureAngle: 1.35,
        inkRole: 'detail'
      });

      /* おくるみを結ぶ温かい帯リボン */
      var ribbonBand = ribbonFromSpine([
        [84, 104, 3.0],
        [100, 108, 3.2],
        [116, 104, 3.0]
      ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'swaddle_band',
        z: 0.52,
        points: ribbonBand.points,
        fill: PAL.clothWarm,
        fill2: PAL.clothWarm2,
        stroke: PAL.ink,
        strokeWidth: 1.4,
        material: 'cloth',
        inflate: 0.38,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 上部：ふっくら丸い大きな赤ちゃんの頭（y=25..73） */
      b.addPolygon({
        id: 'baby_head',
        z: 0.64,
        points: ellipsePolygon(100, 50, 23.5, 22.5, 0, 32),
        spine: [[100, 36, 15], [100, 62, 16]],
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'skin',
        inflate: 0.74,
        maxRadius: 18,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 頭頂のちょこんとした産毛・前髪 */
      var tuft = sampleClosedSpline([
        [88, 32],
        [98, 25],
        [112, 31],
        [107, 38],
        [99, 34],
        [91, 38]
      ], 4);
      b.addPolygon({
        id: 'baby_hair',
        z: 0.72,
        points: tuft,
        fill: PAL.hair,
        fill2: PAL.hair2,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'hair',
        inflate: 0.42,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* ふっくらほっぺた・ニコニコの目・小さな笑顔 */
      b.addPolygon({
        id: 'cheek_l',
        z: 0.78,
        points: ellipsePolygon(86.5, 55.5, 4.6, 3.2, 0, 16),
        fill: PAL.petalPink,
        fill2: PAL.skinCheek,
        opacity: 0.56,
        stroke: null,
        strokeWidth: 0,
        material: 'skin',
        inflate: 0.16,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'cheek_r',
        z: 0.79,
        points: ellipsePolygon(113.5, 55.5, 4.6, 3.2, 0, 16),
        fill: PAL.petalPink,
        fill2: PAL.skinCheek,
        opacity: 0.56,
        stroke: null,
        strokeWidth: 0,
        material: 'skin',
        inflate: 0.16,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'eye_l',
        z: 0.85,
        points: [[87, 49], [91.5, 46.5], [95.5, 49]],
        taper: [0.75, 0.75],
        stroke: PAL.ink,
        strokeWidth: 1.55,
        opacity: 0.94,
        material: 'hair',
        carve: -0.35,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'eye_r',
        z: 0.86,
        points: [[104.5, 49], [108.5, 46.5], [113, 49]],
        taper: [0.75, 0.75],
        stroke: PAL.ink,
        strokeWidth: 1.55,
        opacity: 0.94,
        material: 'hair',
        carve: -0.35,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'mouth',
        z: 0.90,
        points: [[95, 58], [100, 61.5], [105, 58]],
        taper: [0.6, 0.6],
        stroke: PAL.vermilion,
        strokeWidth: 1.35,
        opacity: 0.88,
        material: 'skin',
        carve: -0.28,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'swaddle_fold',
        z: 0.93,
        points: sampleOpenSpline([[89, 122], [101, 134], [111, 126]], 3),
        taper: [0.6, 0.3],
        stroke: PAL.cloth2,
        strokeWidth: 1.15,
        opacity: 0.66,
        material: 'cloth',
        carve: -0.30,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 8. 耳（象形・甲骨文原典：横から見た人の耳）
   * 公式解説: 耳たぶと耳の穴の輪郭をえがいた耳の形
   * Stage 1 BBox=[65.7..134.3, 24.4..175.6](68.6x151.2) 重心(102.2, 101.1)
   * ========================================================================== */
  P.registerChar('耳', {
    meta: {
      grade: 1,
      group: 'living',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '耳たぶと耳の穴の輪郭をえがいた耳の形'
    },
    build: function () {
      var b = createBuilder('mimi_');

      /* 柔らかな下影（glow） */
      b.addPolygon({
        id: 'ear_shadow',
        z: 0.04,
        points: ellipsePolygon(100, 174, 24, 5.0, 0, 20),
        fill: PAL.earthShadow,
        fill2: PAL.woodDark,
        opacity: 0.18,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.12,
        maxRadius: 8,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 耳介の外形（甲骨文「耳」の向きに合わせ、外耳輪のC字が左側へ張り出し、右側に耳の穴・耳珠が向く構成） */
      var earOuterPts = sampleClosedSpline([
        [128, 46],
        [114, 28],
        [92, 25],
        [72, 40],
        [66, 70],
        [72, 106],
        [80, 140],
        [90, 168],
        [108, 175],
        [126, 164],
        [128, 140],
        [122, 118],
        [130, 96],
        [132, 72]
      ], 5);
      b.addPolygon({
        id: 'ear_outer',
        z: 0.20,
        points: earOuterPts,
        spine: [[98, 38, 18], [96, 96, 24], [106, 156, 17]],
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 2.4,
        material: 'skin',
        inflate: 0.70,
        maxRadius: 18,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 内側の耳甲介の窪み（奥行きのある陰影） */
      var conchaPts = sampleClosedSpline([
        [118, 54],
        [100, 42],
        [82, 54],
        [80, 86],
        [88, 118],
        [104, 134],
        [118, 124],
        [116, 98],
        [122, 76]
      ], 4);
      b.addPolygon({
        id: 'ear_concha',
        z: 0.34,
        points: conchaPts,
        fill: PAL.skinCheek,
        fill2: PAL.earthMid,
        opacity: 0.72,
        stroke: PAL.inkSoft,
        strokeWidth: 1.3,
        material: 'skin',
        inflate: 0.26,
        maxRadius: 10,
        textureAngle: 1.57,
        inkRole: 'detail'
      });

      /* 対耳輪（antihelix）の立体的な隆起 */
      var antiHelix = ribbonFromSpine([
        [114, 62, 4.4],
        [96, 58, 5.2],
        [88, 82, 5.2],
        [94, 112, 4.6],
        [108, 128, 4.0]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'anti_helix',
        z: 0.46,
        points: antiHelix.points,
        spine: antiHelix.spine,
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.inkSoft,
        strokeWidth: 1.4,
        material: 'skin',
        inflate: 0.56,
        maxRadius: 9,
        textureAngle: 1.5,
        inkRole: 'detail'
      });

      /* 耳の穴（外耳道の深い影） */
      b.addPolygon({
        id: 'ear_canal',
        z: 0.56,
        points: ellipsePolygon(113, 102, 8.5, 13.0, 0.18, 22),
        fill: PAL.earthDark,
        fill2: PAL.inkDeep,
        opacity: 0.78,
        stroke: PAL.ink,
        strokeWidth: 1.3,
        material: 'wood',
        inflate: 0.20,
        maxRadius: 6,
        textureAngle: 1.5,
        inkRole: 'main'
      });

      /* 耳珠（tragus：穴の右前で守る小さな突起） */
      var tragusPts = sampleClosedSpline([
        [132, 86],
        [118, 92],
        [115, 106],
        [122, 118],
        [131, 112]
      ], 4);
      b.addPolygon({
        id: 'tragus',
        z: 0.66,
        points: tragusPts,
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 1.7,
        material: 'skin',
        inflate: 0.48,
        maxRadius: 6,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 耳たぶの温かな血色＋外耳輪の光ハイライト */
      b.addPolygon({
        id: 'lobe_blush',
        z: 0.74,
        points: ellipsePolygon(107, 156, 13, 12, 0.15, 20),
        fill: PAL.skinCheek,
        fill2: PAL.skin,
        opacity: 0.44,
        stroke: null,
        strokeWidth: 0,
        material: 'skin',
        inflate: 0.22,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'helix_hi',
        z: 0.78,
        points: ribbonFromSpine([
          [106, 31, 2.8],
          [84, 37, 3.0],
          [72, 62, 2.6]
        ], { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' }).points,
        fill: PAL.skinHi,
        fill2: PAL.skin,
        opacity: 0.72,
        stroke: null,
        strokeWidth: 0,
        material: 'skin',
        inflate: 0.20,
        maxRadius: 5,
        textureAngle: -0.6,
        inkRole: 'detail'
      });

      /* 外耳輪の内巻き輪郭・対耳輪の彫り線 */
      b.addPolyline({
        id: 'helix_rim',
        z: 0.86,
        points: sampleOpenSpline([[124, 54], [112, 38], [92, 35], [77, 50], [75, 84], [84, 120]], 4),
        taper: [0.55, 0.35],
        stroke: PAL.ink,
        strokeWidth: 1.65,
        opacity: 0.88,
        material: 'skin',
        carve: -0.38,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'inner_fold',
        z: 0.92,
        points: sampleOpenSpline([[114, 78], [102, 72], [96, 92], [104, 118]], 4),
        taper: [0.5, 0.4],
        stroke: PAL.inkSoft,
        strokeWidth: 1.35,
        opacity: 0.82,
        material: 'skin',
        carve: -0.35,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 9. 手（象形・金文原典：5本の指を広げた手）
   * 公式解説: 5本の指を広げた手の形
   * Stage 1 BBox=[63.0..137.0, 24.4..175.6](74.0x151.2) 重心(98.0, 92.9)
   * ========================================================================== */
  P.registerChar('手', {
    meta: {
      grade: 1,
      group: 'living',
      kind: 'pictograph',
      stage1Label: '金文',
      officialMemo: '5本の指を広げた手の形'
    },
    build: function () {
      var b = createBuilder('te_');

      /* 柔らかな下影（glow） */
      b.addPolygon({
        id: 'wrist_shadow',
        z: 0.04,
        points: ellipsePolygon(100, 174, 22, 4.8, 0, 20),
        fill: PAL.earthShadow,
        fill2: PAL.woodDark,
        opacity: 0.18,
        stroke: null,
        strokeWidth: 0,
        material: 'wood',
        inflate: 0.12,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'glow'
      });

      /* 5 本の指（扇状に自然に開いた親指・人差し指・中指・薬指・小指） */
      var fingers = [
        { id: 'thumb', spine: [[84, 102, 5.4], [74, 92, 4.8], [67, 81, 4.2]] },
        { id: 'index', spine: [[88, 78, 4.6], [82, 56, 4.2], [78, 37, 3.6]] },
        { id: 'middle', spine: [[99, 74, 4.8], [99, 50, 4.4], [99, 29, 3.8]] },
        { id: 'ring', spine: [[110, 78, 4.6], [116, 56, 4.2], [120, 38, 3.6]] },
        { id: 'pinky', spine: [[118, 88, 4.2], [126, 74, 3.8], [133, 62, 3.2]] }
      ];
      for (var fi = 0; fi < fingers.length; fi++) {
        var f = fingers[fi];
        var fRib = ribbonFromSpine(f.spine, { samplesPerSeg: 4, capStart: 'round', capEnd: 'round' });
        b.addPolygon({
          id: 'finger_' + f.id,
          z: 0.22 + fi * 0.03,
          points: fRib.points,
          spine: fRib.spine,
          fill: PAL.skin,
          fill2: PAL.skin2,
          stroke: PAL.ink,
          strokeWidth: 2.0,
          material: 'skin',
          inflate: 0.56,
          maxRadius: 8,
          textureAngle: 1.57,
          inkRole: 'main'
        });

        /* 指先の柔らかな爪ハイライト */
        var tip = f.spine[f.spine.length - 1];
        b.addPolygon({
          id: 'nail_' + f.id,
          z: 0.38 + fi * 0.006,
          points: ellipsePolygon(tip[0], tip[1], tip[2] * 0.58, tip[2] * 0.65, 0, 16),
          fill: PAL.skinHi,
          fill2: PAL.paper,
          opacity: 0.78,
          stroke: null,
          strokeWidth: 0,
          material: 'feather',
          inflate: 0.16,
          maxRadius: 4,
          textureAngle: 0,
          inkRole: 'detail'
        });
      }

      /* 手のひら〜すっきりと伸びる手首（y=68..154） */
      var palmPts = sampleClosedSpline([
        [82, 76],
        [100, 70],
        [118, 78],
        [124, 96],
        [118, 118],
        [112, 136],
        [112, 156],
        [88, 156],
        [88, 136],
        [80, 116],
        [76, 98]
      ], 5);
      b.addPolygon({
        id: 'palm_wrist',
        z: 0.42,
        points: palmPts,
        spine: [[100, 82, 18], [100, 110, 17], [100, 144, 11]],
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'skin',
        inflate: 0.66,
        maxRadius: 16,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 手のひらの親指球・小指球の柔らかな温色陰影 */
      b.addPolygon({
        id: 'thenar_pad',
        z: 0.50,
        points: ellipsePolygon(89, 112, 9.5, 13.0, -0.25, 20),
        fill: PAL.skinCheek,
        fill2: PAL.skin,
        opacity: 0.44,
        stroke: null,
        strokeWidth: 0,
        material: 'skin',
        inflate: 0.24,
        maxRadius: 7,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'hypothenar_pad',
        z: 0.52,
        points: ellipsePolygon(113, 108, 7.5, 12.0, 0.2, 20),
        fill: PAL.skin2,
        fill2: PAL.skin,
        opacity: 0.40,
        stroke: null,
        strokeWidth: 0,
        material: 'skin',
        inflate: 0.22,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 下端の古代袖口（縦長プロポーションを整え色彩を添える） */
      var cuffPts = sampleClosedSpline([
        [86, 150],
        [100, 148],
        [114, 150],
        [116, 174],
        [100, 175],
        [84, 174]
      ], 4);
      b.addPolygon({
        id: 'sleeve_cuff',
        z: 0.60,
        points: cuffPts,
        fill: PAL.cloth,
        fill2: PAL.cloth2,
        stroke: PAL.ink,
        strokeWidth: 2.1,
        material: 'cloth',
        inflate: 0.52,
        maxRadius: 10,
        textureAngle: 1.57,
        inkRole: 'main'
      });
      var cuffTrim = ribbonFromSpine([[86, 153, 2.4], [100, 151.5, 2.6], [114, 153, 2.4]], {
        samplesPerSeg: 3, capStart: 'round', capEnd: 'round'
      });
      b.addPolygon({
        id: 'cuff_trim',
        z: 0.66,
        points: cuffTrim.points,
        fill: PAL.clothTrim,
        fill2: PAL.clothTrim2,
        stroke: PAL.ink,
        strokeWidth: 1.3,
        material: 'cloth',
        inflate: 0.34,
        maxRadius: 5,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 手相のしわ（感情線・頭脳線・生命線） */
      b.addPolyline({
        id: 'palm_line_heart',
        z: 0.78,
        points: sampleOpenSpline([[85, 88], [101, 86], [117, 92]], 4),
        taper: [0.45, 0.75],
        stroke: PAL.inkSoft,
        strokeWidth: 1.15,
        opacity: 0.72,
        material: 'skin',
        carve: -0.32,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'palm_line_life',
        z: 0.82,
        points: sampleOpenSpline([[84, 96], [96, 106], [97, 126]], 4),
        taper: [0.75, 0.35],
        stroke: PAL.inkSoft,
        strokeWidth: 1.15,
        opacity: 0.72,
        material: 'skin',
        carve: -0.32,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'wrist_crease',
        z: 0.86,
        points: [[90, 138], [100, 140], [110, 138]],
        taper: [0.4, 0.4],
        stroke: PAL.inkSoft,
        strokeWidth: 1.0,
        opacity: 0.62,
        material: 'skin',
        carve: -0.25,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 10. 女（象形・甲骨文原典：ひざまずいて両手を重ねた人）
   * 公式解説: ひざまずいて両手を重ねた、しなやかな人の形
   * Stage 1 BBox=[69.5..130.5, 24.4..175.6](60.9x151.2) 重心(98.9, 94.8)
   * ========================================================================== */
  P.registerChar('女', {
    meta: {
      grade: 1,
      group: 'living',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: 'ひざまずいて両手を重ねた、しなやかな人の形'
    },
    build: function () {
      var b = createBuilder('onna_');

      /* ひざまずき・胸前で両手を重ねるしなやかな身体（共通ローカルリグ活用） */
      kneelingBodyRig(b, {
        idPrefix: 'body_',
        cx: 102,
        shoulderY: 59,
        footY: 174,
        scale: 1.03,
        robeFill: PAL.clothWarm,
        robeFill2: PAL.clothWarm2,
        sleeveFill: PAL.petalHi,
        sleeveFill2: PAL.clothWarm,
        crossHands: true,
        zBase: 0.06,
        zSpan: 0.54
      });

      /* 首 */
      var neck = ribbonFromSpine([[102, 51, 3.8], [102, 60, 4.0]], {
        samplesPerSeg: 3, capStart: 'round', capEnd: 'round'
      });
      b.addPolygon({
        id: 'neck',
        z: 0.62,
        points: neck.points,
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 1.6,
        material: 'skin',
        inflate: 0.42,
        maxRadius: 6,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 優雅な結い髪と金の簪（かんざし） */
      b.addPolygon({
        id: 'hair_bun',
        z: 0.66,
        points: ellipsePolygon(115, 34, 7.2, 6.4, -0.3, 20),
        fill: PAL.hair,
        fill2: PAL.hair2,
        stroke: PAL.ink,
        strokeWidth: 1.8,
        material: 'hair',
        inflate: 0.52,
        maxRadius: 7,
        textureAngle: -0.4,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'hairpin',
        z: 0.69,
        points: [[108, 26], [124, 38]],
        taper: [0.95, 0.5],
        stroke: PAL.gold,
        strokeWidth: 1.9,
        opacity: 0.96,
        material: 'gold',
        carve: 0.42,
        inkRole: 'detail'
      });

      /* 左向きの穏やかな横顔 */
      var headCx = 99;
      var headCy = 41;
      var headR = 13.0;
      var facePts = sampleClosedSpline([
        [headCx - 1, headCy - headR],
        [headCx + 9, headCy - 9],
        [headCx + 12, headCy + 1],
        [headCx + 6, headCy + 11],
        [headCx - 4, headCy + 12],
        [headCx - 11, headCy + 6],
        [headCx - 12.5, headCy + 1],
        [headCx - 10, headCy - 4],
        [headCx - 8, headCy - 9]
      ], 4);
      b.addPolygon({
        id: 'head_face',
        z: 0.74,
        points: facePts,
        spine: [[headCx, headCy - 6, 7], [headCx, headCy + 5, 7]],
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'skin',
        inflate: 0.66,
        maxRadius: 11,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* しっとりまとめた黒髪 */
      var hairCapPts = sampleClosedSpline([
        [headCx - 9, headCy - 5],
        [headCx - 3, headCy - 14.5],
        [headCx + 8, headCy - 13],
        [headCx + 14, headCy - 3],
        [headCx + 12, headCy + 8],
        [headCx + 4, headCy + 7],
        [headCx + 2, headCy - 2],
        [headCx - 3, headCy - 5]
      ], 4);
      b.addPolygon({
        id: 'hair_cap',
        z: 0.80,
        points: hairCapPts,
        fill: PAL.hair,
        fill2: PAL.hair2,
        stroke: PAL.ink,
        strokeWidth: 1.8,
        material: 'hair',
        inflate: 0.52,
        maxRadius: 9,
        textureAngle: -0.6,
        inkRole: 'detail'
      });

      /* 頬の紅・伏し目の優美な表情・小さな口元 */
      b.addPolygon({
        id: 'cheek',
        z: 0.85,
        points: ellipsePolygon(headCx - 4.5, headCy + 3.0, 3.2, 2.2, 0, 16),
        fill: PAL.petalPink,
        fill2: PAL.skinCheek,
        opacity: 0.52,
        stroke: null,
        strokeWidth: 0,
        material: 'skin',
        inflate: 0.14,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'eye',
        z: 0.90,
        points: [[headCx - 7.5, headCy - 0.5], [headCx - 4.5, headCy + 0.6], [headCx - 2.0, headCy - 0.3]],
        taper: [0.65, 0.75],
        stroke: PAL.ink,
        strokeWidth: 1.2,
        opacity: 0.92,
        material: 'hair',
        carve: -0.35,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'mouth',
        z: 0.93,
        points: [[headCx - 9.2, headCy + 6.2], [headCx - 6.0, headCy + 6.6]],
        taper: [0.6, 0.5],
        stroke: PAL.vermilion,
        strokeWidth: 1.0,
        opacity: 0.84,
        material: 'skin',
        carve: -0.25,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 11. 小（象形・甲骨文原典：三つの小さなつぶ・しずく）
   * 公式解説: 三つの小さなつぶ（砂つぶ・しずく）の形
   * Stage 1 BBox=[39.6..160.4, 24.4..175.6](120.9x151.2) 重心(95.4, 108.3)
   * ========================================================================== */
  P.registerChar('小', {
    meta: {
      grade: 1,
      group: 'living',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '三つの小さなつぶ（砂つぶ・しずく）の形'
    },
    build: function () {
      var b = createBuilder('shou_');

      /* 三角形配置の 3 つの縦長しずく粒（間の余白を保ち、各粒を多層デッサン） */
      var drops = [
        { id: 'top', cx: 97, cy: 62, rx: 11.5, ry: 36.5, rot: 2, zBase: 0.14 },
        { id: 'left', cx: 51, cy: 136, rx: 10.8, ry: 38.0, rot: 6, zBase: 0.42 },
        { id: 'right', cx: 149, cy: 132, rx: 10.8, ry: 36.5, rot: -6, zBase: 0.70 }
      ];

      for (var i = 0; i < drops.length; i++) {
        var d = drops[i];
        /* 各粒の柔らかな影（glow） */
        b.addPolygon({
          id: 'shadow_' + d.id,
          z: round2(d.zBase - 0.08),
          points: ellipsePolygon(d.cx + 1.5, d.cy + d.ry * 0.92, d.rx * 1.05, 4.0, 0, 18),
          fill: PAL.waterDeep,
          fill2: PAL.earthShadow,
          opacity: 0.18,
          stroke: null,
          strokeWidth: 0,
          material: 'gold',
          inflate: 0.12,
          maxRadius: 6,
          textureAngle: 0,
          inkRole: 'glow'
        });

        /* しずく本体（みずみずしい縦長涙滴） */
        b.addPolygon({
          id: 'drop_' + d.id,
          z: round2(d.zBase),
          points: teardropPolygon({
            cx: d.cx,
            cy: d.cy,
            rx: d.rx,
            ry: d.ry,
            rotDeg: d.rot,
            points: 26
          }),
          spine: [
            [d.cx, d.cy - d.ry * 0.65, d.rx * 0.35],
            [d.cx, d.cy + d.ry * 0.20, d.rx * 0.85],
            [d.cx, d.cy + d.ry * 0.72, d.rx * 0.65]
          ],
          fill: PAL.waterLight,
          fill2: PAL.waterDeep,
          stroke: PAL.ink,
          strokeWidth: 2.2,
          material: 'gold',
          inflate: 0.76,
          maxRadius: 12,
          textureAngle: 1.57,
          inkRole: 'main'
        });

        /* 内側の透過光グラデーション層 */
        b.addPolygon({
          id: 'inner_' + d.id,
          z: round2(d.zBase + 0.07),
          points: teardropPolygon({
            cx: d.cx - 0.5,
            cy: d.cy + 4.5,
            rx: d.rx * 0.68,
            ry: d.ry * 0.70,
            rotDeg: d.rot,
            points: 20
          }),
          fill: PAL.waterMid,
          fill2: PAL.waterLight,
          opacity: 0.74,
          stroke: null,
          strokeWidth: 0,
          material: 'feather',
          inflate: 0.44,
          maxRadius: 8,
          textureAngle: 1.57,
          inkRole: 'detail'
        });

        /* 上側の艶ハイライト粒 */
        b.addPolygon({
          id: 'glint_' + d.id,
          z: round2(d.zBase + 0.14),
          points: ellipsePolygon(d.cx - d.rx * 0.32, d.cy + d.ry * 0.08, d.rx * 0.24, d.ry * 0.28, d.rot * Math.PI / 180, 16),
          fill: PAL.white,
          fill2: PAL.waterFoam,
          opacity: 0.88,
          stroke: null,
          strokeWidth: 0,
          material: 'feather',
          inflate: 0.22,
          maxRadius: 4,
          textureAngle: 1.57,
          inkRole: 'detail'
        });

        /* 下縁の明るい屈折反射アーク */
        b.addPolyline({
          id: 'rim_' + d.id,
          z: round2(d.zBase + 0.20),
          points: sampleOpenSpline([
            [d.cx - d.rx * 0.45, d.cy + d.ry * 0.64],
            [d.cx + d.rx * 0.05, d.cy + d.ry * 0.78],
            [d.cx + d.rx * 0.52, d.cy + d.ry * 0.56]
          ], 3),
          taper: [0.35, 0.35],
          stroke: PAL.waterFoam,
          strokeWidth: 1.35,
          opacity: 0.84,
          material: 'gold',
          carve: 0.35,
          inkRole: 'detail'
        });
      }

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 12. 人（象形・甲骨文原典：横向きに立つ人の形）
   * 公式解説: 横向きに立つ人の形
   * Stage 1 BBox=[81.2..118.8, 24.4..175.6](37.7x151.2) 重心(103.6, 95.0)
   * 必須条件: inkBBox.w <= 75 && inkBBox.h >= 110 のスリム縦長
   * ========================================================================== */
  P.registerChar('人', {
    meta: {
      grade: 1,
      group: 'living',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '横向きに立つ人の形'
    },
    build: function () {
      var b = createBuilder('hito_');

      /* 既存の側面人物リグを甲骨文「人」のスリム縦長プロポーションへ精密調整 */
      rigs.humanSideRig(b, {
        cx: 103.5,
        topY: 25.0,
        footY: 175.0,
        scale: 0.96,
        slim: 0.64,
        backBulgeX: 117.5,
        handX: 79.5,
        handY: 94.0,
        footX: 98.5,
        resting: false,
        zBase: 0.06,
        zSpan: 0.88
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 13. 大（象形・甲骨文原典：両手両足を大きく広げて立つ人）
   * 公式解説: 両手両足を大きく広げて立つ人の形
   * Stage 1 BBox=[64.8..135.2, 24.4..175.6](70.5x151.2) 重心(96.6, 104.5)
   * ========================================================================== */
  P.registerChar('大', {
    meta: {
      grade: 1,
      group: 'living',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '両手両足を大きく広げて立つ人の形'
    },
    build: function () {
      var b = createBuilder('dai_');

      standingFrontPersonRig(b, {
        idPrefix: 'p_',
        cx: 100,
        topY: 25,
        footY: 175,
        armSpan: 35.5,
        legSpan: 24.0,
        robeFill: PAL.cloth,
        robeFill2: PAL.cloth2,
        sleeveFill: PAL.clothLight,
        sleeveFill2: PAL.cloth,
        zBase: 0.06,
        zSpan: 0.88
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 14. 男（会意・甲骨文原典：左上の田んぼ＋右側〜下側のすき）
   * 公式解説: 田んぼ（田）と土を耕すすき（力）を合わせた字
   * Stage 1 BBox=[60.8..139.2, 24.4..175.6](78.5x151.2) 重心(105.6, 80.0)
   * 必須条件: inkBBox.h > inkBBox.w（甲骨文配置）
   * ========================================================================== */
  P.registerChar('男', {
    meta: {
      grade: 1,
      group: 'living',
      kind: 'ideograph',
      stage1Label: '甲骨文',
      officialMemo: '田んぼ（田）と土を耕すすき（力）を合わせた字'
    },
    build: function () {
      var b = createBuilder('otoko_');

      /* 左上 [61..114, 26..86]：十字あぜ道の 4 区画の田んぼ */
      b.addPolygon({
        id: 'field_frame',
        z: 0.14,
        points: roundedRectPolygon(61, 26, 53, 59, 6.5, 28),
        fill: PAL.earthMid,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        material: 'wood',
        inflate: 0.50,
        maxRadius: 12,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 4 区画の水田・緑の稲区画 */
      var plots = [
        { id: 'tl', x: 66.5, y: 31.5, w: 18.5, h: 21.5, fill: PAL.leafFresh, fill2: PAL.leafMid },
        { id: 'tr', x: 90.0, y: 31.5, w: 18.5, h: 21.5, fill: PAL.leafMid, fill2: PAL.leafDeep },
        { id: 'bl', x: 66.5, y: 58.0, w: 18.5, h: 21.5, fill: PAL.leafMid, fill2: PAL.leafDeep },
        { id: 'br', x: 90.0, y: 58.0, w: 18.5, h: 21.5, fill: PAL.leafFresh, fill2: PAL.leafMid }
      ];
      for (var pi = 0; pi < plots.length; pi++) {
        var pl = plots[pi];
        b.addPolygon({
          id: 'plot_' + pl.id,
          z: 0.22 + pi * 0.02,
          points: roundedRectPolygon(pl.x, pl.y, pl.w, pl.h, 2.8, 20),
          fill: pl.fill,
          fill2: pl.fill2,
          stroke: PAL.inkSoft,
          strokeWidth: 1.2,
          material: 'foliage',
          inflate: 0.34,
          maxRadius: 7,
          textureAngle: 0,
          inkRole: 'detail'
        });

        /* 各区画の水面の光沢＋稲の芽ライン */
        b.addPolyline({
          id: 'rice_' + pl.id,
          z: 0.32 + pi * 0.015,
          points: [
            [pl.x + 4.5, pl.y + pl.h * 0.72],
            [pl.x + pl.w * 0.5, pl.y + pl.h * 0.36],
            [pl.x + pl.w - 4.5, pl.y + pl.h * 0.72]
          ],
          taper: [0.5, 0.5],
          stroke: PAL.leafVein,
          strokeWidth: 0.95,
          opacity: 0.72,
          material: 'foliage',
          carve: -0.25,
          inkRole: 'detail'
        });
      }

      /* 十字あぜ道の明るい土ハイライト線 */
      b.addPolyline({
        id: 'ridge_v',
        z: 0.40,
        points: [[87.5, 29], [87.5, 82]],
        taper: [0.75, 0.75],
        stroke: PAL.earthLight,
        strokeWidth: 1.4,
        opacity: 0.76,
        material: 'wood',
        carve: 0.30,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'ridge_h',
        z: 0.42,
        points: [[64, 55.5], [111, 55.5]],
        taper: [0.75, 0.75],
        stroke: PAL.earthLight,
        strokeWidth: 1.4,
        opacity: 0.76,
        material: 'wood',
        carve: 0.30,
        inkRole: 'detail'
      });

      /* 右側〜下側 [96..138, 36..174]：寄り添う農具「すき（力）」 */
      plowRig(b, {
        idPrefix: 'plow_',
        ox: 53.0,
        oy: 18.0,
        sx: 0.62,
        sy: 0.90,
        zBase: 0.46,
        zSpan: 0.50
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 15. 入（象形・甲骨文原典：三角の屋根と内側へ開いた入り口）
   * 公式解説: 三角の屋根・入り口の中へ入りこむ形
   * Stage 1 BBox=[28.8..171.2, 55.3..144.7](142.4x89.5) 重心(102.3, 103.1)
   * 必須条件: inkBBox.w > inkBBox.h の横長三角骨格
   * ========================================================================== */
  P.registerChar('入', {
    meta: {
      grade: 1,
      group: 'living',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '三角の屋根・入り口の中へ入りこむ形'
    },
    build: function () {
      var b = createBuilder('iru_');

      /* 幕舎の足元影（glow） */
      b.addPolygon({
        id: 'tent_shadow',
        z: 0.04,
        points: ellipsePolygon(100, 144, 72, 6.5, 0, 26),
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

      /* 奥へ吸い込まれる暗い入り口空間（三角テント内部） */
      var entranceDark = sampleClosedSpline([
        [100, 74],
        [124, 114],
        [138, 142],
        [100, 144],
        [62, 142],
        [76, 114]
      ], 4);
      b.addPolygon({
        id: 'entrance_dark',
        z: 0.16,
        points: entranceDark,
        fill: PAL.clothDark,
        fill2: PAL.hair2,
        stroke: PAL.ink,
        strokeWidth: 2.0,
        material: 'cloth',
        inflate: 0.30,
        maxRadius: 14,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 入り口の内側へ開いた暖簾・幕のひだ（左右） */
      var flapL = sampleClosedSpline([
        [98, 74],
        [78, 110],
        [64, 142],
        [44, 142],
        [72, 98]
      ], 4);
      b.addPolygon({
        id: 'flap_left',
        z: 0.28,
        points: flapL,
        fill: PAL.clothTrim,
        fill2: PAL.earthLight,
        stroke: PAL.ink,
        strokeWidth: 1.8,
        material: 'cloth',
        inflate: 0.44,
        maxRadius: 10,
        textureAngle: 2.2,
        inkRole: 'detail'
      });

      var flapR = sampleClosedSpline([
        [102, 74],
        [128, 98],
        [156, 142],
        [136, 142],
        [122, 110]
      ], 4);
      b.addPolygon({
        id: 'flap_right',
        z: 0.30,
        points: flapR,
        fill: PAL.clothTrim,
        fill2: PAL.earthLight,
        stroke: PAL.ink,
        strokeWidth: 1.8,
        material: 'cloth',
        inflate: 0.44,
        maxRadius: 10,
        textureAngle: 0.95,
        inkRole: 'detail'
      });

      /* 左右に大きく開いた茅葺き・布張りの三角屋根（外装レイヤー） */
      var roofLeft = ribbonFromSpine([
        [103, 59, 6.2],
        [80, 86, 8.6],
        [56, 114, 9.6],
        [35, 139, 7.6]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'roof_left',
        z: 0.46,
        points: roofLeft.points,
        spine: roofLeft.spine,
        fill: PAL.earthLight,
        fill2: PAL.woodMid,
        stroke: PAL.ink,
        strokeWidth: 2.4,
        material: 'wood',
        inflate: 0.62,
        maxRadius: 14,
        textureAngle: 2.28,
        inkRole: 'main'
      });

      var roofRight = ribbonFromSpine([
        [97, 59, 6.2],
        [120, 86, 8.6],
        [144, 114, 9.6],
        [165, 139, 7.6]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'roof_right',
        z: 0.50,
        points: roofRight.points,
        spine: roofRight.spine,
        fill: PAL.woodLight,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 2.4,
        material: 'wood',
        inflate: 0.62,
        maxRadius: 14,
        textureAngle: 0.86,
        inkRole: 'main'
      });

      /* 頂点の交差棟木（合掌木の先端が頂点で交わる） */
      var beamL = ribbonFromSpine([[92, 66, 2.8], [104, 56, 2.4]], {
        samplesPerSeg: 3, capStart: 'round', capEnd: 'round'
      });
      b.addPolygon({
        id: 'pole_tip_l',
        z: 0.60,
        points: beamL.points,
        fill: PAL.woodDark,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'wood',
        inflate: 0.42,
        maxRadius: 5,
        textureAngle: -0.7,
        inkRole: 'detail'
      });
      var beamR = ribbonFromSpine([[108, 66, 2.8], [96, 56, 2.4]], {
        samplesPerSeg: 3, capStart: 'round', capEnd: 'round'
      });
      b.addPolygon({
        id: 'pole_tip_r',
        z: 0.62,
        points: beamR.points,
        fill: PAL.woodMid,
        fill2: PAL.woodDark,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'wood',
        inflate: 0.42,
        maxRadius: 5,
        textureAngle: -2.4,
        inkRole: 'detail'
      });

      /* 頂点の結束縄バンド */
      b.addPolygon({
        id: 'apex_knot',
        z: 0.68,
        points: ellipsePolygon(100, 62, 6.5, 4.5, 0, 18),
        fill: PAL.gold,
        fill2: PAL.gold2,
        stroke: PAL.ink,
        strokeWidth: 1.5,
        material: 'gold',
        inflate: 0.46,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 入り口の奥へ誘う踏み石（ほのかな道しるべ） */
      b.addPolygon({
        id: 'entry_stone',
        z: 0.74,
        points: ellipsePolygon(100, 138, 16, 4.2, 0, 20),
        fill: PAL.earthLight,
        fill2: PAL.earthMid,
        opacity: 0.84,
        stroke: PAL.inkSoft,
        strokeWidth: 1.1,
        material: 'wood',
        inflate: 0.24,
        maxRadius: 6,
        textureAngle: 0,
        inkRole: 'detail'
      });

      /* 茅葺き屋根の筋・布のひだポリライン */
      b.addPolyline({
        id: 'thatch_l1',
        z: 0.82,
        points: sampleOpenSpline([[92, 74], [69, 102], [44, 132]], 4),
        taper: [0.65, 0.35],
        stroke: PAL.woodHi,
        strokeWidth: 1.35,
        opacity: 0.76,
        material: 'wood',
        carve: 0.30,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'thatch_r1',
        z: 0.84,
        points: sampleOpenSpline([[108, 74], [131, 102], [156, 132]], 4),
        taper: [0.65, 0.35],
        stroke: PAL.woodDark,
        strokeWidth: 1.35,
        opacity: 0.72,
        material: 'wood',
        carve: -0.32,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'entrance_arch',
        z: 0.90,
        points: sampleOpenSpline([[74, 136], [88, 102], [100, 82], [112, 102], [126, 136]], 4),
        taper: [0.4, 0.4],
        stroke: PAL.clothLight,
        strokeWidth: 1.1,
        opacity: 0.46,
        material: 'cloth',
        carve: 0.25,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 16. 見（会意・甲骨文原典：大きな「目」をひざまずく人の上にのせた形）
   * 公式解説: 大きな『目』を、ひざまずく『人』の上にのせた形
   * Stage 1 BBox=[63.0..137.0, 24.4..175.6](74.0x151.2) 重心(98.9, 87.6)
   * ========================================================================== */
  P.registerChar('見', {
    meta: {
      grade: 1,
      group: 'living',
      kind: 'ideograph',
      stage1Label: '甲骨文',
      officialMemo: '大きな『目』を、ひざまずく『人』の上にのせた形'
    },
    build: function () {
      var b = createBuilder('miru_');

      /* 下半身：ひざまずいて前方を見つめる身体（y=82..174） */
      kneelingBodyRig(b, {
        idPrefix: 'body_',
        cx: 103,
        shoulderY: 83,
        footY: 174,
        scale: 0.90,
        robeFill: PAL.cloth,
        robeFill2: PAL.cloth2,
        sleeveFill: PAL.clothLight,
        sleeveFill2: PAL.cloth,
        crossHands: false,
        zBase: 0.06,
        zSpan: 0.44
      });

      /* 大きな目と身体をつなぐ首元 */
      var neck = ribbonFromSpine([[100, 72, 4.4], [101, 86, 4.8]], {
        samplesPerSeg: 3, capStart: 'round', capEnd: 'round'
      });
      b.addPolygon({
        id: 'neck',
        z: 0.52,
        points: neck.points,
        fill: PAL.skin,
        fill2: PAL.skin2,
        stroke: PAL.ink,
        strokeWidth: 1.7,
        material: 'skin',
        inflate: 0.44,
        maxRadius: 6,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 上部 [63..137, 25..78]：わずかに右上がりの大きく見開いた目 */
      eyeRig(b, {
        idPrefix: 'top_eye_',
        cx: 100,
        cy: 51,
        rx: 35.5,
        ry: 19.5,
        rotDeg: -7,
        gazeX: -3.5,
        gazeY: 0,
        zBase: 0.56,
        zSpan: 0.40
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 17. 虫（象形・甲骨文原典：三角の頭のマムシがとぐろを巻く形）
   * 公式解説: 三角の頭のマムシ（へび）がとぐろを巻く形
   * Stage 1 BBox=[61.4..138.6, 24.4..175.6](77.3x151.2) 重心(96.8, 101.9)
   * ========================================================================== */
  P.registerChar('虫', {
    meta: {
      grade: 1,
      group: 'living',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '三角の頭のマムシ（へび）がとぐろを巻く形'
    },
    build: function () {
      var b = createBuilder('mushi_');

      /* 柔らかな下影（glow） */
      b.addPolygon({
        id: 'snake_shadow',
        z: 0.04,
        points: ellipsePolygon(100, 173, 30, 5.5, 0, 22),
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

      /* 大きく S 字にうねり、下端でくるりと巻くマムシの胴体と尾先 */
      var bodySpine = [
        [100, 54, 6.2],
        [80, 68, 9.6],
        [72, 88, 11.4],
        [88, 106, 12.2],
        [118, 114, 11.8],
        [128, 132, 9.8],
        [114, 152, 7.6],
        [92, 166, 5.4],
        [82, 158, 3.0]
      ];
      var bodyRib = ribbonFromSpine(bodySpine, {
        samplesPerSeg: 5,
        capStart: 'round',
        capEnd: 'pointed',
        tipEndLen: 4.5
      });
      b.addPolygon({
        id: 'snake_body',
        z: 0.22,
        points: bodyRib.points,
        spine: bodyRib.spine,
        fill: PAL.leafMid,
        fill2: PAL.leafDeep2,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'foliage',
        inflate: 0.68,
        maxRadius: 14,
        textureAngle: 1.4,
        inkRole: 'main'
      });

      /* 腹側の淡い黄土色ライン（立体的な胴のねじれ感） */
      var bellyRib = ribbonFromSpine([
        [96, 60, 2.8],
        [78, 86, 4.2],
        [92, 108, 4.6],
        [120, 124, 3.8],
        [110, 150, 2.8]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'snake_belly',
        z: 0.34,
        points: bellyRib.points,
        fill: PAL.goldHi,
        fill2: PAL.earthLight,
        opacity: 0.72,
        stroke: null,
        strokeWidth: 0,
        material: 'beak',
        inflate: 0.30,
        maxRadius: 7,
        textureAngle: 1.4,
        inkRole: 'detail'
      });

      /* マムシ特有の銭形・菱形鱗斑紋（胴体に沿って 5 つ） */
      var spots = [
        { cx: 74, cy: 78, rx: 5.2, ry: 4.0, rot: -0.6 },
        { cx: 79, cy: 97, rx: 5.8, ry: 4.4, rot: 0.5 },
        { cx: 103, cy: 109, rx: 6.0, ry: 4.4, rot: 0.2 },
        { cx: 124, cy: 125, rx: 5.4, ry: 4.0, rot: 1.1 },
        { cx: 112, cy: 149, rx: 4.4, ry: 3.2, rot: -0.7 }
      ];
      for (var si = 0; si < spots.length; si++) {
        var sp = spots[si];
        b.addPolygon({
          id: 'spot_' + si,
          z: 0.42 + si * 0.02,
          points: ellipsePolygon(sp.cx, sp.cy, sp.rx, sp.ry, sp.rot, 18),
          fill: PAL.earthDark,
          fill2: PAL.woodDark,
          opacity: 0.76,
          stroke: PAL.goldHi,
          strokeWidth: 0.85,
          material: 'wood',
          inflate: 0.28,
          maxRadius: 5,
          textureAngle: sp.rot,
          inkRole: 'detail'
        });
      }

      /* 特徴的な三角形のヘビの頭（上部 [82..120, 26..58]） */
      var headPts = sampleClosedSpline([
        [100, 26],
        [113, 36],
        [120, 48],
        [111, 57],
        [100, 58],
        [89, 57],
        [80, 48],
        [87, 36]
      ], 4);
      b.addPolygon({
        id: 'snake_head',
        z: 0.62,
        points: headPts,
        spine: [[100, 32, 7], [100, 48, 13]],
        fill: PAL.leafDeep,
        fill2: PAL.mountainDark,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'foliage',
        inflate: 0.66,
        maxRadius: 13,
        textureAngle: 1.57,
        inkRole: 'main'
      });

      /* 頭頂部の明るい菱形鱗紋 */
      b.addPolygon({
        id: 'head_crest',
        z: 0.70,
        points: sampleClosedSpline([[100, 33], [106, 42], [100, 51], [94, 42]], 3),
        fill: PAL.leafFresh,
        fill2: PAL.leafMid,
        opacity: 0.80,
        stroke: null,
        strokeWidth: 0,
        material: 'foliage',
        inflate: 0.26,
        maxRadius: 5,
        textureAngle: 1.57,
        inkRole: 'detail'
      });

      /* 左右の鋭い黄金の目と縦長瞳孔 */
      b.addPolygon({
        id: 'eye_l',
        z: 0.76,
        points: ellipsePolygon(91, 40, 3.6, 2.8, -0.35, 16),
        fill: PAL.gold,
        fill2: PAL.goldHi,
        stroke: PAL.inkDeep,
        strokeWidth: 1.0,
        material: 'gold',
        inflate: 0.36,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'eye_r',
        z: 0.77,
        points: ellipsePolygon(109, 40, 3.6, 2.8, 0.35, 16),
        fill: PAL.gold,
        fill2: PAL.goldHi,
        stroke: PAL.inkDeep,
        strokeWidth: 1.0,
        material: 'gold',
        inflate: 0.36,
        maxRadius: 4,
        textureAngle: 0,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'pupil_l',
        z: 0.82,
        points: [[91, 38.2], [91, 41.8]],
        taper: [0.6, 0.6],
        stroke: PAL.inkDeep,
        strokeWidth: 1.1,
        opacity: 0.96,
        material: 'hair',
        carve: -0.35,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'pupil_r',
        z: 0.83,
        points: [[109, 38.2], [109, 41.8]],
        taper: [0.6, 0.6],
        stroke: PAL.inkDeep,
        strokeWidth: 1.1,
        opacity: 0.96,
        material: 'hair',
        carve: -0.35,
        inkRole: 'detail'
      });

      /* 先端から小さく覗く赤い二股の舌 */
      b.addPolyline({
        id: 'tongue_l',
        z: 0.88,
        points: [[100, 27], [100, 24.5], [97, 22.8]],
        taper: [0.85, 0.35],
        stroke: PAL.vermilion,
        strokeWidth: 1.15,
        opacity: 0.92,
        material: 'flame',
        carve: 0.25,
        inkRole: 'detail'
      });
      b.addPolyline({
        id: 'tongue_r',
        z: 0.89,
        points: [[100, 24.5], [103, 22.8]],
        taper: [0.75, 0.35],
        stroke: PAL.vermilion,
        strokeWidth: 1.15,
        opacity: 0.92,
        material: 'flame',
        carve: 0.25,
        inkRole: 'detail'
      });

      /* 胴体の鱗光沢ハイライト線 */
      b.addPolyline({
        id: 'scale_glint',
        z: 0.93,
        points: sampleOpenSpline([[74, 72], [70, 92], [86, 104], [116, 112], [126, 134]], 4),
        taper: [0.45, 0.35],
        stroke: PAL.leafFresh,
        strokeWidth: 1.25,
        opacity: 0.65,
        material: 'foliage',
        carve: 0.28,
        inkRole: 'detail'
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 18. 目（象形・甲骨文原典：横長に開いた美しい目）
   * 公式解説: まぶたと黒目・瞳をえがいた目の形
   * Stage 1 BBox=[20.6..179.4, 56.8..143.2](158.8x86.4) 重心(91.0, 92.7)
   * 必須条件: inkBBox.w > inkBBox.h の横長骨格
   * ========================================================================== */
  P.registerChar('目', {
    meta: {
      grade: 1,
      group: 'living',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: 'まぶたと黒目・瞳をえがいた目の形'
    },
    build: function () {
      var b = createBuilder('me_');

      eyeRig(b, {
        idPrefix: 'm_',
        cx: 100,
        cy: 100,
        rx: 76,
        ry: 35,
        rotDeg: 0,
        gazeX: 0,
        gazeY: 0,
        zBase: 0.08,
        zSpan: 0.86
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 19. 立（会意・甲骨文原典：地面の上に両足で立つ人の形）
   * 公式解説: 地面の上に両足で立つ人の形
   * Stage 1 BBox=[51.8..148.2, 24.4..175.6](96.4x151.2) 重心(96.6, 110.5)
   * ========================================================================== */
  P.registerChar('立', {
    meta: {
      grade: 1,
      group: 'living',
      kind: 'ideograph',
      stage1Label: '甲骨文',
      officialMemo: '地面の上に両足で立つ人の形'
    },
    build: function () {
      var b = createBuilder('tatsu_');

      /* 下端：両足がしっかり踏みしめる水平の大地（x=52..148, y=160..175） */
      var groundBand = ribbonFromSpine([
        [56, 168, 5.2],
        [80, 166.5, 5.8],
        [100, 166.0, 6.0],
        [120, 166.5, 5.8],
        [144, 168, 5.2]
      ], { samplesPerSeg: 5, capStart: 'round', capEnd: 'round' });
      b.addPolygon({
        id: 'ground_bar',
        z: 0.14,
        points: groundBand.points,
        spine: groundBand.spine,
        fill: PAL.earthMid,
        fill2: PAL.earthDark,
        stroke: PAL.ink,
        strokeWidth: 2.3,
        material: 'wood',
        inflate: 0.56,
        maxRadius: 10,
        textureAngle: 0,
        inkRole: 'main'
      });

      /* 大地の上面の明るい草土ハイライト＋小さな若草 */
      b.addPolyline({
        id: 'ground_hi',
        z: 0.20,
        points: sampleOpenSpline([[60, 164], [100, 162.5], [140, 164]], 4),
        taper: [0.45, 0.45],
        stroke: PAL.earthLight,
        strokeWidth: 1.5,
        opacity: 0.80,
        material: 'wood',
        carve: 0.30,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'grass_l',
        z: 0.24,
        points: leafPolygon({ x: 64, y: 164, len: 10, width: 4.5, angleDeg: -122, bend: -0.6 }),
        fill: PAL.leafFresh,
        fill2: PAL.leafMid,
        stroke: PAL.inkSoft,
        strokeWidth: 1.0,
        material: 'foliage',
        inflate: 0.30,
        maxRadius: 5,
        textureAngle: -2.1,
        inkRole: 'detail'
      });
      b.addPolygon({
        id: 'grass_r',
        z: 0.26,
        points: leafPolygon({ x: 136, y: 164, len: 10, width: 4.5, angleDeg: -58, bend: 0.6 }),
        fill: PAL.leafFresh,
        fill2: PAL.leafMid,
        stroke: PAL.inkSoft,
        strokeWidth: 1.0,
        material: 'foliage',
        inflate: 0.30,
        maxRadius: 5,
        textureAngle: -1.0,
        inkRole: 'detail'
      });

      /* 大地の上に堂々と両足を開いて立つ正面人物（両脚と地面の間の逆三角形空間を鮮明に） */
      standingFrontPersonRig(b, {
        idPrefix: 'p_',
        cx: 100,
        topY: 25,
        footY: 165,
        armSpan: 35.0,
        legSpan: 26.0,
        robeFill: PAL.cloth,
        robeFill2: PAL.cloth2,
        sleeveFill: PAL.clothLight,
        sleeveFill2: PAL.cloth,
        zBase: 0.30,
        zSpan: 0.66
      });

      return b.shapes;
    }
  });

  /* ==========================================================================
   * 20. 力（象形・甲骨文原典：田んぼを耕すすき「耒」）
   * 公式解説: 田んぼを耕すすき（農具）の形
   * Stage 1 BBox=[62.5..137.5, 24.4..175.6](75.0x151.2) 重心(109.6, 108.3)
   * ========================================================================== */
  P.registerChar('力', {
    meta: {
      grade: 1,
      group: 'living',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '田んぼを耕すすき（農具）の形'
    },
    build: function () {
      var b = createBuilder('chikara_');

      plowRig(b, {
        idPrefix: 'p_',
        ox: 0,
        oy: 0,
        sx: 1.0,
        sy: 1.0,
        zBase: 0.08,
        zSpan: 0.86
      });

      return b.shapes;
    }
  });
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
