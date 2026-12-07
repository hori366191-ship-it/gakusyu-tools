/*
 * 有機反応マップ 2D 構造最適化プロトタイプ（脂肪族コア）— 固定データ
 *
 * 24 物質の完全構造式（type: custom / mode: expanded、全原子に明示座標、
 * 水素もすべて H 原子として明示、h は常に 0）と 25 変換の固定座標を持つ。
 * ノード寸法・グリッド・エッジ経路はここだけで決め、app.js と verify.cjs が
 * 同じ buildMap() を共有する（描画と検証で座標がずれない）。
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.OrgMap2DData = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  /* ------------------------------------------------------------------
   * グリッド（固定座標）
   * ------------------------------------------------------------------ */
  var NODE_W = 192;
  var NODE_H = 132;
  var COL_GAP = 100;   // 列間（ノード右端→次ノード左端）: 100〜116px 目安
  var ROW_GAP = 96;    // 行間（ノード下端→次ノード上端）: 88〜104px 目安
  var COL_X = [];
  var ROW_Y = [];
  (function () {
    var x = 140;
    for (var c = 0; c < 6; c++) { COL_X.push(x); x += NODE_W + COL_GAP; }
    var y = 150;
    for (var r = 0; r < 5; r++) { ROW_Y.push(y); y += NODE_H + ROW_GAP; }
  })();

  var WORLD_W = COL_X[5] + NODE_W / 2 + 64;
  var WORLD_H = ROW_Y[4] + NODE_H / 2 + 52;

  var ISLANDS = [
    { id: 'c3', title: 'C3 系統', x: 12, y: 26, w: 1128, h: 214 },
    { id: 'c2', title: 'C2 系統', x: 12, y: 270, w: 1728, h: 672 },
    { id: 'c1', title: 'C1 系統', x: 12, y: 958, w: 1728, h: 186 }
  ];

  /* ------------------------------------------------------------------
   * 構造式ビルダー
   *   atomsDef: [ [el, x, y, charge?, skipValence?] ... ]
   *   bondsDef: [ [a, b, order?] ... ]
   *   hs:       [ [atomIndex, [角度deg...], radius?] ... ]   ← H を明示原子として追加
   * ------------------------------------------------------------------ */
  function r1(n) { return Math.round(n * 10) / 10; }

  // 局所座標のスケール。SVG は viewBox で自動フィットするので、大きく取るほど
  // 原子ラベル（固定 23px）に対して結合長の余白が増え、重なり感が減る。
  var LOCAL_SCALE = 1.3;

  function mol(atomsDef, bondsDef, hs) {
    var atoms = [];
    var bonds = [];
    atomsDef.forEach(function (a) {
      var atom = { el: a[0], x: a[1], y: a[2], h: 0 };
      if (a[3]) atom.charge = a[3];
      if (a[4]) atom.skipValence = true;
      atoms.push(atom);
    });
    bondsDef.forEach(function (b) {
      bonds.push({ a: b[0], b: b[1], order: b[2] || 1 });
    });
    (hs || []).forEach(function (spec) {
      var idx = spec[0];
      var angles = spec[1];
      var radius = spec[2] == null ? 26 : spec[2];
      var base = atoms[idx];
      angles.forEach(function (deg) {
        var rad = deg * Math.PI / 180;
        atoms.push({ el: 'H', x: r1(base.x + radius * Math.cos(rad)), y: r1(base.y + radius * Math.sin(rad)), h: 0 });
        bonds.push({ a: idx, b: atoms.length - 1, order: 1 });
      });
    });
    atoms.forEach(function (a) { a.x = r1(a.x * LOCAL_SCALE); a.y = r1(a.y * LOCAL_SCALE); });
    return {
      type: 'custom', mode: 'expanded',
      width: r1(168 * LOCAL_SCALE), height: r1(92 * LOCAL_SCALE),
      atoms: atoms, bonds: bonds
    };
  }

  /* ------------------------------------------------------------------
   * 24 物質（完全構造式 = 全原子・全結合を明示）
   * ------------------------------------------------------------------ */
  var SPECS = {};

  // C3
  SPECS.propane = mol(
    [['C', 30, 52], ['C', 66, 52], ['C', 102, 52]],
    [[0, 1], [1, 2]],
    [[0, [180, 120, 240]], [1, [270, 90]], [2, [0, 60, 300]]]
  );
  SPECS.propene = mol(
    [['C', 30, 52], ['C', 66, 52], ['C', 102, 52]],
    [[0, 1, 2], [1, 2]],
    [[0, [150, 210]], [1, [270]], [2, [0, 60, 300]]]
  );
  SPECS['propan-2-ol'] = mol(
    [['C', 28, 56], ['C', 64, 44], ['C', 100, 56], ['O', 64, 14]],
    [[0, 1], [1, 2], [1, 3]],
    [[0, [180, 120, 240]], [1, [90]], [2, [0, 60, 300]], [3, [-20], 24]]
  );
  SPECS.acetone = mol(
    [['C', 28, 56], ['C', 64, 44], ['C', 100, 56], ['O', 64, 12]],
    [[0, 1], [1, 2], [1, 3, 2]],
    [[0, [180, 120, 240]], [2, [0, 60, 300]]]
  );

  // C2 派生（行1）
  SPECS.bromoethene = mol(
    [['C', 52, 52], ['C', 88, 52], ['Br', 122, 52]],
    [[0, 1, 2], [1, 2]],
    [[0, [150, 210]], [1, [270]]]
  );
  SPECS.ethane = mol(
    [['C', 58, 52], ['C', 94, 52]],
    [[0, 1]],
    [[0, [180, 120, 240]], [1, [0, 60, 300]]]
  );
  SPECS['diethyl-ether'] = mol(
    [['C', 20, 58], ['C', 50, 46], ['O', 80, 58], ['C', 110, 46], ['C', 140, 58]],
    [[0, 1], [1, 2], [2, 3], [3, 4]],
    [[0, [180, 120, 240]], [1, [100, 280]], [3, [80, 260]], [4, [0, 60, 300]]]
  );
  SPECS['acetic-anhydride'] = mol(
    [['C', 14, 58], ['C', 44, 46], ['O', 44, 14], ['O', 78, 58], ['C', 112, 46], ['O', 112, 14], ['C', 142, 58]],
    [[0, 1], [1, 2, 2], [1, 3], [3, 4], [4, 5, 2], [4, 6]],
    [[0, [180, 120, 240]], [6, [0, 60, 300]]]
  );

  // C2 主幹（行2）
  SPECS.ethyne = mol(
    [['C', 55, 52], ['C', 91, 52]],
    [[0, 1, 3]],
    [[0, [180]], [1, [0]]]
  );
  SPECS.ethene = mol(
    [['C', 55, 52], ['C', 91, 52]],
    [[0, 1, 2]],
    [[0, [150, 210]], [1, [30, 330]]]
  );
  SPECS.ethanol = mol(
    [['C', 28, 58], ['C', 64, 46], ['O', 94, 58]],
    [[0, 1], [1, 2]],
    [[0, [180, 120, 240]], [1, [90, 270]], [2, [60]]]
  );
  SPECS.ethanal = mol(
    [['C', 28, 58], ['C', 64, 46], ['O', 64, 14], ['H', 90, 46]],
    [[0, 1], [1, 2, 2], [1, 3]],
    [[0, [180, 120, 240]]]
  );
  SPECS['acetic-acid'] = mol(
    [['C', 28, 58], ['C', 64, 46], ['O', 64, 14], ['O', 94, 58]],
    [[0, 1], [1, 2, 2], [1, 3]],
    [[0, [180, 120, 240]], [3, [60]]]
  );
  SPECS['ethyl-acetate'] = mol(
    [['C', 12, 58], ['C', 44, 46], ['O', 44, 14], ['O', 76, 58], ['C', 108, 46], ['C', 138, 58]],
    [[0, 1], [1, 2, 2], [1, 3], [3, 4], [4, 5]],
    [[0, [180, 120, 240]], [4, [80, 260]], [5, [0, 60, 300]]]
  );

  // C2 派生（行3）
  SPECS['1,2-dibromoethane'] = mol(
    [['C', 54, 52], ['C', 90, 52], ['Br', 24, 52], ['Br', 120, 52]],
    [[0, 1], [0, 2], [1, 3]],
    [[0, [270, 90]], [1, [270, 90]]]
  );
  SPECS.bromoethane = mol(
    [['C', 44, 52], ['C', 80, 52], ['Br', 110, 52]],
    [[0, 1], [1, 2]],
    [[0, [180, 120, 240]], [1, [270, 90]]]
  );
  SPECS['sodium-ethoxide'] = mol(
    [['C', 28, 52], ['C', 64, 52], ['O', 94, 52, '-'], ['Na', 140, 22, '+', true]],
    [[0, 1], [1, 2]],
    [[0, [180, 120, 240]], [1, [270, 90]]]
  );
  SPECS['sodium-acetate'] = mol(
    [['C', 28, 58], ['C', 64, 46], ['O', 64, 14], ['O', 94, 58, '-'], ['Na', 140, 20, '+', true]],
    [[0, 1], [1, 2, 2], [1, 3]],
    [[0, [180, 120, 240]]]
  );

  // C1（行4）
  SPECS['sodium-methoxide'] = mol(
    [['C', 40, 52], ['O', 70, 52, '-'], ['Na', 118, 22, '+', true]],
    [[0, 1]],
    [[0, [180, 120, 240]]]
  );
  SPECS.methanol = mol(
    [['C', 50, 52], ['O', 80, 52]],
    [[0, 1]],
    [[0, [180, 120, 240]], [1, [60]]]
  );
  SPECS.formaldehyde = mol(
    [['C', 58, 52], ['O', 58, 20]],
    [[0, 1, 2]],
    [[0, [180, 0]]]
  );
  SPECS['formic-acid'] = mol(
    [['C', 58, 52], ['O', 58, 20], ['O', 90, 52]],
    [[0, 1, 2], [0, 2]],
    [[0, [180]], [2, [60]]]
  );
  SPECS.methane = mol(
    [['C', 70, 50]],
    [],
    [[0, [0, 90, 180, 270]]]
  );
  SPECS.chloromethane = mol(
    [['C', 54, 52], ['Cl', 87, 52]],
    [[0, 1]],
    [[0, [180, 120, 240]]]
  );

  /* ------------------------------------------------------------------
   * 24 物質（配置・表示情報）
   * ------------------------------------------------------------------ */
  var SUBSTANCES = [
    { id: 'propane', name: 'プロパン', formula: 'C3H8', display: 'C₃H₈', tier: 'primary', col: 0, row: 0 },
    { id: 'propene', name: 'プロペン', formula: 'C3H6', display: 'C₃H₆', tier: 'primary', col: 1, row: 0 },
    { id: 'propan-2-ol', name: 'プロパン-2-オール', formula: 'C3H8O', display: 'C₃H₈O', tier: 'primary', col: 2, row: 0 },
    { id: 'acetone', name: 'アセトン', formula: 'C3H6O', display: 'C₃H₆O', tier: 'primary', col: 3, row: 0 },

    { id: 'bromoethene', name: 'ブロモエテン', formula: 'C2H3Br', display: 'C₂H₃Br', tier: 'secondary', col: 0, row: 1 },
    { id: 'ethane', name: 'エタン', formula: 'C2H6', display: 'C₂H₆', tier: 'primary', col: 1, row: 1 },
    { id: 'diethyl-ether', name: 'ジエチルエーテル', formula: 'C4H10O', display: 'C₄H₁₀O', tier: 'secondary', col: 2, row: 1 },
    { id: 'acetic-anhydride', name: '無水酢酸', formula: 'C4H6O3', display: 'C₄H₆O₃', tier: 'primary', col: 4, row: 1 },

    { id: 'ethyne', name: 'アセチレン', formula: 'C2H2', display: 'C₂H₂', tier: 'primary', col: 0, row: 2 },
    { id: 'ethene', name: 'エチレン', formula: 'C2H4', display: 'C₂H₄', tier: 'primary', col: 1, row: 2 },
    { id: 'ethanol', name: 'エタノール', formula: 'C2H6O', display: 'C₂H₆O', tier: 'primary', col: 2, row: 2 },
    { id: 'ethanal', name: 'アセトアルデヒド', formula: 'C2H4O', display: 'C₂H₄O', tier: 'primary', col: 3, row: 2 },
    { id: 'acetic-acid', name: '酢酸', formula: 'C2H4O2', display: 'C₂H₄O₂', tier: 'primary', col: 4, row: 2 },
    { id: 'ethyl-acetate', name: '酢酸エチル', formula: 'C4H8O2', display: 'C₄H₈O₂', tier: 'primary', col: 5, row: 2 },

    { id: '1,2-dibromoethane', name: '1,2-ジブロモエタン', formula: 'C2H4Br2', display: 'C₂H₄Br₂', tier: 'secondary', col: 0, row: 3 },
    { id: 'bromoethane', name: 'ブロモエタン', formula: 'C2H5Br', display: 'C₂H₅Br', tier: 'secondary', col: 1, row: 3 },
    { id: 'sodium-ethoxide', name: 'ナトリウムエトキシド', formula: 'C2H5NaO', display: 'C₂H₅NaO', tier: 'secondary', col: 2, row: 3 },
    { id: 'sodium-acetate', name: '酢酸ナトリウム', formula: 'C2H3NaO2', display: 'C₂H₃NaO₂', tier: 'primary', col: 4, row: 3 },

    { id: 'sodium-methoxide', name: 'ナトリウムメトキシド', formula: 'CH3NaO', display: 'CH₃NaO', tier: 'secondary', col: 0, row: 4 },
    { id: 'methanol', name: 'メタノール', formula: 'CH4O', display: 'CH₄O', tier: 'primary', col: 1, row: 4 },
    { id: 'formaldehyde', name: 'ホルムアルデヒド', formula: 'CH2O', display: 'CH₂O', tier: 'primary', col: 2, row: 4 },
    { id: 'formic-acid', name: 'ギ酸', formula: 'CH2O2', display: 'CH₂O₂', tier: 'primary', col: 3, row: 4 },
    { id: 'methane', name: 'メタン', formula: 'CH4', display: 'CH₄', tier: 'primary', col: 4, row: 4 },
    { id: 'chloromethane', name: 'クロロメタン', formula: 'CH3Cl', display: 'CH₃Cl', tier: 'secondary', col: 5, row: 4 }
  ];

  SUBSTANCES.forEach(function (s) { s.spec = SPECS[s.id]; });

  /* ------------------------------------------------------------------
   * 25 変換
   *   lane: 平行レーン（横エッジは y オフセット、縦エッジは x オフセット）
   *   label: エッジ中点からの相対位置
   *   chip: 相手試薬チップ（ノードへジャンプ）
   * ------------------------------------------------------------------ */
  var REACTIONS = [
    // C3（行0・真横直線 3 本 + 還元の往復レーン）
    { id: 'r01', from: 'propene', to: 'propane', kind: '水素付加', cond: ['＋H₂', '（触媒）'], lane: 0, label: { dx: 0, dy: -44 } },
    { id: 'r02', from: 'propene', to: 'propan-2-ol', kind: '水和', cond: ['＋H₂O', '（酸触媒）'], lane: 0, label: { dx: 0, dy: -44 } },
    { id: 'r03', from: 'propan-2-ol', to: 'acetone', kind: '酸化', cond: ['K₂Cr₂O₇', '等'], lane: -14, label: { dx: 0, dy: -40 } },
    { id: 'r24', from: 'acetone', to: 'propan-2-ol', kind: '還元', cond: ['＋2[H]'], lane: 14, label: { dx: 0, dy: 36 } },

    // C2 主幹（行2・真横直線）
    { id: 'r04', from: 'ethyne', to: 'ethene', kind: '水素付加', cond: ['＋H₂', '（部分還元）'], lane: 0, label: { dx: 0, dy: -44 } },
    { id: 'r05', from: 'ethene', to: 'ethanol', kind: '水和', cond: ['＋H₂O', '（酸触媒）'], lane: -14, label: { dx: 0, dy: -34 } },
    { id: 'r06', from: 'ethanol', to: 'ethene', kind: '分子内脱水', cond: ['濃H₂SO₄', '約170℃'], lane: 14, label: { dx: 0, dy: 46 } },
    { id: 'r07', from: 'ethanol', to: 'ethanal', kind: '酸化', cond: ['CuO', '加熱'], lane: -14, label: { dx: 0, dy: -34 } },
    { id: 'r25', from: 'ethanal', to: 'ethanol', kind: '還元', cond: ['＋2[H]'], lane: 14, label: { dx: 0, dy: 46 } },
    { id: 'r08', from: 'ethanal', to: 'acetic-acid', kind: '酸化', cond: ['KMnO₄', '等'], lane: 0, label: { dx: 0, dy: -44 } },
    { id: 'r09', from: 'acetic-acid', to: 'ethyl-acetate', kind: 'エステル化', cond: ['濃H₂SO₄', '加熱'], lane: -14, label: { dx: 0, dy: -46 }, chip: { id: 'ethanol', label: '＋エタノール', dx: 0, dy: -14 } },
    { id: 'r10', from: 'ethyl-acetate', to: 'acetic-acid', kind: '加水分解', cond: ['NaOH', '→酸'], lane: 14, label: { dx: 0, dy: 52 }, chip: { id: 'ethanol', label: '＋エタノール', dx: 0, dy: 18 } },

    // C2 派生（縦一直線 + 1 回折れ）
    { id: 'r11', from: 'ethyne', to: 'bromoethene', kind: '付加', cond: ['＋HBr'], lane: 0, label: { dx: 46, dy: 0 } },
    { id: 'r12', from: 'ethene', to: 'ethane', kind: '水素付加', cond: ['＋H₂', '（触媒）'], lane: 0, label: { dx: 46, dy: 0 } },
    { id: 'r13', from: 'ethene', to: 'bromoethane', kind: '付加', cond: ['＋HBr'], lane: 0, label: { dx: 46, dy: 0 } },
    { id: 'r14', from: 'ethene', to: '1,2-dibromoethane', kind: '付加', cond: ['＋Br₂'], route: 'bend', label: { dx: -2, dy: -17 } },
    { id: 'r15', from: 'ethanol', to: 'diethyl-ether', kind: '分子間脱水', cond: ['濃H₂SO₄', '約130〜140℃'], lane: 0, label: { dx: 46, dy: 0 } },
    { id: 'r16', from: 'ethanol', to: 'sodium-ethoxide', kind: '金属との反応', cond: ['＋Na'], lane: 0, label: { dx: 46, dy: 0 } },
    { id: 'r17', from: 'acetic-acid', to: 'acetic-anhydride', kind: '脱水縮合', cond: ['P₄O₁₀', '加熱'], lane: 0, label: { dx: 46, dy: 0 } },
    { id: 'r18', from: 'acetic-acid', to: 'sodium-acetate', kind: '中和', cond: ['＋NaOH', 'NaHCO₃'], lane: 0, label: { dx: 46, dy: 0 } },

    // C2 → C1（真下一直線）
    { id: 'r19', from: 'sodium-acetate', to: 'methane', kind: '脱炭酸', cond: ['ソーダ石灰', '・加熱'], lane: 0, label: { dx: 46, dy: 0 } },

    // C1（行4・真横直線）
    { id: 'r20', from: 'methane', to: 'chloromethane', kind: '置換', cond: ['＋Cl₂', '・光'], lane: 0, label: { dx: 0, dy: -44 } },
    { id: 'r21', from: 'methanol', to: 'sodium-methoxide', kind: '金属との反応', cond: ['＋Na'], lane: 0, label: { dx: 0, dy: -44 } },
    { id: 'r22', from: 'methanol', to: 'formaldehyde', kind: '酸化', cond: ['CuO', '加熱'], lane: 0, label: { dx: 0, dy: -44 } },
    { id: 'r23', from: 'formaldehyde', to: 'formic-acid', kind: '酸化', cond: ['KMnO₄', '等'], lane: 0, label: { dx: 0, dy: -44 } }
  ];

  /* ------------------------------------------------------------------
   * 経路（ノード枠の境界点 → 折れ点 → 境界点）
   * ------------------------------------------------------------------ */
  function routePoints(reaction, f, t) {
    if (reaction.route === 'bend') {
      var bx = f.x - 50;
      var by = f.y + f.h / 2;
      var ex = t.x + 56;
      var ey = t.y - t.h / 2;
      return [{ x: bx, y: by }, { x: bx, y: by + 28 }, { x: ex, y: ey }];
    }
    var lane = reaction.lane || 0;
    if (f.row === t.row) {
      var y = f.y + lane;
      var rightward = t.x > f.x;
      var sx = rightward ? f.x + f.w / 2 : f.x - f.w / 2;
      var tx = rightward ? t.x - t.w / 2 : t.x + t.w / 2;
      return [{ x: sx, y: y }, { x: tx, y: y }];
    }
    var x = f.x + lane;
    var downward = t.y > f.y;
    var sy = downward ? f.y + f.h / 2 : f.y - f.h / 2;
    var ty = downward ? t.y - t.h / 2 : t.y + t.h / 2;
    return [{ x: x, y: sy }, { x: x, y: ty }];
  }

  function polylineLength(points) {
    var len = 0;
    for (var i = 1; i < points.length; i++) {
      len += Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
    }
    return len;
  }

  function pointAtDistance(points, distance) {
    var walked = 0;
    for (var i = 1; i < points.length; i++) {
      var a = points[i - 1];
      var b = points[i];
      var seg = Math.hypot(b.x - a.x, b.y - a.y);
      if (walked + seg >= distance) {
        var k = seg === 0 ? 0 : (distance - walked) / seg;
        return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
      }
      walked += seg;
    }
    return points[points.length - 1];
  }

  /* ------------------------------------------------------------------
   * マップ全体（app.js / verify.cjs 共有）
   * ------------------------------------------------------------------ */
  function buildMap() {
    var nodes = SUBSTANCES.map(function (s) {
      return {
        id: s.id, name: s.name, formula: s.formula, display: s.display, tier: s.tier,
        col: s.col, row: s.row, spec: s.spec,
        x: COL_X[s.col], y: ROW_Y[s.row], w: NODE_W, h: NODE_H
      };
    });
    var byId = {};
    nodes.forEach(function (n) { byId[n.id] = n; });

    var edges = REACTIONS.map(function (r) {
      var from = byId[r.from];
      var to = byId[r.to];
      var points = routePoints(r, from, to);
      var length = polylineLength(points);
      var mid = pointAtDistance(points, length / 2);
      var label = {
        x: r1(mid.x + (r.label ? r.label.dx : 0)),
        y: r1(mid.y + (r.label ? r.label.dy : 0)),
        lines: r.cond.slice(),
        side: Math.abs(r.label && r.label.dx || 0) > Math.abs(r.label && r.label.dy || 0) ? 'side' : ((r.label && r.label.dy || 0) < 0 ? 'above' : 'below')
      };
      var chip = r.chip ? { id: r.chip.id, label: r.chip.label, x: r1(mid.x + r.chip.dx), y: r1(mid.y + r.chip.dy) } : null;
      return {
        id: r.id, from: r.from, to: r.to, kind: r.kind, cond: r.cond.slice(),
        points: points, length: length, bends: Math.max(0, points.length - 2),
        label: label, chip: chip,
        secondary: from.tier === 'secondary' || to.tier === 'secondary'
      };
    });

    return {
      nodeW: NODE_W, nodeH: NODE_H, colGap: COL_GAP, rowGap: ROW_GAP,
      colX: COL_X.slice(), rowY: ROW_Y.slice(),
      world: { w: WORLD_W, h: WORLD_H },
      islands: ISLANDS.map(function (i) { return Object.assign({}, i); }),
      nodes: nodes, edges: edges, byId: byId
    };
  }

  /* ------------------------------------------------------------------
   * SVG 名前空間の保証（白紙化を防ぐ）
   * ------------------------------------------------------------------ */
  function ensureXmlns(svg) {
    if (!svg || typeof svg !== 'string') return '';
    return svg.replace(/<svg\b([^>]*)>/, function (m, attrs) {
      if (/\sxmlns\s*=/.test(attrs)) return m;
      return '<svg xmlns="http://www.w3.org/2000/svg"' + attrs + '>';
    });
  }

  return {
    NODE_W: NODE_W, NODE_H: NODE_H, COL_GAP: COL_GAP, ROW_GAP: ROW_GAP,
    COL_X: COL_X, ROW_Y: ROW_Y, WORLD_W: WORLD_W, WORLD_H: WORLD_H,
    ISLANDS: ISLANDS, SUBSTANCES: SUBSTANCES, REACTIONS: REACTIONS,
    buildMap: buildMap, ensureXmlns: ensureXmlns
  };
});
