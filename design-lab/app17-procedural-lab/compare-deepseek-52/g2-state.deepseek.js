/* ============================================================================
 * 漢字の成り立ち（app17）小 2 プロシージャル造形：ようす・こと（g2-state.js）
 * ----------------------------------------------------------------------------
 * 担当（ようす・こと 26 字）:
 *   歌・外・楽・汽・強・元・古・午・公・黄・黒・今・才・弱・書・新・親・数・直・点・
 *   頭・同・内・半・万・理
 * - すべて公式解説と Stage 1 古文字の実測 BBox・空間配置から一から造形
 * - 形声赤青 2 部品分離の 10 字（歌・汽・強・書・新・親・数・点・頭・理）は phonoParts 登録
 * - 単色古文字の 16 字（外・楽・元・古・午・公・黄・黒・今・才・弱・直・同・内・半・万）は
 *   単一シーン build 登録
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
    bronzeLight: '#93a9a1',
    bronzeMid: '#56716b',
    bronzeDark: '#334641',
    bronzeHi: '#cfe0da',
    jade: '#7dc2a3',
    jade2: '#428569',
    jadeHi: '#e3f7ee',
    jadeDeep: '#2d6550',
    boneLight: '#f6edd9',
    boneMid: '#d9c6a3',
    boneDark: '#a08a66',
    shellLight: '#8fae6a',
    shellMid: '#5f7f44',
    shellDark: '#3c5329',
    shellHi: '#d3e5ae',
    steamLight: '#f4fbff',
    steamMid: '#d3e8f4',
    steamDark: '#9cc3d8',
    steelLight: '#b9c4ca',
    steelMid: '#7a868e',
    steelDark: '#4c565d',
    lacquerLight: '#c96a4a',
    lacquerMid: '#9b3d26',
    lacquerDark: '#632214',
    soot: '#2f2b27',
    inkDark: '#221e1a'
  };

  /* --------------------------------------------------------------------------
   * 共通の小補助
   * -------------------------------------------------------------------------- */

  /* 指定ボックスへ既存リグを収めてビルダーへ追加する
   * 共通リグは emitRig 内部で独自の接頭辞を使うため、呼び出しごとの idPrefix を
   * rigOpts.idPrefix として渡し、同一シーン内で同じリグを複数回使っても id が重複しないようにする */
  function addFittedRig(b, rigFn, idPrefix, box, rigOpts, fitOpts) {
    var ro = Object.assign({}, rigOpts || {});
    if (ro.idPrefix === undefined) ro.idPrefix = idPrefix || '';
    var shapes = R.buildWithBox(rigFn, idPrefix, box, ro, Object.assign({
      keepAspect: false,
      maxStretch: 1.6
    }, fitOpts || {}));
    b.addShapes(shapes);
  }

  /* ビルダー内の相互ピックアップを目標 BBox へ正規化して返す */
  function finalize(b, box, opts) {
    return R.fitShapesToBox(b.shapes, box, Object.assign({
      keepAspect: false,
      maxStretch: 2.2
    }, opts || {}));
  }

  /* ポリゴン追加の短縮ヘルパー */
  function poly(b, id, z, points, fill, fill2, material, o) {
    o = o || {};
    b.addPolygon({
      id: id,
      z: z,
      points: points,
      spine: o.spine || null,
      fill: fill,
      fill2: fill2 || fill,
      opacity: o.opacity !== undefined ? o.opacity : 1,
      stroke: o.stroke === undefined ? PAL.ink : o.stroke,
      strokeWidth: o.strokeWidth !== undefined ? o.strokeWidth : 2.0,
      material: material,
      inflate: o.inflate !== undefined ? o.inflate : 0.5,
      maxRadius: o.maxRadius !== undefined ? o.maxRadius : 12,
      textureAngle: o.textureAngle !== undefined ? o.textureAngle : 0,
      inkRole: o.inkRole || 'main'
    });
  }

  /* 骨格リボンをポリゴン化して追加する短縮ヘルパー */
  function rib(b, id, z, ctrl, fill, fill2, material, o) {
    o = o || {};
    var r = ribbonFromSpine(ctrl, {
      samplesPerSeg: o.samplesPerSeg || 4,
      capStart: o.capStart || 'round',
      capEnd: o.capEnd || 'round',
      tipStartLen: o.tipStartLen,
      tipEndLen: o.tipEndLen
    });
    poly(b, id, z, r.points, fill, fill2, material, Object.assign({}, o, { spine: r.spine }));
  }

  /* ポリライン（陰影・光沢・線）追加の短縮ヘルパー */
  function ln(b, id, z, points, stroke, width, o) {
    o = o || {};
    b.addPolyline({
      id: id,
      z: z,
      points: points,
      taper: o.taper || [0.8, 0.45],
      stroke: stroke,
      strokeWidth: width,
      opacity: o.opacity !== undefined ? o.opacity : 0.8,
      material: o.material || 'wood',
      carve: o.carve !== undefined ? o.carve : 0.25,
      inkRole: o.inkRole || 'detail'
    });
  }

  /* 足元の柔らかな土影（glow は inkBBox 対象外） */
  function shadow(b, id, cx, cy, rx, ry) {
    b.addPolygon({
      id: id,
      z: 0.02,
      points: ellipsePolygon(cx, cy, rx, ry, 0, 26),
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
  }

  /* --------------------------------------------------------------------------
   * 共通部品：旧字「黑」の上段（煙出し窓「囱」＋煤）と下段（かまどの炎）
   * 黒・点の両字で使用。200×200 の自然座標で描き、呼び出し側で BBox へ収める。
   * -------------------------------------------------------------------------- */
  function addKuroArt(tb, pfx) {
    /* 上段：格子枠のついた煙出し窓「囱」 */
    poly(tb, 'smoke_win', 0.14, roundedRectPolygon(54, 26, 92, 62, 10, 32),
      PAL.woodMid, PAL.woodDark, 'wood', { strokeWidth: 2.4, maxRadius: 13 });
    /* 窓の奥にたまった煤 */
    poly(tb, 'soot_cavity', 0.2, roundedRectPolygon(62, 34, 76, 46, 7, 28),
      EXTRA.soot, EXTRA.inkDark, 'wood', { strokeWidth: 1.5, maxRadius: 8, inkRole: 'detail', opacity: 0.95 });
    /* 格子棒 */
    rib(tb, 'lattice_v1', 0.26, [[84, 34, 3.2], [84, 80, 3.2]],
      PAL.woodMid, PAL.woodDark, 'wood', { strokeWidth: 1.5, maxRadius: 6 });
    rib(tb, 'lattice_v2', 0.28, [[116, 34, 3.2], [116, 80, 3.2]],
      PAL.woodMid, PAL.woodDark, 'wood', { strokeWidth: 1.5, maxRadius: 6 });
    rib(tb, 'lattice_h1', 0.3, [[62, 48, 3.0], [138, 48, 3.0]],
      PAL.woodLight, PAL.woodMid, 'wood', { strokeWidth: 1.4, maxRadius: 6 });
    rib(tb, 'lattice_h2', 0.32, [[62, 66, 3.0], [138, 66, 3.0]],
      PAL.woodLight, PAL.woodMid, 'wood', { strokeWidth: 1.4, maxRadius: 6 });
    /* 窓枠の縁の光沢 */
    ln(tb, 'win_hi', 0.38, [[60, 28], [100, 26], [140, 28]],
      PAL.woodHi, 1.5, { material: 'wood', carve: 0.3 });
    /* 立ちのぼる煤けむり */
    rib(tb, 'soot_wisp_1', 0.42, [[72, 26, 3.0], [66, 14, 2.4], [74, 6, 1.6]],
      EXTRA.soot, PAL.ink, 'wood', { opacity: 0.5, strokeWidth: 1.0, maxRadius: 4, inkRole: 'detail' });
    rib(tb, 'soot_wisp_2', 0.44, [[100, 24, 3.2], [96, 12, 2.6], [104, 5, 1.6]],
      EXTRA.soot, PAL.ink, 'wood', { opacity: 0.45, strokeWidth: 1.0, maxRadius: 4, inkRole: 'detail' });
    rib(tb, 'soot_wisp_3', 0.46, [[128, 26, 3.0], [134, 15, 2.4], [126, 7, 1.6]],
      EXTRA.soot, PAL.ink, 'wood', { opacity: 0.5, strokeWidth: 1.0, maxRadius: 4, inkRole: 'detail' });
    /* 下段：赤々と燃え上がるかまどの炎「火」 */
    var flameShapes = R.buildWithBox(P.rigs.flameRig, pfx + 'fl_', [48, 90, 152, 180], {}, {
      keepAspect: false, maxStretch: 1.6, zRange: [0.5, 0.84]
    });
    tb.addShapes(flameShapes);
  }

  /* --------------------------------------------------------------------------
   * 共通部品：新・親の音符「亲」（上段の刃器「辛」＋下段の若木「木」）
   * 200×200 の自然座標で描き、呼び出し側で各字の音符 BBox へ収める。
   * -------------------------------------------------------------------------- */
  function addQinArt(tb, pfx) {
    /* 上段：上向きに尖った刃器「辛」 */
    rib(tb, 'xin_blade', 0.14, [[100, 34, 5.5], [100, 54, 7.4], [100, 76, 6.2]],
      EXTRA.bronzeLight, EXTRA.bronzeMid, 'gold', {
        capStart: 'pointed', tipStartLen: 12, strokeWidth: 1.8, maxRadius: 8, textureAngle: 1.57
      });
    /* 辛の横桟 2 本 */
    rib(tb, 'xin_bar1', 0.22, [[66, 46, 4.6], [100, 44, 5.2], [134, 46, 4.6]],
      PAL.woodMid, PAL.woodDark, 'wood', { strokeWidth: 1.8, maxRadius: 7 });
    rib(tb, 'xin_bar2', 0.28, [[72, 68, 4.2], [100, 66, 4.8], [128, 68, 4.2]],
      PAL.woodMid, PAL.woodDark, 'wood', { strokeWidth: 1.7, maxRadius: 6 });
    /* 刃先の光沢 */
    ln(tb, 'xin_hi', 0.34, [[100, 34], [100, 60]],
      EXTRA.bronzeHi, 1.4, { material: 'gold', carve: 0.3 });
    /* 下段：若木「木」の幹 */
    rib(tb, 'ki_trunk', 0.36, [[100, 82, 5.6], [100, 116, 6.4], [100, 150, 5.4], [100, 172, 4.2]],
      PAL.woodMid, PAL.woodDark, 'wood', { strokeWidth: 2.2, maxRadius: 10, textureAngle: 1.57 });
    /* 左右の枝 */
    rib(tb, 'ki_branch_l', 0.42, [[100, 104, 4.4], [80, 96, 4.0], [62, 80, 3.0]],
      PAL.woodMid, PAL.woodDark, 'wood', { strokeWidth: 1.8, maxRadius: 7 });
    rib(tb, 'ki_branch_r', 0.46, [[100, 104, 4.4], [120, 96, 4.0], [138, 80, 3.0]],
      PAL.woodMid, PAL.woodDark, 'wood', { strokeWidth: 1.8, maxRadius: 7 });
    /* 根 */
    rib(tb, 'ki_root_l', 0.5, [[100, 156, 4.0], [82, 166, 3.2], [64, 172, 2.4]],
      PAL.earthMid, PAL.earthDark, 'wood', { strokeWidth: 1.6, maxRadius: 6 });
    rib(tb, 'ki_root_r', 0.52, [[100, 156, 4.0], [118, 166, 3.2], [136, 172, 2.4]],
      PAL.earthMid, PAL.earthDark, 'wood', { strokeWidth: 1.6, maxRadius: 6 });
    /* 木目と根元の陰影 */
    ln(tb, 'trunk_hi', 0.58, [[96, 90], [96, 140]],
      PAL.woodHi, 1.4, { material: 'wood', carve: 0.3 });
    ln(tb, 'root_shadow', 0.6, [[74, 162], [100, 158], [126, 162]],
      PAL.earthDark, 1.2, { material: 'wood', carve: -0.25, opacity: 0.5 });
  }

  /* ==========================================================================
   * 1. 歌（形声 2 部品：欠[semantic] ＋ 哥[phonetic]）
   * Stage 1 全体: [49.0, 25.3, 150.9, 174.8]
   * semantic[欠]: [98.8, 25.3, 150.9, 174.8] 中心 (124.9, 100.1)
   * phonetic[哥]: [49.0, 30.3, 104.1, 170.7] 中心 (76.6, 100.5)
   * ========================================================================== */
  P.registerChar('歌', {
    meta: {
      grade: 2,
      group: 'state',
      kind: 'phono',
      stage1Label: '小篆',
      officialMemo: '口を大きく開いて歌う人「欠」と、音を表す「哥（カ）」を合わせた字'
    },
    phonoParts: function () {
      /* 意符「欠」：口を大きく開けて息・歌声を出す左向きの人 */
      var semB = createBuilder('uta_s_');
      shadow(semB, 'base', 126, 168, 26, 6);
      /* ひざまずいた胴（衣） */
      var bodyPts = sampleClosedSpline([
        [120, 76], [136, 70], [148, 88], [150, 124], [144, 156], [120, 168], [102, 160], [98, 138], [110, 106]
      ], 4);
      poly(semB, 'body', 0.2, bodyPts, PAL.cloth, PAL.cloth2, 'cloth',
        { strokeWidth: 2.3, maxRadius: 14, textureAngle: 1.57 });
      /* 帯 */
      rib(semB, 'sash', 0.3, [[106, 120, 4.2], [126, 124, 4.8], [146, 120, 4.0]],
        PAL.clothTrim, PAL.clothTrim2, 'cloth', { strokeWidth: 1.5, maxRadius: 7 });
      /* 折りたたんだ脚・膝 */
      var legPts = sampleClosedSpline([
        [98, 140], [112, 150], [136, 152], [148, 162], [132, 172], [104, 170], [92, 158]
      ], 4);
      poly(semB, 'folded_leg', 0.26, legPts, PAL.clothDark, PAL.cloth2, 'cloth',
        { strokeWidth: 2.2, maxRadius: 10 });
      /* 頭 */
      poly(semB, 'head', 0.4, ellipsePolygon(130, 50, 19, 18, 0, 28), PAL.skin, PAL.skin2, 'skin',
        { strokeWidth: 2.2, maxRadius: 12 });
      /* 結い髪 */
      poly(semB, 'hair_cap', 0.44, sampleClosedSpline([
        [112, 48], [118, 34], [134, 30], [148, 34], [148, 48], [136, 44], [124, 44]
      ], 4), PAL.hair, PAL.hair2, 'hair', { strokeWidth: 1.8, maxRadius: 8 });
      poly(semB, 'hair_bun', 0.46, ellipsePolygon(144, 36, 10, 9, 0.3, 22), PAL.hair, PAL.hair2, 'hair',
        { strokeWidth: 1.8, maxRadius: 8 });
      /* 大きく開いた口（左向き）の上あご・下あご */
      rib(semB, 'jaw_upper', 0.42, [[132, 44, 7.0], [116, 36, 5.4], [100, 32, 3.4]],
        PAL.skin, PAL.skin2, 'skin', { strokeWidth: 2.0, maxRadius: 8 });
      rib(semB, 'jaw_lower', 0.42, [[130, 58, 6.4], [114, 62, 5.0], [100, 62, 3.0]],
        PAL.skin, PAL.skin2, 'skin', { strokeWidth: 2.0, maxRadius: 8 });
      /* 口の奥 */
      poly(semB, 'mouth_cavity', 0.5, sampleClosedSpline([
        [126, 46], [108, 38], [100, 46], [106, 58], [124, 56]
      ], 4), EXTRA.inkDark, PAL.inkDeep, 'skin', { strokeWidth: 1.4, maxRadius: 6, inkRole: 'detail' });
      /* 歌うために前に伸ばした腕と手 */
      rib(semB, 'arm', 0.36, [[128, 78, 7.0], [112, 86, 5.6], [100, 96, 4.2]],
        PAL.cloth, PAL.cloth2, 'cloth', { strokeWidth: 2.0, maxRadius: 8 });
      poly(semB, 'hand', 0.44, circlePolygon(99, 98, 5.0, 18), PAL.skin, PAL.skin2, 'skin',
        { strokeWidth: 1.5, maxRadius: 5 });
      /* 口からあふれる歌声の渦 */
      ln(semB, 'voice_1', 0.62, [[102, 78], [94, 84], [100, 92]],
        PAL.goldHi, 1.6, { material: 'gold', carve: 0.3 });
      ln(semB, 'voice_2', 0.68, [[104, 100], [96, 108], [102, 116]],
        PAL.goldHi, 1.4, { material: 'gold', carve: 0.3 });
      /* 衣のしわ */
      ln(semB, 'fold_1', 0.64, [[136, 96], [140, 126], [132, 152]],
        PAL.clothDark, 1.3, { material: 'cloth', carve: -0.25 });
      ln(semB, 'fold_2', 0.66, [[114, 112], [116, 136]],
        PAL.clothDark, 1.1, { material: 'cloth', carve: -0.25 });

      /* 音符「哥」：曲がる木柄と器口「可」を上下 2 段に重ねる */
      var phoB = createBuilder('uta_p_');
      /* 上段の「可」 */
      rib(phoB, 'bar_top', 0.16, [[54, 44, 4.6], [76, 42, 5.2], [99, 44, 4.6]],
        PAL.woodMid, PAL.woodDark, 'wood', { strokeWidth: 2.0, maxRadius: 8 });
      rib(phoB, 'stem_top', 0.2, [[98, 34, 4.8], [100, 62, 4.4], [99, 84, 4.0]],
        PAL.woodMid, PAL.woodDark, 'wood', { strokeWidth: 2.0, maxRadius: 7, textureAngle: 1.57 });
      rib(phoB, 'hook_top', 0.24, [[99, 82, 4.0], [96, 92, 3.4], [86, 96, 2.6]],
        PAL.woodMid, PAL.woodDark, 'wood', { strokeWidth: 1.8, maxRadius: 6 });
      addFittedRig(phoB, R.mouthVesselRig, 'uta_gm1_', [58, 52, 92, 90], {}, {
        keepAspect: false, maxStretch: 1.4, zRange: [0.28, 0.48]
      });
      /* 下段の「可」 */
      rib(phoB, 'bar_bot', 0.5, [[54, 106, 4.6], [76, 104, 5.2], [99, 106, 4.6]],
        PAL.woodMid, PAL.woodDark, 'wood', { strokeWidth: 2.0, maxRadius: 8 });
      rib(phoB, 'stem_bot', 0.54, [[98, 96, 4.8], [100, 130, 4.4], [99, 160, 4.0]],
        PAL.woodMid, PAL.woodDark, 'wood', { strokeWidth: 2.0, maxRadius: 7, textureAngle: 1.57 });
      rib(phoB, 'hook_bot', 0.58, [[99, 158, 4.0], [96, 168, 3.4], [86, 172, 2.6]],
        PAL.woodMid, PAL.woodDark, 'wood', { strokeWidth: 1.8, maxRadius: 6 });
      addFittedRig(phoB, R.mouthVesselRig, 'uta_gm2_', [58, 114, 92, 166], {}, {
        keepAspect: false, maxStretch: 1.8, zRange: [0.62, 0.8]
      });
      /* 木目ハイライト */
      ln(phoB, 'grain_1', 0.86, [[60, 40], [92, 39]],
        PAL.woodHi, 1.3, { material: 'wood', carve: 0.3 });
      ln(phoB, 'grain_2', 0.88, [[60, 102], [92, 101]],
        PAL.woodHi, 1.3, { material: 'wood', carve: 0.3 });

      return [
        { role: 'semantic', part: '欠', scene: finalize(semB, [98.8, 25.3, 150.9, 174.8], { maxStretch: 1.9 }) },
        { role: 'phonetic', part: '哥', scene: finalize(phoB, [49.0, 30.3, 104.1, 170.7], { maxStretch: 1.9 }) }
      ];
    }
  });

  /* ==========================================================================
   * 2. 外（会意・単色古文字）
   * Stage 1 BBox: [48.7, 26.2, 157.5, 175.1] 中心 (103.1, 100.7)
   * 左の三日月「夕」＋右の亀甲・獣骨に入った占いひび「卜」
   * ========================================================================== */
  P.registerChar('外', {
    meta: {
      grade: 2,
      group: 'state',
      kind: 'compound',
      stage1Label: '甲骨文',
      officialMemo: '夜の三日月「夕」と、亀甲・獣骨に入った占いのひび「卜」を合わせた字'
    },
    build: function () {
      var b = createBuilder('soto_');
      shadow(b, 'ground', 102, 170, 44, 6);
      /* 左：夜の三日月「夕」 */
      addFittedRig(b, R.crescentMoonRig, 'soto_moon_', [49, 28, 108, 172], { evening: true }, {
        keepAspect: false, maxStretch: 1.5, zRange: [0.12, 0.42]
      });
      /* 右：焼いた亀甲・獣骨に入った占いひび「卜」 */
      addFittedRig(b, R.divineOracleRig, 'soto_bone_', [106, 30, 157, 174], {}, {
        keepAspect: false, maxStretch: 1.6, zRange: [0.46, 0.78]
      });
      /* 三日月の光沢弧と骨の縁取り */
      ln(b, 'moon_crest', 0.84, [[86, 40], [70, 76], [64, 112], [74, 148]],
        PAL.goldCore, 1.5, { material: 'gold', carve: 0.3 });
      ln(b, 'bone_rim', 0.86, [[150, 44], [152, 96], [142, 150]],
        PAL.shellLight, 1.4, { material: 'beak', carve: 0.28 });
      poly(b, 'bone_chip', 0.88, ellipsePolygon(151, 62, 3.2, 5.0, 0.4, 16), PAL.shellMid, PAL.shellDark, 'beak',
        { strokeWidth: 1.1, maxRadius: 4, inkRole: 'detail' });
      return finalize(b, [48.7, 26.2, 157.5, 175.1]);
    }
  });

  /* ==========================================================================
   * 3. 楽（象形・単色古文字・旧字「樂」）
   * Stage 1 BBox: [69.0, 24.4, 131.0, 175.6] 中心 (100.0, 100.0)
   * 上部の左右一対の絹糸の弦束「幺」＋中央の共鳴胴「白」＋下部の木の台座「木」
   * ========================================================================== */
  P.registerChar('楽', {
    meta: {
      grade: 2,
      group: 'state',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '木の台の上に白い共鳴胴を据え、絹糸の弦を張った古代の弦楽器の形'
    },
    build: function () {
      var b = createBuilder('gaku_');
      shadow(b, 'ground', 100, 170, 30, 5);
      /* 上部左右の絹糸の弦束「幺」 */
      addFittedRig(b, R.silkSkeinRig, 'gaku_slk_l_', [69, 25, 90, 104], {}, {
        keepAspect: false, maxStretch: 1.6, zRange: [0.1, 0.36]
      });
      addFittedRig(b, R.silkSkeinRig, 'gaku_slk_r_', [110, 25, 131, 104], {}, {
        keepAspect: false, maxStretch: 1.6, zRange: [0.1, 0.36]
      });
      /* 中央の共鳴胴「白」：木の枠に張られた白い皮 */
      poly(b, 'drum_frame', 0.42, roundedRectPolygon(87, 34, 26, 66, 8, 26),
        PAL.woodMid, PAL.woodDark, 'wood', { strokeWidth: 2.0, maxRadius: 9 });
      poly(b, 'drum_skin', 0.46, roundedRectPolygon(91, 38, 18, 58, 6, 24),
        EXTRA.boneLight, EXTRA.boneMid, 'beak', { strokeWidth: 1.6, maxRadius: 8 });
      poly(b, 'drum_slit', 0.5, ellipsePolygon(100, 67, 3.6, 14, 0, 18),
        EXTRA.inkDark, PAL.inkDeep, 'wood', { strokeWidth: 1.1, maxRadius: 4, inkRole: 'detail' });
      /* 撥（共鳴胴の上の横棒） */
      rib(b, 'bridge', 0.52, [[88, 32, 3.4], [100, 30, 3.8], [112, 32, 3.4]],
        PAL.woodLight, PAL.woodMid, 'wood', { strokeWidth: 1.6, maxRadius: 6 });
      /* 下部の木の台座「木」 */
      rib(b, 'ki_trunk', 0.56, [[100, 104, 5.4], [100, 138, 6.0], [100, 172, 4.8]],
        PAL.woodMid, PAL.woodDark, 'wood', { strokeWidth: 2.2, maxRadius: 10, textureAngle: 1.57 });
      rib(b, 'ki_branch_l', 0.62, [[100, 122, 4.6], [86, 112, 4.0], [72, 104, 3.0]],
        PAL.woodMid, PAL.woodDark, 'wood', { strokeWidth: 1.8, maxRadius: 7 });
      rib(b, 'ki_branch_r', 0.64, [[100, 122, 4.6], [114, 112, 4.0], [128, 104, 3.0]],
        PAL.woodMid, PAL.woodDark, 'wood', { strokeWidth: 1.8, maxRadius: 7 });
      rib(b, 'ki_root_l', 0.68, [[100, 162, 4.0], [86, 170, 3.2], [70, 174, 2.4]],
        PAL.earthMid, PAL.earthDark, 'wood', { strokeWidth: 1.6, maxRadius: 6 });
      rib(b, 'ki_root_r', 0.7, [[100, 162, 4.0], [114, 170, 3.2], [130, 174, 2.4]],
        PAL.earthMid, PAL.earthDark, 'wood', { strokeWidth: 1.6, maxRadius: 6 });
      /* 木目と皮の光沢 */
      ln(b, 'trunk_hi', 0.74, [[97, 112], [97, 158]],
        PAL.woodHi, 1.4, { material: 'wood', carve: 0.3 });
      ln(b, 'drum_hi', 0.76, [[95, 44], [95, 88]],
        PAL.white, 1.2, { material: 'beak', carve: 0.3, opacity: 0.6 });
      return finalize(b, [69.0, 24.4, 131.0, 175.6]);
    }
  });

  /* ==========================================================================
   * 4. 汽（形声 2 部品：氵[semantic] ＋ 气[phonetic]）
   * Stage 1 全体: [47.8, 22.9, 152.2, 177.1]
   * semantic[氵]: [47.8, 22.9, 98.6, 171.4] 中心 (73.2, 97.2)
   * phonetic[气]: [97.4, 26.3, 152.2, 177.1] 中心 (124.8, 101.7)
   * ========================================================================== */
  P.registerChar('汽', {
    meta: {
      grade: 2,
      group: 'state',
      kind: 'phono',
      stage1Label: '小篆',
      officialMemo: '流れる水を表す「氵」と、湯気・雲気の立ちのぼる形「气（キ）」を合わせた字'
    },
    phonoParts: function () {
      /* 意符「氵」：流れる水としぶき */
      var semB = createBuilder('ki_s_');
      addFittedRig(semB, R.waterDropsRig, 'ki_wat_', [48, 24, 92, 170], {}, {
        keepAspect: false, maxStretch: 1.4, zRange: [0.12, 0.7]
      });
      /* しぶきの水滴 */
      poly(semB, 'drop_1', 0.74, teardropPolygon({ cx: 86, cy: 64, rx: 5.0, ry: 8.0, rotDeg: 25, points: 20 }),
        PAL.waterLight, PAL.waterMid, 'cloth', { strokeWidth: 1.5, maxRadius: 5 });
      poly(semB, 'drop_2', 0.78, teardropPolygon({ cx: 90, cy: 118, rx: 4.6, ry: 7.4, rotDeg: 20, points: 20 }),
        PAL.waterLight, PAL.waterMid, 'cloth', { strokeWidth: 1.4, maxRadius: 5 });
      poly(semB, 'drop_3', 0.82, teardropPolygon({ cx: 84, cy: 152, rx: 4.0, ry: 6.6, rotDeg: 18, points: 20 }),
        PAL.waterLight, PAL.waterMid, 'cloth', { strokeWidth: 1.3, maxRadius: 4 });
      /* 流れの光沢 */
      ln(semB, 'stream_hi', 0.86, [[74, 36], [70, 84], [78, 130]],
        PAL.waterFoam, 1.5, { material: 'cloth', carve: 0.3 });

      /* 音符「气」：三層に立ちのぼりたなびく白い湯気・雲気 */
      var phoB = createBuilder('ki_p_');
      /* 上段：渦巻く雲気の頭 */
      poly(phoB, 'steam_cap', 0.16, organicBlob({
        cx: 124, cy: 46, rx: 24, ry: 15, points: 30, seed: 411,
        harmonics: [{ freq: 3, amp: 0.07, phase: 0.6 }, { freq: 5, amp: 0.04, phase: 1.8 }]
      }), EXTRA.steamLight, EXTRA.steamMid, 'cloth', { strokeWidth: 2.0, maxRadius: 10 });
      rib(phoB, 'steam_curl1', 0.24, [[130, 58, 5.2], [144, 62, 4.4], [150, 52, 3.2], [144, 42, 2.2]],
        EXTRA.steamLight, EXTRA.steamMid, 'cloth', { strokeWidth: 1.8, maxRadius: 7 });
      /* 中段：たなびく帯 1 */
      rib(phoB, 'steam_bar1', 0.34, [[102, 74, 5.4], [124, 68, 6.2], [148, 76, 4.6]],
        EXTRA.steamLight, EXTRA.steamMid, 'cloth', { strokeWidth: 2.0, maxRadius: 9 });
      rib(phoB, 'steam_bar1_curl', 0.4, [[146, 74, 4.4], [152, 66, 3.4], [148, 58, 2.4]],
        EXTRA.steamLight, EXTRA.steamMid, 'cloth', { strokeWidth: 1.6, maxRadius: 6 });
      /* 中段：たなびく帯 2 */
      rib(phoB, 'steam_bar2', 0.46, [[102, 108, 5.4], [124, 102, 6.2], [148, 110, 4.6]],
        EXTRA.steamLight, EXTRA.steamMid, 'cloth', { strokeWidth: 2.0, maxRadius: 9 });
      rib(phoB, 'steam_bar2_curl', 0.5, [[146, 108, 4.4], [152, 100, 3.4], [148, 92, 2.4]],
        EXTRA.steamLight, EXTRA.steamMid, 'cloth', { strokeWidth: 1.6, maxRadius: 6 });
      /* 下段：帯 3 → 下へ渦を巻いて流れ落ちる尾 */
      rib(phoB, 'steam_bar3', 0.56, [[112, 142, 5.2], [130, 136, 6.0], [146, 144, 4.4]],
        EXTRA.steamLight, EXTRA.steamMid, 'cloth', { strokeWidth: 2.0, maxRadius: 9 });
      rib(phoB, 'steam_tail', 0.6, [[144, 146, 4.6], [148, 162, 4.0], [138, 174, 3.2], [126, 170, 2.4]],
        EXTRA.steamLight, EXTRA.steamMid, 'cloth', { strokeWidth: 1.8, maxRadius: 7 });
      /* 陰影と光沢 */
      ln(phoB, 'steam_shade1', 0.72, [[106, 78], [130, 73], [146, 79]],
        EXTRA.steamDark, 1.3, { material: 'cloth', carve: -0.25 });
      ln(phoB, 'steam_shade2', 0.74, [[106, 112], [130, 107], [146, 113]],
        EXTRA.steamDark, 1.3, { material: 'cloth', carve: -0.25 });
      ln(phoB, 'steam_hi', 0.78, [[112, 42], [124, 36], [136, 40]],
        PAL.white, 1.4, { material: 'cloth', carve: 0.3, opacity: 0.7 });

      return [
        { role: 'semantic', part: '氵', scene: finalize(semB, [47.8, 22.9, 98.6, 171.4], { maxStretch: 1.6 }) },
        { role: 'phonetic', part: '气', scene: finalize(phoB, [97.4, 26.3, 152.2, 177.1], { maxStretch: 1.6 }) }
      ];
    }
  });

  /* ==========================================================================
   * 5. 強（形声 2 部品：虫[semantic] ＋ 弘[phonetic]・小篆の完全左右 2 列）
   * Stage 1 全体: [52.4, 23.6, 147.6, 176.4]
   * semantic[虫・右列]: [91.0, 23.6, 147.6, 174.9] 中心 (119.3, 99.3)
   * phonetic[弘・左列]: [52.4, 24.9, 90.0, 176.4] 中心 (71.2, 100.7)
   * ========================================================================== */
  P.registerChar('強', {
    meta: {
      grade: 2,
      group: 'state',
      kind: 'phono',
      stage1Label: '小篆',
      officialMemo: '殻の硬い甲虫「虫」と、力強く張った弓に飾り紐を添えた「弘（コウ）」を合わせた字'
    },
    phonoParts: function () {
      /* 意符「虫」：殻の硬い甲虫（右列） */
      var semB = createBuilder('kyo_s_');
      shadow(semB, 'ground', 120, 168, 22, 5);
      /* 硬い甲殻の胴（鞘翅） */
      var shellPts = sampleClosedSpline([
        [119, 64], [136, 80], [143, 108], [140, 138], [124, 160], [106, 160], [94, 138], [92, 108], [100, 80]
      ], 4);
      poly(semB, 'elytra', 0.2, shellPts, EXTRA.shellLight, EXTRA.shellMid, 'gold',
        { strokeWidth: 2.4, maxRadius: 14, textureAngle: 1.57 });
      /* 鞘翅の中央縫合線と光沢 */
      ln(semB, 'elytra_seam', 0.34, [[119, 72], [119, 106], [118, 154]],
        EXTRA.shellDark, 1.6, { material: 'gold', carve: 0.25 });
      ln(semB, 'elytra_hi1', 0.38, [[104, 86], [98, 110], [102, 136]],
        EXTRA.shellHi, 1.4, { material: 'gold', carve: 0.3, opacity: 0.75 });
      ln(semB, 'elytra_hi2', 0.4, [[132, 90], [137, 112], [132, 134]],
        EXTRA.shellDark, 1.2, { material: 'gold', carve: -0.25, opacity: 0.6 });
      /* 前胸背板 */
      poly(semB, 'pronotum', 0.42, sampleClosedSpline([
        [102, 50], [119, 44], [136, 50], [140, 66], [119, 74], [98, 66]
      ], 4), EXTRA.shellMid, EXTRA.shellDark, 'gold', { strokeWidth: 2.0, maxRadius: 10 });
      /* 頭部 */
      poly(semB, 'head', 0.48, ellipsePolygon(119, 38, 12, 10, 0, 22), EXTRA.shellDark, PAL.inkDeep, 'gold',
        { strokeWidth: 1.8, maxRadius: 8 });
      /* 触角（左右一対） */
      rib(semB, 'antenna_l', 0.52, [[112, 32, 2.6], [104, 26, 2.2], [98, 22, 1.6]],
        EXTRA.shellDark, PAL.inkDeep, 'gold', { strokeWidth: 1.5, maxRadius: 5 });
      rib(semB, 'antenna_r', 0.54, [[126, 32, 2.6], [134, 26, 2.2], [140, 22, 1.6]],
        EXTRA.shellDark, PAL.inkDeep, 'gold', { strokeWidth: 1.5, maxRadius: 5 });
      /* 複眼 */
      poly(semB, 'eye_l', 0.56, circlePolygon(113, 38, 2.6, 16), PAL.flameIn, PAL.gold, 'gold',
        { strokeWidth: 1.0, maxRadius: 4, inkRole: 'detail' });
      poly(semB, 'eye_r', 0.58, circlePolygon(125, 38, 2.6, 16), PAL.flameIn, PAL.gold, 'gold',
        { strokeWidth: 1.0, maxRadius: 4, inkRole: 'detail' });
      /* 6 本の脚 */
      rib(semB, 'leg_l1', 0.6, [[102, 86, 2.8], [96, 80, 2.4], [92, 70, 1.8]],
        EXTRA.shellDark, PAL.inkDeep, 'gold', { strokeWidth: 1.6, maxRadius: 5 });
      rib(semB, 'leg_l2', 0.62, [[94, 112, 2.8], [88, 120, 2.4], [89, 132, 1.8]],
        EXTRA.shellDark, PAL.inkDeep, 'gold', { strokeWidth: 1.6, maxRadius: 5 });
      rib(semB, 'leg_l3', 0.64, [[98, 140, 2.8], [91, 150, 2.4], [87, 162, 1.8]],
        EXTRA.shellDark, PAL.inkDeep, 'gold', { strokeWidth: 1.6, maxRadius: 5 });
      rib(semB, 'leg_r1', 0.66, [[136, 86, 2.8], [142, 80, 2.4], [146, 70, 1.8]],
        EXTRA.shellDark, PAL.inkDeep, 'gold', { strokeWidth: 1.6, maxRadius: 5 });
      rib(semB, 'leg_r2', 0.68, [[143, 112, 2.8], [147, 120, 2.4], [146, 132, 1.8]],
        EXTRA.shellDark, PAL.inkDeep, 'gold', { strokeWidth: 1.6, maxRadius: 5 });
      rib(semB, 'leg_r3', 0.7, [[140, 140, 2.8], [145, 150, 2.4], [143, 162, 1.8]],
        EXTRA.shellDark, PAL.inkDeep, 'gold', { strokeWidth: 1.6, maxRadius: 5 });

      /* 音符「弘」：力強く張った弓＋飾り紐「厶」（左列） */
      var phoB = createBuilder('kyo_p_');
      addFittedRig(phoB, R.bowRig, 'kyo_bow_', [52.4, 26, 80, 174], {}, {
        keepAspect: false, maxStretch: 1.9, zRange: [0.12, 0.62]
      });
      /* 弓の脇に結ばれた飾り紐「厶」 */
      rib(phoB, 'ko_loop', 0.68, [[86, 106, 3.6], [74, 122, 4.2], [86, 134, 3.4], [72, 148, 2.8], [86, 154, 2.2]],
        PAL.clothWarm, PAL.clothWarm2, 'cloth', { strokeWidth: 1.8, maxRadius: 7 });
      poly(phoB, 'ko_knot', 0.72, ellipsePolygon(86, 128, 4.6, 6.0, 0.2, 18), PAL.gold, PAL.gold2, 'gold',
        { strokeWidth: 1.4, maxRadius: 5 });
      /* 弓の光沢と弦の輝き */
      ln(phoB, 'bow_hi', 0.78, [[62, 42], [56, 96], [62, 154]],
        PAL.woodHi, 1.3, { material: 'wood', carve: 0.3 });
      ln(phoB, 'bow_string_hi', 0.8, [[70, 40], [72, 100], [70, 160]],
        PAL.white, 1.1, { material: 'cloth', carve: 0.25, opacity: 0.6 });

      return [
        { role: 'semantic', part: '虫', scene: finalize(semB, [91.0, 23.6, 147.6, 174.9], { maxStretch: 1.6 }) },
        { role: 'phonetic', part: '弘', scene: finalize(phoB, [52.4, 24.9, 90.0, 176.4], { maxStretch: 1.6 }) }
      ];
    }
  });

  /* ==========================================================================
   * 6. 元（指事・単色古文字）
   * Stage 1 BBox: [48.4, 27.9, 148.9, 170.5] 中心 (98.7, 99.2)
   * 横向きの立像「儿」の頭頂部を 2 本の水平な印木・冠飾り線「二」で示す
   * ========================================================================== */
  P.registerChar('元', {
    meta: {
      grade: 2,
      group: 'state',
      kind: 'ideograph',
      stage1Label: '甲骨文',
      officialMemo: '横向きに立つ人の頭の上を 2 本の印木「二」で示し、「あたま・はじめ」を表した字'
    },
    build: function () {
      var b = createBuilder('gen_');
      shadow(b, 'ground', 100, 165, 44, 6);
      /* 横向きに立つ人「儿」 */
      addFittedRig(b, P.rigs.humanSideRig, 'gen_h_', [58, 58, 142, 170], {}, {
        keepAspect: false, maxStretch: 1.5, zRange: [0.12, 0.68]
      });
      /* 頭頂を示す 2 本の水平な印木・冠飾り */
      rib(b, 'crown_bar1', 0.74, [[54, 36, 5.2], [100, 33, 5.8], [146, 36, 5.2]],
        PAL.woodMid, PAL.woodDark, 'wood', { strokeWidth: 2.1, maxRadius: 9 });
      rib(b, 'crown_bar2', 0.78, [[62, 52, 4.4], [100, 50, 5.0], [138, 52, 4.4]],
        PAL.woodLight, PAL.woodMid, 'wood', { strokeWidth: 1.9, maxRadius: 8 });
      /* 印木の光沢と結び目 */
      ln(b, 'crown_hi1', 0.84, [[58, 32], [100, 30], [142, 32]],
        PAL.woodHi, 1.4, { material: 'wood', carve: 0.3 });
      ln(b, 'crown_hi2', 0.86, [[66, 48], [100, 46], [134, 48]],
        PAL.woodHi, 1.3, { material: 'wood', carve: 0.3 });
      poly(b, 'crown_knot', 0.88, ellipsePolygon(100, 34, 6.4, 7.0, 0, 20), PAL.gold, PAL.gold2, 'gold',
        { strokeWidth: 1.6, maxRadius: 6 });
      return finalize(b, [48.4, 27.9, 148.9, 170.5]);
    }
  });

  /* ==========================================================================
   * 7. 古（会意・単色古文字）
   * Stage 1 BBox: [62.2, 24.4, 137.8, 175.6] 中心 (100.0, 100.0)
   * 上段に十字の芯枠を持つ堅固な木の盾・標木「十」、下段にしっかりした器「口」
   * ========================================================================== */
  P.registerChar('古', {
    meta: {
      grade: 2,
      group: 'state',
      kind: 'compound',
      stage1Label: '甲骨文',
      officialMemo: '十字の芯枠を持つ堅固な盾・標木「十」と、しっかりした器「口」を合わせた字'
    },
    build: function () {
      var b = createBuilder('ko_');
      shadow(b, 'ground', 100, 170, 36, 5);
      /* 上段：木の盾の板 */
      var shieldPts = sampleClosedSpline([
        [100, 26], [124, 36], [132, 52], [126, 80], [100, 94], [74, 80], [68, 52], [76, 36]
      ], 4);
      poly(b, 'shield_plate', 0.14, shieldPts, PAL.woodMid, PAL.woodDark, 'wood',
        { strokeWidth: 2.4, maxRadius: 14, textureAngle: 1.57 });
      /* 盾を貫く十字の芯棒 */
      rib(b, 'cross_vertical', 0.24, [[100, 28, 5.2], [100, 60, 5.8], [100, 92, 5.0]],
        PAL.woodLight, PAL.woodMid, 'wood', { strokeWidth: 2.0, maxRadius: 9, textureAngle: 1.57 });
      rib(b, 'cross_horizontal', 0.3, [[66, 52, 5.0], [100, 50, 5.8], [134, 52, 5.0]],
        PAL.woodLight, PAL.woodMid, 'wood', { strokeWidth: 2.0, maxRadius: 9 });
      /* 十字の留め鋲 */
      poly(b, 'rivet', 0.36, circlePolygon(100, 51, 5.2, 18), PAL.gold, PAL.gold2, 'gold',
        { strokeWidth: 1.4, maxRadius: 5 });
      /* 木目と縁の光沢・陰影 */
      ln(b, 'shield_hi', 0.4, [[78, 40], [72, 60], [80, 78]],
        PAL.woodHi, 1.4, { material: 'wood', carve: 0.3 });
      ln(b, 'shield_edge', 0.42, [[124, 42], [128, 62], [122, 80]],
        PAL.woodDark, 1.3, { material: 'wood', carve: -0.25 });
      /* 下段：しっかりした器「口」 */
      addFittedRig(b, R.mouthVesselRig, 'ko_mth_', [62, 98, 138, 176], {}, {
        keepAspect: false, maxStretch: 1.3, zRange: [0.46, 0.82]
      });
      /* 器の縁のハイライト */
      ln(b, 'mouth_hi', 0.88, [[72, 112], [100, 108], [128, 112]],
        PAL.earthLight, 1.5, { material: 'wood', carve: 0.3, opacity: 0.7 });
      return finalize(b, [62.2, 24.4, 137.8, 175.6]);
    }
  });

  /* ==========================================================================
   * 8. 午（象形・単色古文字）
   * Stage 1 BBox: [86.1, 25.0, 113.9, 175.0] 中心 (100.0, 100.0)
   * 極細縦長：中央の握りが細くくびれ、上下の搗き端がふっくら膨らんだ木製の杵（きね）
   * ========================================================================== */
  P.registerChar('午', {
    meta: {
      grade: 2,
      group: 'state',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '中央が細くくびれ、上下の搗き端がふっくら膨らんだ木の杵（きね）の形そのもの'
    },
    build: function () {
      var b = createBuilder('uma_no_kine_');
      shadow(b, 'ground', 100, 170, 20, 4);
      /* 杵の柄（中央が細くくびれる） */
      rib(b, 'pestle_shaft', 0.18, [[100, 44, 8.4], [100, 78, 4.8], [100, 100, 4.4], [100, 122, 4.8], [100, 152, 8.4]],
        PAL.woodMid, PAL.woodDark, 'wood', { strokeWidth: 2.2, maxRadius: 12, textureAngle: 1.57 });
      /* 上端のふっくらした搗き端 */
      poly(b, 'pestle_head_top', 0.26, organicBlob({
        cx: 100, cy: 36, rx: 13.4, ry: 13.6, points: 26, seed: 71,
        harmonics: [{ freq: 3, amp: 0.04, phase: 0.3 }]
      }), PAL.woodLight, PAL.woodMid, 'wood', { strokeWidth: 2.2, maxRadius: 11, textureAngle: 1.57 });
      /* 下端の搗き端 */
      poly(b, 'pestle_head_bottom', 0.3, organicBlob({
        cx: 100, cy: 160, rx: 13.6, ry: 14.4, points: 26, seed: 83,
        harmonics: [{ freq: 3, amp: 0.04, phase: 1.1 }]
      }), PAL.woodLight, PAL.woodMid, 'wood', { strokeWidth: 2.2, maxRadius: 11, textureAngle: 1.57 });
      /* 上下の結束帯（籐巻き） */
      rib(b, 'band_top', 0.4, [[87, 50, 3.4], [100, 52, 3.8], [113, 50, 3.4]],
        PAL.earthMid, PAL.earthDark, 'wood', { strokeWidth: 1.6, maxRadius: 6 });
      rib(b, 'band_bottom', 0.42, [[87, 146, 3.4], [100, 148, 3.8], [113, 146, 3.4]],
        PAL.earthMid, PAL.earthDark, 'wood', { strokeWidth: 1.6, maxRadius: 6 });
      /* 木目とハイライト・陰影 */
      ln(b, 'grain_top', 0.5, [[94, 28], [94, 48]],
        PAL.woodHi, 1.5, { material: 'wood', carve: 0.3 });
      ln(b, 'grain_mid', 0.52, [[97, 62], [97, 140]],
        PAL.woodHi, 1.3, { material: 'wood', carve: 0.3, opacity: 0.7 });
      ln(b, 'grain_bottom', 0.54, [[94, 150], [94, 170]],
        PAL.woodHi, 1.5, { material: 'wood', carve: 0.3 });
      ln(b, 'shade_side', 0.56, [[105, 30], [103, 70]],
        PAL.woodDark, 1.2, { material: 'wood', carve: -0.25, opacity: 0.6 });
      ln(b, 'band_hi', 0.58, [[88, 48], [100, 50], [112, 48]],
        PAL.goldHi, 1.1, { material: 'wood', carve: 0.3, opacity: 0.7 });
      return finalize(b, [86.1, 25.0, 113.9, 175.0]);
    }
  });

  /* ==========================================================================
   * 9. 公（会意・単色古文字）
   * Stage 1 BBox: [58.2, 24.2, 141.8, 175.8] 中心 (100.0, 100.0)
   * 上段に左右へ八の字に開く 2 本の木の通路「八」、下段に共有の広場囲い「口」
   * ========================================================================== */
  P.registerChar('公', {
    meta: {
      grade: 2,
      group: 'state',
      kind: 'compound',
      stage1Label: '甲骨文',
      officialMemo: '上に左右へ八の字に開く通路「八」、下にみんなが集まる共有の広場「口」を置いた字'
    },
    build: function () {
      var b = createBuilder('ko_hito_');
      shadow(b, 'ground', 100, 170, 36, 5);
      /* 上段：左右へ大きく八の字に開く 2 本の木の通路「八」 */
      rib(b, 'hachi_l', 0.16, [[97, 32, 5.6], [80, 44, 5.0], [62, 58, 4.0]],
        PAL.woodMid, PAL.woodDark, 'wood', { strokeWidth: 2.1, maxRadius: 9 });
      rib(b, 'hachi_r', 0.2, [[103, 32, 5.6], [120, 44, 5.0], [138, 58, 4.0]],
        PAL.woodMid, PAL.woodDark, 'wood', { strokeWidth: 2.1, maxRadius: 9 });
      ln(b, 'hachi_hi_l', 0.26, [[94, 30], [76, 42], [60, 54]],
        PAL.woodHi, 1.4, { material: 'wood', carve: 0.3 });
      ln(b, 'hachi_hi_r', 0.28, [[106, 30], [124, 42], [140, 54]],
        PAL.woodHi, 1.4, { material: 'wood', carve: 0.3 });
      /* 分かれ目の結び飾り */
      poly(b, 'hachi_joint', 0.32, circlePolygon(100, 34, 5.4, 18), PAL.gold, PAL.gold2, 'gold',
        { strokeWidth: 1.5, maxRadius: 5 });
      /* 下段：みんなが集まる丸みのある共有の広場囲い「口」 */
      addFittedRig(b, R.mouthVesselRig, 'ko_p_', [58, 80, 142, 176], {}, {
        keepAspect: false, maxStretch: 1.4, zRange: [0.42, 0.82]
      });
      /* 広場の土台 */
      poly(b, 'plaza_ground', 0.86, ellipsePolygon(100, 166, 38, 8, 0, 26), PAL.earthLight, PAL.earthMid, 'wood',
        { strokeWidth: 1.5, maxRadius: 8, inkRole: 'detail', opacity: 0.8 });
      /* 器の縁の光沢 */
      ln(b, 'mouth_rim_hi', 0.9, [[70, 96], [100, 92], [130, 96]],
        PAL.earthLight, 1.5, { material: 'wood', carve: 0.3, opacity: 0.75 });
      return finalize(b, [58.2, 24.2, 141.8, 175.8]);
    }
  });

  /* ==========================================================================
   * 10. 黄（象形・単色古文字・旧字「黃」）
   * Stage 1 BBox: [43.0, 27.5, 163.9, 173.7] 中心 (103.5, 100.6)
   * 正面に立ち両手両脚を広げた人の腰に、光り輝く大きな玉飾り（佩玉）を結びつける
   * ========================================================================== */
  P.registerChar('黄', {
    meta: {
      grade: 2,
      group: 'state',
      kind: 'pictograph',
      stage1Label: '金文',
      officialMemo: '正面に立って手足を広げた人の腰に、光り輝く大きな玉飾り（佩玉）を結びつけた姿'
    },
    build: function () {
      var b = createBuilder('ou_');
      shadow(b, 'ground', 103, 168, 50, 7);
      /* 広げた両腕 */
      rib(b, 'arm_l', 0.16, [[84, 74, 8.0], [64, 58, 6.4], [48, 42, 4.6]],
        PAL.cloth, PAL.cloth2, 'cloth', { strokeWidth: 2.2, maxRadius: 10 });
      rib(b, 'arm_r', 0.2, [[122, 74, 8.0], [142, 58, 6.4], [158, 42, 4.6]],
        PAL.cloth, PAL.cloth2, 'cloth', { strokeWidth: 2.2, maxRadius: 10 });
      /* 広げた両脚と足先 */
      rib(b, 'leg_l', 0.24, [[96, 108, 8.0], [82, 132, 6.4], [70, 158, 5.0]],
        PAL.clothDark, PAL.cloth2, 'cloth', { strokeWidth: 2.2, maxRadius: 10 });
      rib(b, 'leg_r', 0.28, [[110, 108, 8.0], [124, 132, 6.4], [136, 158, 5.0]],
        PAL.clothDark, PAL.cloth2, 'cloth', { strokeWidth: 2.2, maxRadius: 10 });
      rib(b, 'foot_l', 0.32, [[70, 158, 5.0], [62, 164, 4.2], [54, 166, 3.2]],
        PAL.woodDark, PAL.ink, 'cloth', { strokeWidth: 1.8, maxRadius: 7 });
      rib(b, 'foot_r', 0.34, [[136, 158, 5.0], [144, 164, 4.2], [152, 166, 3.2]],
        PAL.woodDark, PAL.ink, 'cloth', { strokeWidth: 1.8, maxRadius: 7 });
      /* 胴体（上衣） */
      var torsoPts = sampleClosedSpline([
        [84, 64], [122, 64], [120, 88], [112, 110], [103, 114], [94, 110], [86, 88]
      ], 4);
      poly(b, 'torso', 0.38, torsoPts, PAL.cloth, PAL.cloth2, 'cloth',
        { strokeWidth: 2.3, maxRadius: 13, textureAngle: 1.57 });
      /* 襟と帯 */
      ln(b, 'collar', 0.44, [[94, 66], [103, 82], [112, 66]],
        PAL.clothTrim, 1.8, { material: 'cloth', carve: 0.3 });
      rib(b, 'sash', 0.46, [[87, 102, 4.0], [103, 105, 4.6], [119, 102, 4.0]],
        PAL.gold, PAL.gold2, 'gold', { strokeWidth: 1.6, maxRadius: 7 });
      /* 頭と結い髪（図鑑調・表情は最小限） */
      poly(b, 'head', 0.5, ellipsePolygon(103, 46, 17, 16, 0, 26), PAL.skin, PAL.skin2, 'skin',
        { strokeWidth: 2.2, maxRadius: 11 });
      poly(b, 'hair', 0.56, sampleClosedSpline([
        [87, 44], [92, 32], [103, 28], [114, 32], [119, 44], [110, 38], [103, 37], [96, 38]
      ], 4), PAL.hair, PAL.hair2, 'hair', { strokeWidth: 1.8, maxRadius: 8 });
      poly(b, 'hair_bun', 0.58, circlePolygon(103, 27, 6.0, 18), PAL.hair, PAL.hair2, 'hair',
        { strokeWidth: 1.6, maxRadius: 6 });
      /* 腰の大きな輝く佩玉（黄色い玉飾り） */
      poly(b, 'pendant_glow', 0.6, ellipsePolygon(103, 102, 30, 28, 0, 30), PAL.goldHi, PAL.gold, 'gold',
        { stroke: null, strokeWidth: 0, opacity: 0.32, inflate: 0.12, maxRadius: 16, inkRole: 'glow' });
      poly(b, 'pendant_body', 0.66, roundedRectPolygon(83, 82, 40, 40, 12, 30), PAL.gold, PAL.gold2, 'gold',
        { strokeWidth: 2.4, maxRadius: 14, textureAngle: 1.57 });
      poly(b, 'pendant_core', 0.72, roundedRectPolygon(91, 90, 24, 24, 8, 26), EXTRA.jade, EXTRA.jade2, 'gold',
        { strokeWidth: 1.6, maxRadius: 9 });
      poly(b, 'pendant_hole', 0.76, ellipsePolygon(103, 102, 5.0, 6.4, 0, 20), EXTRA.inkDark, PAL.inkDeep, 'gold',
        { strokeWidth: 1.0, maxRadius: 4, inkRole: 'detail' });
      /* 玉を結ぶ紐 */
      rib(b, 'cord_l', 0.8, [[90, 104, 2.8], [80, 116, 2.4], [76, 130, 1.8]],
        PAL.clothWarm, PAL.clothWarm2, 'cloth', { strokeWidth: 1.6, maxRadius: 5 });
      rib(b, 'cord_r', 0.82, [[116, 104, 2.8], [126, 116, 2.4], [130, 130, 1.8]],
        PAL.clothWarm, PAL.clothWarm2, 'cloth', { strokeWidth: 1.6, maxRadius: 5 });
      /* 玉の光沢 */
      ln(b, 'pendant_hi', 0.86, [[92, 92], [100, 88], [112, 90]],
        PAL.goldCore, 1.6, { material: 'gold', carve: 0.3 });
      ln(b, 'pendant_hi2', 0.88, [[118, 112], [120, 118]],
        PAL.white, 1.4, { material: 'gold', carve: 0.3, opacity: 0.65 });
      return finalize(b, [43.0, 27.5, 163.9, 173.7]);
    }
  });

  /* ==========================================================================
   * 11. 黒（会意・単色古文字・旧字「黑」）
   * Stage 1 BBox: [52.3, 24.4, 147.7, 175.6] 中心 (100.0, 100.0)
   * 上段に格子枠のついた煙出し窓「囱」と煤、下段に赤々と燃え上がるかまどの炎「火」
   * ========================================================================== */
  P.registerChar('黒', {
    meta: {
      grade: 2,
      group: 'state',
      kind: 'compound',
      stage1Label: '小篆',
      officialMemo: '煙出しの窓「囱」にたまった煤（すす）と、下で赤々と燃えるかまどの炎「火」を合わせた字'
    },
    build: function () {
      var b = createBuilder('kuro_');
      shadow(b, 'ground', 100, 168, 38, 6);
      addKuroArt(b, 'kuro_art_');
      /* かまどの焚き木と炭火 */
      rib(b, 'log_l', 0.88, [[64, 168, 5.0], [86, 160, 5.6], [110, 158, 4.8]],
        PAL.woodDark, PAL.ink, 'wood', { strokeWidth: 2.0, maxRadius: 9 });
      rib(b, 'log_r', 0.9, [[136, 168, 5.0], [114, 160, 5.6], [90, 158, 4.8]],
        EXTRA.lacquerDark, PAL.ink, 'wood', { strokeWidth: 2.0, maxRadius: 9 });
      poly(b, 'log_end_hi', 0.92, ellipsePolygon(64, 168, 4.6, 5.0, 0, 18), PAL.woodHi, PAL.woodMid, 'wood',
        { strokeWidth: 1.2, maxRadius: 4, inkRole: 'detail' });
      poly(b, 'ember_1', 0.94, circlePolygon(88, 162, 4.4, 16), PAL.ember, PAL.ember2, 'ember',
        { strokeWidth: 1.1, maxRadius: 4, inkRole: 'detail' });
      poly(b, 'ember_2', 0.96, circlePolygon(112, 166, 3.8, 16), PAL.flameIn, PAL.ember, 'ember',
        { strokeWidth: 1.0, maxRadius: 4, inkRole: 'detail' });
      return finalize(b, [52.3, 24.4, 147.7, 175.6]);
    }
  });

  /* ==========================================================================
   * 12. 今（会意・単色古文字・横長三角形）
   * Stage 1 BBox: [20.1, 42.6, 179.9, 157.5] 中心 (100.0, 100.0)
   * 口を下へ向けて大きく開いた逆 V 字／傘型の青銅の伏せ鈴・蓋「亼」と、内側下部の横棒「一」
   * ========================================================================== */
  P.registerChar('今', {
    meta: {
      grade: 2,
      group: 'state',
      kind: 'compound',
      stage1Label: '甲骨文',
      officialMemo: '口を下に向けて大きく開いた青銅の伏せ鈴・覆い蓋「亼」の内側に横棒「一」を入れた字'
    },
    build: function () {
      var b = createBuilder('kon_');
      shadow(b, 'ground', 100, 152, 68, 7);
      /* 逆 V 字／傘型の青銅の伏せ鈴・覆い蓋「亼」 */
      rib(b, 'lid_l', 0.2, [[100, 50, 9.0], [62, 98, 7.6], [26, 150, 5.6]],
        EXTRA.bronzeLight, EXTRA.bronzeMid, 'gold', { strokeWidth: 2.4, maxRadius: 14, textureAngle: 2.3 });
      rib(b, 'lid_r', 0.22, [[100, 50, 9.0], [138, 98, 7.6], [174, 150, 5.6]],
        EXTRA.bronzeLight, EXTRA.bronzeMid, 'gold', { strokeWidth: 2.4, maxRadius: 14, textureAngle: 0.85 });
      /* 頂のつまみ */
      poly(b, 'lid_knob', 0.28, ellipsePolygon(100, 46, 10, 8, 0, 22), EXTRA.bronzeMid, EXTRA.bronzeDark, 'gold',
        { strokeWidth: 1.9, maxRadius: 8 });
      /* 蓋の内側の陰影帯 */
      rib(b, 'lid_inner_l', 0.32, [[100, 58, 4.4], [68, 100, 3.8], [40, 142, 2.8]],
        EXTRA.bronzeDark, PAL.ink, 'gold', { strokeWidth: 1.4, maxRadius: 7, opacity: 0.7, inkRole: 'detail' });
      rib(b, 'lid_inner_r', 0.34, [[100, 58, 4.4], [132, 100, 3.8], [160, 142, 2.8]],
        EXTRA.bronzeDark, PAL.ink, 'gold', { strokeWidth: 1.4, maxRadius: 7, opacity: 0.7, inkRole: 'detail' });
      /* 青銅の光沢 */
      ln(b, 'lid_hi_l', 0.38, [[94, 56], [58, 100], [28, 144]],
        EXTRA.bronzeHi, 1.6, { material: 'gold', carve: 0.3 });
      ln(b, 'lid_hi_r', 0.4, [[106, 56], [142, 100], [172, 144]],
        EXTRA.bronzeHi, 1.6, { material: 'gold', carve: 0.3 });
      /* 内側下部に水平に含まれる舌（じつ）／横棒「一」 */
      rib(b, 'tongue_bar', 0.5, [[50, 132, 5.6], [100, 128, 6.4], [150, 132, 5.6]],
        EXTRA.bronzeLight, EXTRA.bronzeDark, 'gold', { strokeWidth: 2.2, maxRadius: 10 });
      /* 吊り下げた舌（ぜつ） */
      rib(b, 'clapper_stem', 0.56, [[100, 60, 4.2], [100, 88, 3.8], [100, 112, 3.4]],
        EXTRA.bronzeMid, EXTRA.bronzeDark, 'gold', { strokeWidth: 1.8, maxRadius: 7 });
      poly(b, 'clapper_bell', 0.62, sampleClosedSpline([
        [100, 104], [112, 118], [110, 134], [100, 140], [90, 134], [88, 118]
      ], 4), EXTRA.bronzeLight, EXTRA.bronzeMid, 'gold', { strokeWidth: 1.9, maxRadius: 9 });
      ln(b, 'clapper_hi', 0.66, [[96, 112], [96, 130]],
        EXTRA.bronzeHi, 1.2, { material: 'gold', carve: 0.3, opacity: 0.7 });
      /* 蓋の縁の鋲 */
      poly(b, 'rivet_l', 0.7, circlePolygon(60, 92, 4.4, 16), PAL.gold, PAL.gold2, 'gold',
        { strokeWidth: 1.3, maxRadius: 4, inkRole: 'detail' });
      poly(b, 'rivet_r', 0.72, circlePolygon(140, 92, 4.4, 16), PAL.gold, PAL.gold2, 'gold',
        { strokeWidth: 1.3, maxRadius: 4, inkRole: 'detail' });
      /* 下端の鈴口の陰影 */
      ln(b, 'rim_shade', 0.74, [[34, 150], [100, 156], [166, 150]],
        EXTRA.bronzeDark, 1.8, { material: 'gold', carve: -0.25, opacity: 0.6 });
      return finalize(b, [20.1, 42.6, 179.9, 157.5]);
    }
  });

  /* ==========================================================================
   * 13. 才（象形・単色古文字）
   * Stage 1 BBox: [62.1, 22.6, 137.9, 177.4] 中心 (100.0, 100.0)
   * 中段に水平に広がる大地の土層を突き破って、下から上へまっすぐ芽生える若芽・標木
   * ========================================================================== */
  P.registerChar('才', {
    meta: {
      grade: 2,
      group: 'state',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '大地の土層を横線で示し、そこを突き破って力強く芽生え伸びる若芽の姿'
    },
    build: function () {
      var b = createBuilder('sai_');
      shadow(b, 'ground', 100, 170, 26, 5);
      /* 中段に水平に広がる大地の土層 */
      poly(b, 'earth_layer', 0.14, organicBlob({
        cx: 100, cy: 100, rx: 38, ry: 13, points: 34, seed: 517,
        harmonics: [{ freq: 3, amp: 0.08, phase: 0.4 }, { freq: 4, amp: 0.05, phase: 1.6 }]
      }), PAL.earthMid, PAL.earthDark, 'wood', { strokeWidth: 2.0, maxRadius: 12, textureAngle: 0 });
      rib(b, 'earth_bar', 0.22, [[66, 100, 5.2], [100, 97, 6.0], [134, 100, 5.2]],
        PAL.earthLight, PAL.earthMid, 'wood', { strokeWidth: 2.0, maxRadius: 9 });
      /* 土層を突き破って伸びる若芽の主軸 */
      rib(b, 'sprout_stem', 0.34, [[100, 168, 5.0], [100, 136, 4.6], [100, 102, 4.4], [100, 68, 5.0], [100, 44, 5.6]],
        PAL.leafMid, PAL.leafMid2, 'foliage', { strokeWidth: 2.2, maxRadius: 10, textureAngle: 1.57 });
      /* 先端の双葉 */
      poly(b, 'leaf_left', 0.5, leafPolygon({ x: 100, y: 42, len: 30, width: 16, angleDeg: 214, bend: 4, steps: 12 }),
        PAL.leafFresh, PAL.leafFresh2, 'foliage', { strokeWidth: 2.0, maxRadius: 9 });
      poly(b, 'leaf_right', 0.54, leafPolygon({ x: 100, y: 42, len: 30, width: 16, angleDeg: -34, bend: -4, steps: 12 }),
        PAL.leafFresh, PAL.leafFresh2, 'foliage', { strokeWidth: 2.0, maxRadius: 9 });
      /* 葉脈 */
      ln(b, 'vein_left', 0.6, [[100, 42], [84, 26]],
        PAL.leafVein, 1.4, { material: 'foliage', carve: 0.3 });
      ln(b, 'vein_right', 0.62, [[100, 42], [116, 26]],
        PAL.leafVein, 1.4, { material: 'foliage', carve: 0.3 });
      /* 中段の小さな芽葉 */
      poly(b, 'bud_leaf', 0.64, leafPolygon({ x: 102, y: 80, len: 16, width: 9, angleDeg: -20, bend: -2, steps: 10 }),
        PAL.leafMid, PAL.leafMid2, 'foliage', { strokeWidth: 1.6, maxRadius: 6 });
      /* 地中の根 */
      rib(b, 'root_l', 0.68, [[100, 142, 4.4], [86, 158, 3.6], [72, 170, 2.6]],
        PAL.woodMid, PAL.woodDark, 'wood', { strokeWidth: 1.8, maxRadius: 7 });
      rib(b, 'root_r', 0.7, [[100, 142, 4.4], [114, 158, 3.6], [128, 170, 2.6]],
        PAL.woodMid, PAL.woodDark, 'wood', { strokeWidth: 1.8, maxRadius: 7 });
      rib(b, 'root_mid', 0.72, [[100, 150, 4.0], [100, 164, 3.4], [100, 174, 2.4]],
        PAL.woodMid, PAL.woodDark, 'wood', { strokeWidth: 1.6, maxRadius: 6 });
      /* 若芽の光沢と土の陰影 */
      ln(b, 'stem_hi', 0.76, [[96, 60], [96, 110], [96, 150]],
        PAL.leafFresh, 1.3, { material: 'foliage', carve: 0.3, opacity: 0.6 });
      ln(b, 'earth_shade', 0.78, [[70, 108], [100, 111], [130, 108]],
        PAL.earthDark, 1.4, { material: 'wood', carve: -0.25, opacity: 0.7 });
      return finalize(b, [62.1, 22.6, 137.9, 177.4]);
    }
  });

  /* ==========================================================================
   * 14. 弱（会意・単色古文字）
   * Stage 1 BBox: [53.3, 24.4, 146.7, 175.6] 中心 (100.0, 100.0)
   * 左右に 2 本並ぶしなやかに曲がる細い弓「弓＋弓」に、柔らかい 3 すじの毛飾り「彡」を添える
   * ========================================================================== */
  P.registerChar('弱', {
    meta: {
      grade: 2,
      group: 'state',
      kind: 'compound',
      stage1Label: '甲骨文',
      officialMemo: 'しなやかに曲がる 2 本の弓に、柔らかい 3 すじの毛飾り「彡」を添えた字'
    },
    build: function () {
      var b = createBuilder('jaku_');
      shadow(b, 'ground', 100, 170, 40, 5);
      /* 左の弓「弓」＋羽根飾り「彡」 */
      addFittedRig(b, R.bowRig, 'jaku_bowl_', [53.3, 26, 79, 174], {}, {
        keepAspect: false, maxStretch: 2.0, zRange: [0.1, 0.56]
      });
      rib(b, 'left_f1', 0.62, [[92, 54, 3.8], [80, 48, 3.2], [68, 44, 2.4]],
        PAL.featherCream, PAL.featherCream2, 'feather', { strokeWidth: 1.7, maxRadius: 6 });
      rib(b, 'left_f2', 0.64, [[94, 74, 3.8], [82, 68, 3.2], [70, 64, 2.4]],
        PAL.featherCream, PAL.featherCream2, 'feather', { strokeWidth: 1.7, maxRadius: 6 });
      rib(b, 'left_f3', 0.66, [[92, 94, 3.8], [80, 88, 3.2], [68, 84, 2.4]],
        PAL.featherCream, PAL.featherCream2, 'feather', { strokeWidth: 1.7, maxRadius: 6 });
      /* 右の弓「弓」＋羽根飾り「彡」 */
      addFittedRig(b, R.bowRig, 'jaku_bowr_', [121, 26, 146.7, 174], {}, {
        keepAspect: false, maxStretch: 2.0, zRange: [0.12, 0.58], flipX: true
      });
      rib(b, 'right_f1', 0.72, [[108, 54, 3.8], [120, 48, 3.2], [132, 44, 2.4]],
        PAL.featherCream, PAL.featherCream2, 'feather', { strokeWidth: 1.7, maxRadius: 6 });
      rib(b, 'right_f2', 0.74, [[106, 74, 3.8], [118, 68, 3.2], [130, 64, 2.4]],
        PAL.featherCream, PAL.featherCream2, 'feather', { strokeWidth: 1.7, maxRadius: 6 });
      rib(b, 'right_f3', 0.76, [[108, 94, 3.8], [120, 88, 3.2], [132, 84, 2.4]],
        PAL.featherCream, PAL.featherCream2, 'feather', { strokeWidth: 1.7, maxRadius: 6 });
      /* ２本の弓の光沢と中央の陰影 */
      ln(b, 'bowl_hi', 0.8, [[64, 44], [58, 100], [64, 154]],
        PAL.woodHi, 1.3, { material: 'wood', carve: 0.3 });
      ln(b, 'bowr_hi', 0.82, [[136, 44], [142, 100], [136, 154]],
        PAL.woodHi, 1.3, { material: 'wood', carve: 0.3 });
      ln(b, 'mid_seam', 0.84, [[100, 40], [100, 100], [100, 160]],
        PAL.earthShadow, 1.2, { material: 'wood', carve: -0.25, opacity: 0.45 });
      return finalize(b, [53.3, 24.4, 146.7, 175.6]);
    }
  });

  /* ==========================================================================
   * 15. 書（形声 2 部品：聿[semantic] ＋ 者[phonetic]）
   * Stage 1 全体: [67.8, 21.7, 134.5, 183.0]
   * semantic[聿]: [67.8, 21.7, 134.5, 151.1] 中心 (101.2, 86.4)
   * phonetic[者]: [74.1, 149.4, 113.1, 183.0] 中心 (93.6, 166.2)
   * ========================================================================== */
  P.registerChar('書', {
    meta: {
      grade: 2,
      group: 'state',
      kind: 'phono',
      stage1Label: '小篆',
      officialMemo: '筆を握り持つ手「聿」と、墨壺の器口に墨を注ぐ音を表す「者」を合わせた字'
    },
    phonoParts: function () {
      /* 意符「聿」：筆を握り持つ手（上 3/4） */
      var semB = createBuilder('sho_s_');
      addFittedRig(semB, R.brushHandRig, 'sho_brs_', [68, 22, 134.5, 151], {}, {
        keepAspect: false, maxStretch: 1.5, zRange: [0.12, 0.82]
      });
      /* 筆先から墨壺へ向かう墨の道 */
      ln(semB, 'ink_trail', 0.86, [[86, 142], [98, 146], [112, 142]],
        PAL.inkDeep, 1.8, { material: 'cloth', carve: 0.2, opacity: 0.6 });
      /* 握る手の袖口の光沢 */
      ln(semB, 'sleeve_hi', 0.88, [[104, 40], [116, 60], [112, 84]],
        PAL.clothLight, 1.3, { material: 'cloth', carve: 0.3, opacity: 0.6 });

      /* 音符「者」：墨壺・器口状の簡略音符（下 1/4・金文骨格） */
      var phoB = createBuilder('sho_p_');
      addFittedRig(phoB, R.mouthVesselRig, 'sho_mth_', [76, 154, 112, 182], {}, {
        keepAspect: false, maxStretch: 1.5, zRange: [0.2, 0.56]
      });
      /* 墨壺の上に落ちる墨の筋 */
      rib(phoB, 'ink_drip', 0.64, [[94, 150, 3.0], [93, 160, 3.6], [94, 168, 2.6]],
        PAL.inkDeep, PAL.inkSoft, 'cloth', { strokeWidth: 1.5, maxRadius: 5 });
      /* 器の縁の光沢と墨の照り */
      ln(phoB, 'vessel_hi', 0.72, [[80, 162], [94, 159], [108, 162]],
        PAL.earthLight, 1.3, { material: 'wood', carve: 0.3, opacity: 0.7 });
      poly(phoB, 'ink_glint', 0.76, ellipsePolygon(88, 170, 4.2, 5.4, 0.2, 18), EXTRA.inkDark, PAL.inkDeep, 'cloth',
        { strokeWidth: 1.0, maxRadius: 4, inkRole: 'detail' });

      return [
        { role: 'semantic', part: '聿', scene: finalize(semB, [67.8, 21.7, 134.5, 151.1], { maxStretch: 1.6 }) },
        { role: 'phonetic', part: '者', scene: finalize(phoB, [74.1, 149.4, 113.1, 183.0], { maxStretch: 1.6 }) }
      ];
    }
  });

  /* ==========================================================================
   * 16. 新（形声 2 部品：斤[semantic] ＋ 亲[phonetic]）
   * Stage 1 全体: [49.5, 24.4, 150.5, 175.6]
   * semantic[斤・右]: [106.0, 32.0, 150.5, 175.4] 中心 (128.3, 103.7)
   * phonetic[亲・左]: [49.5, 24.4, 106.0, 175.6] 中心 (77.8, 100.0)
   * ========================================================================== */
  P.registerChar('新', {
    meta: {
      grade: 2,
      group: 'state',
      kind: 'phono',
      stage1Label: '小篆',
      officialMemo: '左向きの刃と縦柄の手斧「斤」と、上段の刃器「辛」＋下段の若木「木」の「亲（シン）」を合わせた字'
    },
    phonoParts: function () {
      /* 意符「斤」：左向きの刃と縦柄の手斧（右列） */
      var semB = createBuilder('shin_s_');
      addFittedRig(semB, R.axeKinRig, 'shin_axe_', [106, 32, 150.5, 175.4], {}, {
        keepAspect: false, maxStretch: 2.3, zRange: [0.12, 0.8]
      });
      /* 柄の木目と刃先の光沢 */
      ln(semB, 'handle_hi', 0.84, [[130, 50], [132, 100], [128, 150]],
        PAL.woodHi, 1.4, { material: 'wood', carve: 0.3 });
      ln(semB, 'blade_edge', 0.86, [[112, 46], [110, 74]],
        EXTRA.steelLight, 1.3, { material: 'gold', carve: 0.3, opacity: 0.7 });

      /* 音符「亲」：上段の刃器「辛」＋下段の若木「木（榛）」（左列） */
      var phoB = createBuilder('shin_p_');
      addQinArt(phoB, 'shin_qin_');

      return [
        { role: 'semantic', part: '斤', scene: finalize(semB, [106.0, 32.0, 150.5, 175.4], { maxStretch: 1.7 }) },
        { role: 'phonetic', part: '亲', scene: finalize(phoB, [49.5, 24.4, 106.0, 175.6], { maxStretch: 1.8 }) }
      ];
    }
  });

  /* ==========================================================================
   * 17. 親（形声 2 部品：見[semantic] ＋ 亲[phonetic]）
   * Stage 1 全体: [27.8, 24.4, 172.2, 175.6]
   * semantic[見・右]: [105.5, 29.5, 172.2, 175.6] 中心 (138.9, 102.6)
   * phonetic[亲・左]: [27.8, 24.4, 101.3, 173.6] 中心 (64.6, 99.0)
   * ========================================================================== */
  P.registerChar('親', {
    meta: {
      grade: 2,
      group: 'state',
      kind: 'phono',
      stage1Label: '小篆',
      officialMemo: '大きな目「目」の下に左向きにひざまずく人「儿」を合わせた「見」と、刃器「辛」＋若木「木」の「亲（シン）」を合わせた字'
    },
    phonoParts: function () {
      /* 意符「見」：大きな目＋ひざまずく人（右列） */
      var semB = createBuilder('shin_oya_s_');
      /* 大きな目「目」の白目 */
      var eyePts = sampleClosedSpline([
        [108, 62], [122, 44], [140, 38], [158, 44], [171, 62], [158, 80], [140, 86], [122, 80]
      ], 5);
      poly(semB, 'eye_white', 0.16, eyePts, EXTRA.boneLight, EXTRA.boneMid, 'beak',
        { strokeWidth: 2.4, maxRadius: 12, textureAngle: 0 });
      /* 上・下まぶたの厚い縁 */
      rib(semB, 'eyelid_upper', 0.24, [[108, 62, 4.0], [122, 43, 4.6], [140, 37, 4.8], [158, 43, 4.6], [171, 62, 4.0]],
        EXTRA.bronzeMid, EXTRA.bronzeDark, 'gold', { strokeWidth: 1.8, maxRadius: 8, samplesPerSeg: 4 });
      rib(semB, 'eyelid_lower', 0.28, [[110, 64, 3.0], [124, 80, 3.4], [140, 85, 3.6], [156, 80, 3.4], [169, 64, 3.0]],
        EXTRA.bronzeMid, EXTRA.bronzeDark, 'gold', { strokeWidth: 1.6, maxRadius: 7 });
      /* 虹彩と瞳孔・光点 */
      poly(semB, 'iris', 0.36, circlePolygon(140, 62, 17.5, 28), PAL.earthDark, PAL.inkDeep, 'wood',
        { strokeWidth: 1.9, maxRadius: 10 });
      poly(semB, 'pupil', 0.42, circlePolygon(140, 62, 8.6, 22), PAL.inkDeep, PAL.inkDeep, 'wood',
        { strokeWidth: 1.2, maxRadius: 6, inkRole: 'detail' });
      poly(semB, 'eye_glint', 0.46, ellipsePolygon(134, 55, 4.0, 3.2, -0.4, 16), PAL.white, PAL.paper, 'beak',
        { strokeWidth: 0.9, maxRadius: 4, inkRole: 'detail' });
      /* 目の下に左向きにひざまずく人「儿」 */
      addFittedRig(semB, P.rigs.humanSideRig, 'shin_oya_h_', [112, 92, 172, 176], {}, {
        keepAspect: false, maxStretch: 1.5, zRange: [0.42, 0.8]
      });
      /* 目の光沢と眉飾り */
      ln(semB, 'eye_hi', 0.84, [[116, 52], [132, 42], [148, 40]],
        PAL.white, 1.4, { material: 'beak', carve: 0.3, opacity: 0.6 });
      poly(semB, 'brow_jewel', 0.88, ellipsePolygon(139, 32, 6.4, 3.6, 0, 18), PAL.gold, PAL.gold2, 'gold',
        { strokeWidth: 1.3, maxRadius: 4, inkRole: 'detail' });

      /* 音符「亲」：上段の刃器「辛」＋下段の若木「木」（左列） */
      var phoB = createBuilder('shin_oya_p_');
      addQinArt(phoB, 'shin_oya_qin_');

      return [
        { role: 'semantic', part: '見', scene: finalize(semB, [105.5, 29.5, 172.2, 175.6], { maxStretch: 1.7 }) },
        { role: 'phonetic', part: '亲', scene: finalize(phoB, [27.8, 24.4, 101.3, 173.6], { maxStretch: 1.8 }) }
      ];
    }
  });

  /* ==========================================================================
   * 18. 数（形声 2 部品：攵[semantic] ＋ 婁[phonetic]・旧字「數」）
   * Stage 1 全体: [16.0, 14.0, 190.0, 183.9]
   * semantic[攵・右]: [100.0, 18.5, 190.0, 182.0] 中心 (145.0, 100.3)
   * phonetic[婁・左]: [16.0, 14.0, 93.8, 183.9] 中心 (54.9, 99.0)
   * ========================================================================== */
  P.registerChar('数', {
    meta: {
      grade: 2,
      group: 'state',
      kind: 'phono',
      stage1Label: '小篆',
      officialMemo: '算え棒（むち）を握る手「攵」と、頭上に飾り籠を載せてひざまずく女性「婁（ロウ）」を合わせた字'
    },
    phonoParts: function () {
      /* 意符「攵」：算え棒を握る手（右列） */
      var semB = createBuilder('suu_s_');
      addFittedRig(semB, R.strikeHandRig, 'suu_str_', [100, 18.5, 190, 182], {}, {
        keepAspect: false, maxStretch: 1.3, zRange: [0.12, 0.86]
      });
      /* 棒の光沢 */
      ln(semB, 'rod_hi', 0.9, [[148, 40], [158, 100], [146, 160]],
        PAL.woodHi, 1.4, { material: 'wood', carve: 0.3, opacity: 0.7 });

      /* 音符「婁」：頭上に高く組んだ飾り籠 ＋ ひざまずく女性（左列） */
      var phoB = createBuilder('suu_p_');
      /* 飾り籠の枠 */
      poly(phoB, 'basket_outer', 0.14, roundedRectPolygon(24, 14, 66, 50, 12, 30),
        PAL.woodMid, PAL.woodDark, 'wood', { strokeWidth: 2.4, maxRadius: 13 });
      poly(phoB, 'basket_inner', 0.2, roundedRectPolygon(32, 22, 50, 34, 8, 26),
        PAL.earthDark, EXTRA.inkDark, 'wood', { strokeWidth: 1.4, maxRadius: 7, inkRole: 'detail', opacity: 0.92 });
      /* 籠を組む格子棒 */
      rib(phoB, 'basket_bar_h', 0.28, [[30, 39, 3.2], [57, 38, 3.6], [84, 39, 3.2]],
        PAL.woodLight, PAL.woodMid, 'wood', { strokeWidth: 1.6, maxRadius: 6 });
      rib(phoB, 'basket_bar_v1', 0.3, [[44, 20, 3.0], [44, 58, 3.0]],
        PAL.woodLight, PAL.woodMid, 'wood', { strokeWidth: 1.5, maxRadius: 6 });
      rib(phoB, 'basket_bar_v2', 0.32, [[70, 20, 3.0], [70, 58, 3.0]],
        PAL.woodLight, PAL.woodMid, 'wood', { strokeWidth: 1.5, maxRadius: 6 });
      /* 籠の上部の結び飾り */
      rib(phoB, 'basket_knot_l', 0.36, [[54, 14, 3.4], [42, 8, 3.0], [30, 10, 2.2]],
        PAL.clothWarm, PAL.clothWarm2, 'cloth', { strokeWidth: 1.6, maxRadius: 6 });
      rib(phoB, 'basket_knot_r', 0.38, [[60, 14, 3.4], [72, 8, 3.0], [84, 10, 2.2]],
        PAL.clothWarm, PAL.clothWarm2, 'cloth', { strokeWidth: 1.6, maxRadius: 6 });
      /* 籠を支える高坏の柱 */
      rib(phoB, 'basket_post', 0.42, [[57, 62, 4.0], [57, 72, 3.6], [57, 80, 4.4]],
        PAL.woodMid, PAL.woodDark, 'wood', { strokeWidth: 1.8, maxRadius: 7 });
      /* 下段：ひざまずく女性「女」 */
      addFittedRig(phoB, R.womanKneelRig, 'suu_wmn_', [16, 78, 94, 184], {}, {
        keepAspect: false, maxStretch: 1.5, zRange: [0.48, 0.9]
      });
      /* 女性の衣の光沢 */
      ln(phoB, 'robe_hi', 0.94, [[44, 110], [50, 136], [44, 160]],
        PAL.clothLight, 1.3, { material: 'cloth', carve: 0.3, opacity: 0.6 });

      return [
        { role: 'semantic', part: '攵', scene: finalize(semB, [100.0, 18.5, 190.0, 182.0], { maxStretch: 1.6 }) },
        { role: 'phonetic', part: '婁', scene: finalize(phoB, [16.0, 14.0, 93.8, 183.9], { maxStretch: 1.6 }) }
      ];
    }
  });

  /* ==========================================================================
   * 19. 直（会意・単色古文字・甲骨文骨格のため下の L 字枠は描かない）
   * Stage 1 BBox: [43.4, 27.6, 161.2, 176.2] 中心 (102.3, 101.9)
   * 大きく見開いた人間の「目」と、その真上から垂直に立つ基準線・視線棒「丨」
   * ========================================================================== */
  P.registerChar('直', {
    meta: {
      grade: 2,
      group: 'state',
      kind: 'compound',
      stage1Label: '甲骨文',
      officialMemo: '大きく見開いた目の真上から、まっすぐ垂直に基準線「丨」を立てて「まっすぐ」を表した字'
    },
    build: function () {
      var b = createBuilder('choku_');
      shadow(b, 'ground', 102, 170, 44, 6);
      /* 大きく見開いた人間の「目」の白目 */
      var eyeOuter = sampleClosedSpline([
        [46, 128], [62, 112], [100, 104], [138, 112], [158, 128], [138, 148], [100, 156], [62, 148]
      ], 5);
      poly(b, 'eye_white', 0.16, eyeOuter, PAL.paper, EXTRA.boneMid, 'beak',
        { strokeWidth: 2.6, maxRadius: 14, textureAngle: 0 });
      /* 上まぶたの厚い縁 */
      rib(b, 'eyelid_upper', 0.26, [[46, 128, 4.6], [62, 110, 5.6], [100, 102, 6.0], [138, 110, 5.6], [158, 128, 4.6]],
        PAL.woodMid, PAL.woodDark, 'wood', { strokeWidth: 2.2, maxRadius: 11, samplesPerSeg: 4 });
      /* 下まぶたの縁 */
      rib(b, 'eyelid_lower', 0.32, [[48, 132, 3.0], [66, 148, 3.6], [100, 155, 3.8], [134, 148, 3.6], [156, 132, 3.0]],
        PAL.woodLight, PAL.woodMid, 'wood', { strokeWidth: 1.7, maxRadius: 8 });
      /* 虹彩と瞳孔・光点 */
      poly(b, 'iris', 0.42, circlePolygon(100, 130, 21, 30), PAL.earthDark, PAL.inkDeep, 'wood',
        { strokeWidth: 2.0, maxRadius: 11 });
      poly(b, 'pupil', 0.48, circlePolygon(100, 130, 10, 24), PAL.inkDeep, PAL.inkDeep, 'wood',
        { strokeWidth: 1.3, maxRadius: 7, inkRole: 'detail' });
      poly(b, 'eye_glint', 0.54, ellipsePolygon(92, 122, 4.6, 3.4, -0.4, 16), PAL.white, PAL.paper, 'beak',
        { strokeWidth: 0.9, maxRadius: 4, inkRole: 'detail' });
      /* 目頭・目尻のしわ */
      ln(b, 'corner_l', 0.58, [[52, 124], [44, 118]],
        PAL.woodDark, 1.6, { material: 'wood', carve: -0.2 });
      ln(b, 'corner_r', 0.6, [[150, 124], [158, 118]],
        PAL.woodDark, 1.6, { material: 'wood', carve: -0.2 });
      /* 真上から垂直に立つ基準線・視線棒「丨」 */
      rib(b, 'vertical_rod', 0.66, [[100, 32, 5.4], [100, 70, 5.0], [100, 102, 4.4]],
        PAL.woodMid, PAL.woodDark, 'wood', { strokeWidth: 2.2, maxRadius: 10, textureAngle: 1.57 });
      /* 棒の先端の飾り */
      poly(b, 'rod_cap', 0.7, ellipsePolygon(100, 32, 7.4, 6.0, 0, 20), PAL.gold, PAL.gold2, 'gold',
        { strokeWidth: 1.6, maxRadius: 6 });
      ln(b, 'rod_hi', 0.74, [[96, 36], [96, 96]],
        PAL.woodHi, 1.3, { material: 'wood', carve: 0.3 });
      /* 目の下の陰影線と白目の光沢 */
      ln(b, 'below_shade', 0.78, [[66, 158], [100, 163], [134, 158]],
        PAL.earthDark, 1.5, { material: 'wood', carve: -0.25, opacity: 0.55 });
      ln(b, 'eye_hi', 0.8, [[70, 120], [84, 110], [98, 108]],
        PAL.white, 1.3, { material: 'beak', carve: 0.3, opacity: 0.6 });
      return finalize(b, [43.4, 27.6, 161.2, 176.2]);
    }
  });

  /* ==========================================================================
   * 20. 点（形声 2 部品：黑[semantic] ＋ 占[phonetic]・旧字「點」）
   * Stage 1 全体: [46.9, 18.9, 158.0, 181.2]
   * semantic[黑・左列]: [46.9, 23.5, 107.5, 181.2] 中心 (77.2, 102.4)
   * phonetic[占・右列]: [114.0, 18.9, 158.0, 165.5] 中心 (136.0, 92.2)
   * ========================================================================== */
  P.registerChar('点', {
    meta: {
      grade: 2,
      group: 'state',
      kind: 'phono',
      stage1Label: '小篆',
      officialMemo: '煙出し窓「囱」と炎からなる黒い煤の「黑」と、亀甲のひび「卜」＋器「口」の「占（テン）」を合わせた字'
    },
    phonoParts: function () {
      /* 意符「黑」：上段の煙出し窓「囱」＋下段の炎（左列） */
      var semB = createBuilder('ten_s_');
      addKuroArt(semB, 'ten_kuro_');
      /* かまどの焚き木と炭火 */
      rib(semB, 'log_l', 0.88, [[58, 172, 4.4], [80, 164, 5.0], [104, 162, 4.2]],
        PAL.woodDark, PAL.ink, 'wood', { strokeWidth: 1.9, maxRadius: 8 });
      rib(semB, 'log_r', 0.9, [[142, 172, 4.4], [118, 164, 5.0], [96, 162, 4.2]],
        EXTRA.lacquerDark, PAL.ink, 'wood', { strokeWidth: 1.9, maxRadius: 8 });
      poly(semB, 'ember_1', 0.94, circlePolygon(84, 166, 4.0, 16), PAL.ember, PAL.ember2, 'ember',
        { strokeWidth: 1.1, maxRadius: 4, inkRole: 'detail' });
      poly(semB, 'ember_2', 0.96, circlePolygon(112, 170, 3.4, 16), PAL.flameIn, PAL.ember, 'ember',
        { strokeWidth: 1.0, maxRadius: 4, inkRole: 'detail' });

      /* 音符「占」：亀甲のひび「卜」の下に器「口」（右列） */
      var phoB = createBuilder('ten_uo_');
      addFittedRig(phoB, R.divineOracleRig, 'ten_div_', [114, 19, 158, 165.5], { withMouth: true }, {
        keepAspect: false, maxStretch: 2.0, zRange: [0.12, 0.82]
      });
      /* 骨の縁の光沢と器の縁のハイライト */
      ln(phoB, 'bone_hi', 0.86, [[122, 32], [124, 70], [120, 108]],
        PAL.shellLight, 1.4, { material: 'beak', carve: 0.28 });
      ln(phoB, 'mouth_hi', 0.88, [[122, 132], [136, 129], [150, 132]],
        PAL.earthLight, 1.3, { material: 'wood', carve: 0.3, opacity: 0.7 });

      return [
        { role: 'semantic', part: '黑', scene: finalize(semB, [46.9, 23.5, 107.5, 181.2], { maxStretch: 1.7 }) },
        { role: 'phonetic', part: '占', scene: finalize(phoB, [114.0, 18.9, 158.0, 165.5], { maxStretch: 1.7 }) }
      ];
    }
  });

  /* ==========================================================================
   * 21. 頭（形声 2 部品：頁[semantic] ＋ 豆[phonetic]）
   * Stage 1 全体: [49.1, 24.4, 150.9, 175.6]
   * semantic[頁・右]: [95.4, 24.4, 150.9, 175.6] 中心 (123.2, 100.0)
   * phonetic[豆・左上〜中段]: [49.1, 26.1, 96.2, 126.2] 中心 (72.7, 76.2)
   * ========================================================================== */
  P.registerChar('頭', {
    meta: {
      grade: 2,
      group: 'state',
      kind: 'phono',
      stage1Label: '小篆',
      officialMemo: '大きな頭と顔を持つひざまずく人「頁」と、ふた・鉢・高い脚台の高坏の礼器「豆（ズ）」を合わせた字'
    },
    phonoParts: function () {
      /* 意符「頁」：大きな頭部と顔を持つひざまずく人（右列） */
      var semB = createBuilder('tou_s_');
      addFittedRig(semB, R.headPageRig, 'tou_pg_', [95.4, 24.4, 150.9, 175.6], {}, {
        keepAspect: false, maxStretch: 1.8, zRange: [0.12, 0.86]
      });
      /* 頭の光沢と衣のしわ */
      ln(semB, 'head_hi', 0.9, [[104, 40], [102, 62], [108, 80]],
        PAL.skinHi, 1.4, { material: 'skin', carve: 0.3, opacity: 0.6 });
      ln(semB, 'robe_fold', 0.92, [[104, 104], [110, 132], [104, 158]],
        PAL.clothDark, 1.3, { material: 'cloth', carve: -0.25, opacity: 0.6 });

      /* 音符「豆」：ふた・丸い鉢・高い脚台の高坏の礼器（左上〜中段） */
      var phoB = createBuilder('tou_mame_');
      /* 蓋のつまみと笠 */
      poly(phoB, 'lid_knob', 0.16, ellipsePolygon(73, 30, 9, 5.4, 0, 20), PAL.earthLight, PAL.earthMid, 'wood',
        { strokeWidth: 1.7, maxRadius: 6 });
      rib(phoB, 'lid', 0.22, [[52, 48, 4.6], [73, 40, 5.4], [95, 48, 4.6]],
        PAL.earthLight, PAL.earthMid, 'wood', { strokeWidth: 2.0, maxRadius: 9 });
      /* 丸い鉢 */
      var bowlPts = sampleClosedSpline([
        [52, 54], [96, 54], [92, 78], [80, 92], [73, 94], [66, 92], [54, 78]
      ], 4);
      poly(phoB, 'bowl', 0.3, bowlPts, PAL.woodMid, PAL.woodDark, 'wood',
        { strokeWidth: 2.2, maxRadius: 11, textureAngle: 1.57 });
      rib(phoB, 'bowl_rim', 0.38, [[52, 56, 3.8], [73, 52, 4.4], [94, 56, 3.8]],
        PAL.woodLight, PAL.woodMid, 'wood', { strokeWidth: 1.8, maxRadius: 8 });
      ln(phoB, 'bowl_pattern', 0.42, [[60, 66], [73, 70], [86, 66]],
        PAL.gold, 1.6, { material: 'gold', carve: 0.28 });
      /* 高い脚台 */
      rib(phoB, 'stem', 0.48, [[73, 92, 7.4], [73, 104, 5.0], [73, 114, 4.6]],
        PAL.woodMid, PAL.woodDark, 'wood', { strokeWidth: 2.0, maxRadius: 9, textureAngle: 1.57 });
      rib(phoB, 'stem_flare', 0.54, [[73, 112, 4.6], [73, 120, 8.8]],
        PAL.earthLight, PAL.earthMid, 'wood', { strokeWidth: 2.0, maxRadius: 9 });
      poly(phoB, 'foot_base', 0.6, ellipsePolygon(73, 124, 20, 5.6, 0, 24), PAL.earthMid, PAL.earthDark, 'wood',
        { strokeWidth: 2.0, maxRadius: 8 });
      /* 器の光沢 */
      ln(phoB, 'bowl_hi', 0.68, [[60, 62], [58, 74], [64, 84]],
        PAL.earthLight, 1.3, { material: 'wood', carve: 0.3, opacity: 0.7 });
      ln(phoB, 'lid_hi', 0.72, [[58, 44], [73, 36], [88, 44]],
        PAL.earthLight, 1.3, { material: 'wood', carve: 0.3, opacity: 0.65 });

      return [
        { role: 'semantic', part: '頁', scene: finalize(semB, [95.4, 24.4, 150.9, 175.6], { maxStretch: 1.6 }) },
        { role: 'phonetic', part: '豆', scene: finalize(phoB, [49.1, 26.1, 96.2, 126.2], { maxStretch: 1.7 }) }
      ];
    }
  });

  /* ==========================================================================
   * 22. 同（会意・単色古文字）
   * Stage 1 BBox: [60.2, 31.3, 153.0, 156.7] 中心 (106.6, 94.0)
   * 上〜左右を覆う逆 U 字型の木の覆い板・枠「凡」と、その内側下部に収まる器口「口」
   * ========================================================================== */
  P.registerChar('同', {
    meta: {
      grade: 2,
      group: 'state',
      kind: 'compound',
      stage1Label: '甲骨文',
      officialMemo: '上から左右を覆う逆 U 字型の木の覆い板・枠「凡」の内側に、器口「口」を収めた字'
    },
    build: function () {
      var b = createBuilder('dou_');
      shadow(b, 'ground', 106, 150, 42, 6);
      /* 上〜左右を覆う逆 U 字型の木の覆い板・枠「凡」 */
      rib(b, 'frame_arch', 0.16, [[66, 152, 7.0], [64, 96, 7.6], [70, 52, 7.8], [106, 42, 8.2], [142, 52, 7.8], [148, 96, 7.6], [146, 152, 7.0]],
        PAL.woodMid, PAL.woodDark, 'wood', { strokeWidth: 2.4, maxRadius: 14, samplesPerSeg: 5 });
      /* 覆い板の内側の陰影 */
      rib(b, 'frame_shade', 0.24, [[74, 146, 3.6], [72, 96, 4.0], [77, 58, 4.2], [106, 50, 4.4], [135, 58, 4.2], [140, 96, 4.0], [138, 146, 3.6]],
        EXTRA.inkDark, PAL.inkSoft, 'wood', { strokeWidth: 1.4, maxRadius: 8, opacity: 0.55, inkRole: 'detail', samplesPerSeg: 5 });
      /* 木の光沢 */
      ln(b, 'frame_hi', 0.3, [[68, 140], [66, 90], [74, 48]],
        PAL.woodHi, 1.5, { material: 'wood', carve: 0.3 });
      ln(b, 'frame_top_hi', 0.32, [[84, 44], [106, 37], [128, 44]],
        PAL.woodHi, 1.5, { material: 'wood', carve: 0.3 });
      /* 内側下部に収まる器口「口」 */
      addFittedRig(b, R.mouthVesselRig, 'dou_mth_', [82, 78, 132, 146], {}, {
        keepAspect: false, maxStretch: 1.6, zRange: [0.42, 0.8]
      });
      ln(b, 'mouth_hi', 0.86, [[90, 90], [106, 86], [122, 90]],
        PAL.earthLight, 1.4, { material: 'wood', carve: 0.3, opacity: 0.7 });
      /* 枠の柱脚の礎石 */
      poly(b, 'foot_l', 0.9, roundedRectPolygon(58, 150, 18, 10, 4, 20), PAL.stoneMid, PAL.stoneDark, 'wood',
        { strokeWidth: 1.5, maxRadius: 6, inkRole: 'detail' });
      poly(b, 'foot_r', 0.92, roundedRectPolygon(136, 150, 18, 10, 4, 20), PAL.stoneMid, PAL.stoneDark, 'wood',
        { strokeWidth: 1.5, maxRadius: 6, inkRole: 'detail' });
      return finalize(b, [60.2, 31.3, 153.0, 156.7]);
    }
  });

  /* ==========================================================================
   * 23. 内（会意・単色古文字）
   * Stage 1 BBox: [26.7, 29.8, 168.5, 177.2] 中心 (97.6, 103.5)
   * 外側の広い建物の門枠・囲い「冂」の内側中央へ、下向きの楔・三角屋根状の「入」が入り込む
   * ========================================================================== */
  P.registerChar('内', {
    meta: {
      grade: 2,
      group: 'state',
      kind: 'compound',
      stage1Label: '甲骨文',
      officialMemo: '外側の広い建物の門枠・囲い「冂」の内側へ、下向きの楔形の「入」が入り込んだ姿'
    },
    build: function () {
      var b = createBuilder('nai_');
      shadow(b, 'ground', 98, 168, 62, 8);
      /* 外側の広い建物の門枠・囲い「冂」 */
      rib(b, 'gate_arch', 0.16, [[38, 172, 8.4], [36, 104, 9.2], [42, 56, 9.4], [98, 44, 9.6], [154, 56, 9.4], [160, 104, 9.2], [158, 172, 8.4]],
        PAL.woodMid, PAL.woodDark, 'wood', { strokeWidth: 2.5, maxRadius: 16, samplesPerSeg: 5 });
      /* 門枠の内側の陰影 */
      rib(b, 'gate_shade', 0.24, [[49, 164, 4.2], [48, 104, 4.6], [52, 64, 4.8], [98, 54, 5.0], [144, 64, 4.8], [148, 104, 4.6], [147, 164, 4.2]],
        EXTRA.inkDark, PAL.inkSoft, 'wood', { strokeWidth: 1.5, maxRadius: 9, opacity: 0.5, inkRole: 'detail', samplesPerSeg: 5 });
      /* 木の光沢 */
      ln(b, 'gate_hi_l', 0.3, [[40, 156], [38, 100], [46, 52]],
        PAL.woodHi, 1.6, { material: 'wood', carve: 0.3 });
      ln(b, 'gate_hi_r', 0.32, [[156, 156], [158, 100], [150, 52]],
        PAL.woodHi, 1.6, { material: 'wood', carve: 0.3 });
      ln(b, 'gate_hi_top', 0.34, [[70, 48], [98, 38], [126, 48]],
        PAL.woodHi, 1.6, { material: 'wood', carve: 0.3 });
      /* 門の留め金具 */
      poly(b, 'gate_clasp_l', 0.38, roundedRectPolygon(31, 92, 16, 16, 5, 22), PAL.gold, PAL.gold2, 'gold',
        { strokeWidth: 1.6, maxRadius: 6 });
      poly(b, 'gate_clasp_r', 0.4, roundedRectPolygon(150, 92, 16, 16, 5, 22), PAL.gold, PAL.gold2, 'gold',
        { strokeWidth: 1.6, maxRadius: 6 });
      /* 内側中央へ入り込む下向きの楔・三角屋根状の「入」 */
      var wedgePts = sampleClosedSpline([
        [70, 62], [98, 54], [126, 62], [112, 110], [100, 156], [88, 110]
      ], 4);
      poly(b, 'iri_wedge', 0.46, wedgePts, EXTRA.lacquerLight, EXTRA.lacquerMid, 'wood',
        { strokeWidth: 2.4, maxRadius: 13, textureAngle: 1.57 });
      /* 楔の面取りと陰影 */
      rib(b, 'wedge_spine', 0.54, [[98, 62, 3.2], [98, 104, 3.0], [99, 146, 2.4]],
        EXTRA.lacquerDark, PAL.ink, 'wood', { strokeWidth: 1.5, maxRadius: 6, opacity: 0.7, inkRole: 'detail' });
      ln(b, 'wedge_hi', 0.58, [[84, 66], [90, 106], [96, 140]],
        '#f7d7c6', 1.4, { material: 'wood', carve: 0.3, opacity: 0.7 });
      ln(b, 'wedge_shade', 0.6, [[112, 68], [106, 108], [102, 140]],
        EXTRA.lacquerDark, 1.4, { material: 'wood', carve: -0.25, opacity: 0.65 });
      /* 楔の頭の飾り */
      poly(b, 'wedge_cap', 0.64, ellipsePolygon(98, 58, 12, 5.0, 0, 20), PAL.gold, PAL.gold2, 'gold',
        { strokeWidth: 1.5, maxRadius: 6 });
      return finalize(b, [26.7, 29.8, 168.5, 177.2]);
    }
  });

  /* ==========================================================================
   * 24. 半（会意・単色古文字）
   * Stage 1 BBox: [46.8, 16.9, 162.9, 183.7] 中心 (104.9, 100.3)
   * 上段に左右へ切り分ける八の字の 2 片「八」、下段に U 字の立派な 2 本角を立てた正面の牛の頭「牛」
   * ========================================================================== */
  P.registerChar('半', {
    meta: {
      grade: 2,
      group: 'state',
      kind: 'compound',
      stage1Label: '金文',
      officialMemo: '上に左右へ切り分ける「八」、下に 2 本の角を立てた牛の頭を置き、牛をさき分ける意味を表した字'
    },
    build: function () {
      var b = createBuilder('han_');
      shadow(b, 'ground', 104, 176, 50, 7);
      /* 上段：左右へ切り分ける八の字の 2 片「八」 */
      rib(b, 'hachi_l', 0.16, [[98, 26, 6.4], [76, 38, 5.4], [54, 52, 4.2]],
        PAL.woodMid, PAL.woodDark, 'wood', { strokeWidth: 2.2, maxRadius: 10 });
      rib(b, 'hachi_r', 0.2, [[108, 26, 6.4], [130, 38, 5.4], [152, 52, 4.2]],
        PAL.woodMid, PAL.woodDark, 'wood', { strokeWidth: 2.2, maxRadius: 10 });
      ln(b, 'hachi_hi_l', 0.26, [[94, 24], [72, 36], [52, 48]],
        PAL.woodHi, 1.5, { material: 'wood', carve: 0.3 });
      ln(b, 'hachi_hi_r', 0.28, [[112, 24], [134, 36], [154, 48]],
        PAL.woodHi, 1.5, { material: 'wood', carve: 0.3 });
      /* 下段：U 字の立派な 2 本角 */
      rib(b, 'horn_l', 0.34, [[86, 100, 8.0], [60, 86, 8.4], [50, 58, 6.4], [66, 38, 4.2]],
        EXTRA.boneLight, EXTRA.boneMid, 'beak', { strokeWidth: 2.3, maxRadius: 12, capEnd: 'pointed', tipEndLen: 8, samplesPerSeg: 5 });
      rib(b, 'horn_r', 0.38, [[120, 100, 8.0], [146, 86, 8.4], [156, 58, 6.4], [140, 38, 4.2]],
        EXTRA.boneLight, EXTRA.boneMid, 'beak', { strokeWidth: 2.3, maxRadius: 12, capEnd: 'pointed', tipEndLen: 8, samplesPerSeg: 5 });
      /* 角の付け根の横木（角座） */
      rib(b, 'horn_base', 0.44, [[72, 102, 7.0], [103, 98, 7.8], [134, 102, 7.0]],
        PAL.woodMid, PAL.woodDark, 'wood', { strokeWidth: 2.2, maxRadius: 11 });
      /* 耳 */
      poly(b, 'ear_l', 0.48, leafPolygon({ x: 74, y: 116, len: 24, width: 13, angleDeg: 162, bend: 3, steps: 10 }),
        PAL.earthMid, PAL.earthDark, 'wood', { strokeWidth: 1.8, maxRadius: 8 });
      poly(b, 'ear_r', 0.5, leafPolygon({ x: 132, y: 116, len: 24, width: 13, angleDeg: 18, bend: -3, steps: 10 }),
        PAL.earthMid, PAL.earthDark, 'wood', { strokeWidth: 1.8, maxRadius: 8 });
      /* 牛の顔 */
      var facePts = sampleClosedSpline([
        [82, 104], [124, 104], [134, 132], [126, 160], [104, 180], [82, 160], [74, 132]
      ], 4);
      poly(b, 'face', 0.54, facePts, PAL.earthLight, PAL.earthMid, 'wood',
        { strokeWidth: 2.4, maxRadius: 14, textureAngle: 1.57 });
      /* 鼻面（muzzle） */
      poly(b, 'muzzle', 0.6, sampleClosedSpline([
        [90, 150], [104, 146], [118, 150], [116, 170], [104, 176], [92, 170]
      ], 4), EXTRA.boneLight, EXTRA.boneMid, 'beak', { strokeWidth: 2.0, maxRadius: 10 });
      /* 鼻孔 */
      poly(b, 'nostril_l', 0.64, ellipsePolygon(96, 162, 3.2, 4.6, 0.25, 16), PAL.inkDeep, PAL.inkDeep, 'beak',
        { strokeWidth: 1.0, maxRadius: 4, inkRole: 'detail' });
      poly(b, 'nostril_r', 0.66, ellipsePolygon(112, 162, 3.2, 4.6, -0.25, 16), PAL.inkDeep, PAL.inkDeep, 'beak',
        { strokeWidth: 1.0, maxRadius: 4, inkRole: 'detail' });
      /* 目（図鑑調の穏やかな点目） */
      poly(b, 'eye_l', 0.68, ellipsePolygon(90, 128, 4.4, 4.0, 0, 16), PAL.inkDeep, PAL.inkSoft, 'wood',
        { strokeWidth: 1.1, maxRadius: 4, inkRole: 'detail' });
      poly(b, 'eye_r', 0.7, ellipsePolygon(118, 128, 4.4, 4.0, 0, 16), PAL.inkDeep, PAL.inkSoft, 'wood',
        { strokeWidth: 1.1, maxRadius: 4, inkRole: 'detail' });
      /* 額の光沢・頬の陰影・角の光沢 */
      ln(b, 'face_hi', 0.74, [[102, 108], [100, 136]],
        EXTRA.boneLight, 1.5, { material: 'wood', carve: 0.3, opacity: 0.6 });
      ln(b, 'cheek_shade_l', 0.76, [[80, 128], [86, 150], [92, 160]],
        PAL.earthDark, 1.4, { material: 'wood', carve: -0.25, opacity: 0.55 });
      ln(b, 'cheek_shade_r', 0.78, [[126, 128], [120, 150], [114, 160]],
        PAL.earthDark, 1.4, { material: 'wood', carve: -0.25, opacity: 0.55 });
      ln(b, 'horn_hi_l', 0.8, [[80, 92], [58, 78], [54, 54]],
        EXTRA.boneLight, 1.4, { material: 'beak', carve: 0.3, opacity: 0.75 });
      ln(b, 'horn_hi_r', 0.82, [[126, 92], [148, 78], [152, 54]],
        EXTRA.boneLight, 1.4, { material: 'beak', carve: 0.3, opacity: 0.75 });
      return finalize(b, [46.8, 16.9, 162.9, 183.7]);
    }
  });

  /* ==========================================================================
   * 25. 万（象形・単色古文字・旧字「萬」）
   * Stage 1 BBox: [68.6, 24.4, 131.4, 175.5] 中心 (100.0, 100.0)
   * 真上から見たサソリ：上端の一対の大きなハサミ、甲殻の節が重なる胴体と脚、左へ湾曲する毒針の尾
   * ========================================================================== */
  P.registerChar('万', {
    meta: {
      grade: 2,
      group: 'state',
      kind: 'pictograph',
      stage1Label: '甲骨文',
      officialMemo: '真上から見たサソリの姿：上に一対の大きなハサミ、中央に節の重なる胴体と脚、下に湾曲する毒針の尾'
    },
    build: function () {
      var b = createBuilder('man_');
      shadow(b, 'ground', 100, 170, 22, 5);
      /* 上端：左右一対の力強い大きなハサミ */
      rib(b, 'claw_arm_l', 0.16, [[98, 56, 5.0], [86, 46, 4.8], [78, 36, 4.2]],
        EXTRA.shellMid, EXTRA.shellDark, 'gold', { strokeWidth: 1.9, maxRadius: 8 });
      rib(b, 'claw_blade_l1', 0.22, [[80, 38, 4.2], [70, 34, 3.6], [72, 48, 2.6]],
        EXTRA.shellLight, EXTRA.shellMid, 'gold', { strokeWidth: 1.6, maxRadius: 7, capEnd: 'pointed', tipEndLen: 6 });
      rib(b, 'claw_blade_l2', 0.26, [[80, 34, 3.8], [74, 22, 3.2], [86, 28, 2.4]],
        EXTRA.shellMid, EXTRA.shellDark, 'gold', { strokeWidth: 1.6, maxRadius: 6, capEnd: 'pointed', tipEndLen: 5 });
      rib(b, 'claw_arm_r', 0.18, [[102, 56, 5.0], [114, 46, 4.8], [122, 36, 4.2]],
        EXTRA.shellMid, EXTRA.shellDark, 'gold', { strokeWidth: 1.9, maxRadius: 8 });
      rib(b, 'claw_blade_r1', 0.24, [[120, 38, 4.2], [130, 34, 3.6], [128, 48, 2.6]],
        EXTRA.shellLight, EXTRA.shellMid, 'gold', { strokeWidth: 1.6, maxRadius: 7, capEnd: 'pointed', tipEndLen: 6 });
      rib(b, 'claw_blade_r2', 0.28, [[120, 34, 3.8], [126, 22, 3.2], [114, 28, 2.4]],
        EXTRA.shellMid, EXTRA.shellDark, 'gold', { strokeWidth: 1.6, maxRadius: 6, capEnd: 'pointed', tipEndLen: 5 });
      /* 中央：甲殻の節が重なる胴体 */
      poly(b, 'carapace_1', 0.34, ellipsePolygon(100, 72, 15, 13, 0, 24), EXTRA.shellLight, EXTRA.shellMid, 'gold',
        { strokeWidth: 2.1, maxRadius: 10, textureAngle: 1.57 });
      poly(b, 'carapace_2', 0.4, ellipsePolygon(100, 96, 15.6, 12.4, 0, 24), EXTRA.shellLight, EXTRA.shellMid, 'gold',
        { strokeWidth: 2.1, maxRadius: 10, textureAngle: 1.57 });
      poly(b, 'carapace_3', 0.46, ellipsePolygon(100, 118, 13.6, 11.4, 0, 24), EXTRA.shellMid, EXTRA.shellDark, 'gold',
        { strokeWidth: 2.0, maxRadius: 10, textureAngle: 1.57 });
      poly(b, 'carapace_4', 0.52, ellipsePolygon(100, 138, 11.0, 10.4, 0, 24), EXTRA.shellMid, EXTRA.shellDark, 'gold',
        { strokeWidth: 1.9, maxRadius: 9, textureAngle: 1.57 });
      poly(b, 'carapace_5', 0.58, ellipsePolygon(100, 154, 8.0, 8.0, 0, 22), EXTRA.shellDark, PAL.inkDeep, 'gold',
        { strokeWidth: 1.8, maxRadius: 8, textureAngle: 1.57 });
      /* 節の境目と甲殻の光沢 */
      ln(b, 'seg_line_1', 0.62, [[88, 80], [100, 84], [112, 80]],
        EXTRA.shellDark, 1.3, { material: 'gold', carve: -0.25, opacity: 0.6 });
      ln(b, 'seg_line_2', 0.64, [[88, 102], [100, 106], [112, 102]],
        EXTRA.shellDark, 1.3, { material: 'gold', carve: -0.25, opacity: 0.6 });
      ln(b, 'seg_line_3', 0.66, [[90, 124], [100, 127], [110, 124]],
        EXTRA.shellDark, 1.2, { material: 'gold', carve: -0.25, opacity: 0.6 });
      ln(b, 'shell_hi', 0.68, [[92, 66], [90, 92], [92, 114]],
        EXTRA.shellHi, 1.4, { material: 'gold', carve: 0.3, opacity: 0.75 });
      /* 左右の脚（4 対） */
      rib(b, 'leg_l1', 0.3, [[88, 74, 2.8], [78, 76, 2.4], [72, 84, 1.8]],
        EXTRA.shellDark, PAL.inkDeep, 'gold', { strokeWidth: 1.5, maxRadius: 5 });
      rib(b, 'leg_l2', 0.36, [[86, 96, 2.8], [76, 100, 2.4], [70, 110, 1.8]],
        EXTRA.shellDark, PAL.inkDeep, 'gold', { strokeWidth: 1.5, maxRadius: 5 });
      rib(b, 'leg_l3', 0.42, [[88, 118, 2.8], [78, 124, 2.4], [72, 134, 1.8]],
        EXTRA.shellDark, PAL.inkDeep, 'gold', { strokeWidth: 1.5, maxRadius: 5 });
      rib(b, 'leg_l4', 0.48, [[90, 138, 2.6], [82, 146, 2.2], [76, 156, 1.7]],
        EXTRA.shellDark, PAL.inkDeep, 'gold', { strokeWidth: 1.4, maxRadius: 5 });
      rib(b, 'leg_r1', 0.32, [[112, 74, 2.8], [122, 76, 2.4], [128, 84, 1.8]],
        EXTRA.shellDark, PAL.inkDeep, 'gold', { strokeWidth: 1.5, maxRadius: 5 });
      rib(b, 'leg_r2', 0.38, [[114, 96, 2.8], [124, 100, 2.4], [130, 110, 1.8]],
        EXTRA.shellDark, PAL.inkDeep, 'gold', { strokeWidth: 1.5, maxRadius: 5 });
      rib(b, 'leg_r3', 0.44, [[112, 118, 2.8], [122, 124, 2.4], [128, 134, 1.8]],
        EXTRA.shellDark, PAL.inkDeep, 'gold', { strokeWidth: 1.5, maxRadius: 5 });
      rib(b, 'leg_r4', 0.5, [[110, 138, 2.6], [118, 146, 2.2], [124, 156, 1.7]],
        EXTRA.shellDark, PAL.inkDeep, 'gold', { strokeWidth: 1.4, maxRadius: 5 });
      /* 下端：左へくるりと湾曲する毒針の尾 */
      rib(b, 'tail_arc', 0.72, [[100, 158, 4.4], [104, 168, 4.0], [94, 176, 3.4], [82, 172, 2.8], [80, 162, 2.2]],
        EXTRA.shellMid, EXTRA.shellDark, 'gold', { strokeWidth: 1.9, maxRadius: 7 });
      rib(b, 'tail_sting', 0.78, [[80, 162, 2.6], [84, 154, 2.0], [90, 150, 1.2]],
        EXTRA.shellDark, PAL.inkDeep, 'gold', { strokeWidth: 1.6, maxRadius: 5, capEnd: 'pointed', tipEndLen: 5 });
      /* 尾の光沢 */
      ln(b, 'tail_hi', 0.82, [[102, 162], [98, 171], [88, 172]],
        EXTRA.shellHi, 1.2, { material: 'gold', carve: 0.3, opacity: 0.7 });
      return finalize(b, [68.6, 24.4, 131.4, 175.5]);
    }
  });

  /* ==========================================================================
   * 26. 理（形声 2 部品：王(玉)[semantic] ＋ 里[phonetic]）
   * Stage 1 全体: [8.0, 16.0, 189.6, 183.9]
   * semantic[王・左]: [8.0, 30.0, 84.0, 170.0] 中心 (46.0, 100.0)
   * phonetic[里・右]: [86.0, 16.0, 189.6, 183.9] 中心 (137.8, 100.0)
   * ========================================================================== */
  P.registerChar('理', {
    meta: {
      grade: 2,
      group: 'state',
      kind: 'phono',
      stage1Label: '小篆',
      officialMemo: '3 枚の美しい玉を縦紐で貫いた「王（玉）」と、上に田・下に土を重ねた「里（リ）」を合わせた字'
    },
    phonoParts: function () {
      /* 意符「王（玉）」：3 枚の翡翠の玉板を中央の縦紐で貫く（左列） */
      var semB = createBuilder('ri_s_');
      /* 中央の縦紐 */
      rib(semB, 'cord', 0.14, [[46, 34, 3.6], [46, 74, 3.2], [46, 112, 3.2], [46, 166, 3.6]],
        PAL.clothWarm, PAL.clothWarm2, 'cloth', { strokeWidth: 1.8, maxRadius: 7, textureAngle: 1.57 });
      /* 3 枚の翡翠の玉板 */
      var plates = [
        { id: 'jade_top', cy: 56, rx: 30, ry: 17, seed: 311 },
        { id: 'jade_mid', cy: 100, rx: 37, ry: 20, seed: 313 },
        { id: 'jade_bot', cy: 144, rx: 30, ry: 17, seed: 317 }
      ];
      for (var pi = 0; pi < plates.length; pi++) {
        var pl = plates[pi];
        poly(semB, pl.id, 0.24 + pi * 0.1, organicBlob({
          cx: 46, cy: pl.cy, rx: pl.rx, ry: pl.ry, points: 30, seed: pl.seed,
          harmonics: [{ freq: 3, amp: 0.035, phase: 0.5 }, { freq: 4, amp: 0.025, phase: 1.4 }]
        }), EXTRA.jade, EXTRA.jade2, 'gold', { strokeWidth: 2.3, maxRadius: 12, textureAngle: 0 });
        /* 玉板の縁の光沢 */
        ln(semB, pl.id + '_hi', 0.3 + pi * 0.1, [
          [46 - pl.rx * 0.62, pl.cy - pl.ry * 0.45],
          [46 - pl.rx * 0.2, pl.cy - pl.ry * 0.72],
          [46 + pl.rx * 0.25, pl.cy - pl.ry * 0.65]
        ], EXTRA.jadeHi, 1.5, { material: 'gold', carve: 0.3, opacity: 0.85 });
        /* 玉板の中央の孔 */
        poly(semB, pl.id + '_hole', 0.44 + pi * 0.05, ellipsePolygon(46, pl.cy, 5.6, 4.6, 0, 18),
          EXTRA.jadeDeep, PAL.inkDeep, 'gold', { strokeWidth: 1.3, maxRadius: 4, inkRole: 'detail' });
      }
      /* 玉板の地紋 */
      ln(semB, 'jade_pattern1', 0.7, [[26, 98], [34, 92], [40, 96], [34, 102], [26, 98]],
        EXTRA.jadeDeep, 1.1, { material: 'gold', carve: 0.25, opacity: 0.6 });
      ln(semB, 'jade_pattern2', 0.72, [[66, 98], [58, 92], [52, 96], [58, 102], [66, 98]],
        EXTRA.jadeDeep, 1.1, { material: 'gold', carve: 0.25, opacity: 0.6 });
      /* 紐の房飾り */
      rib(semB, 'tassel_l', 0.76, [[40, 34, 3.0], [32, 28, 2.6], [24, 26, 2.0]],
        PAL.clothWarm, PAL.clothWarm2, 'cloth', { strokeWidth: 1.5, maxRadius: 5 });
      rib(semB, 'tassel_r', 0.78, [[52, 34, 3.0], [60, 28, 2.6], [68, 26, 2.0]],
        PAL.clothWarm, PAL.clothWarm2, 'cloth', { strokeWidth: 1.5, maxRadius: 5 });

      /* 音符「里」：上段「田」＋下段「土」（右列全体） */
      var phoB = createBuilder('ri_p_');
      addFittedRig(phoB, R.riceFieldRig, 'ri_ta_', [88, 17, 188, 100], {}, {
        keepAspect: false, maxStretch: 1.8, zRange: [0.12, 0.56]
      });
      addFittedRig(phoB, R.earthMoundRig, 'ri_tsuchi_', [86, 102, 189.6, 184], {}, {
        keepAspect: false, maxStretch: 1.8, zRange: [0.6, 0.92]
      });
      /* 田と土をつなぐ縦の基線 */
      rib(phoB, 'center_line', 0.94, [[138, 26, 4.4], [138, 74, 4.0]],
        PAL.earthLight, PAL.earthMid, 'wood', { strokeWidth: 1.8, maxRadius: 7 });
      /* 土の稜線の光沢 */
      ln(phoB, 'mound_hi', 0.96, [[108, 120], [140, 112], [170, 122]],
        PAL.earthLight, 1.4, { material: 'wood', carve: 0.3, opacity: 0.7 });

      return [
        { role: 'semantic', part: '王', scene: finalize(semB, [8.0, 30.0, 84.0, 170.0], { maxStretch: 1.6 }) },
        { role: 'phonetic', part: '里', scene: finalize(phoB, [86.0, 16.0, 189.6, 183.9], { maxStretch: 1.6 }) }
      ];
    }
  });
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
