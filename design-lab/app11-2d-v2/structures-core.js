/*
 * design-lab/app11-2d-v2 — 統一 2D 有機反応マップ 構造式モジュール（前半 43 物質）
 *
 * 島① 脂肪族（26）・島③ 油脂/セッション/二価カルボン酸（9）・島④ 糖類（5）・
 * 島⑤ アミノ酸/ペプチド（3）の完全構造式を、共有描画器
 * （site/shared/organic-structure.js の createRenderer）でそのまま描画できる
 * 形で登録する。すべて type:"custom" / mode:"expanded"、全原子 h:0・全座標明示。
 *
 * 長鎖脂肪酸・油脂は、官能基とグリセリン骨格を完全展開し、炭素鎖の中間だけを
 * label:"(CH₂)ₙ" の省略ノード（skipValence:true）で表す（ユーザー合意ルール）。
 *
 * 末尾の連携: window.RP2DV2_STRUCTURES へマージ登録し、module.exports でも返す。
 * 並列担当の structures-arom-poly.js とは独立（同じマージ規約だけを共有する）。
 */
(function (root, factory) {
  var map = factory();
  if (typeof module === 'object' && module.exports) module.exports = map;
  if (root) {
    root.RP2DV2_STRUCTURES = Object.assign(root.RP2DV2_STRUCTURES || {}, map);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  /* ==================================================================
   * 基本ヘルパー
   * ================================================================== */
  function r1(n) { return Math.round(n * 10) / 10; }
  function toRad(deg) { return deg * Math.PI / 180; }
  function angDist(a, b) {
    var d = Math.abs(a - b) % (Math.PI * 2);
    return Math.min(d, Math.PI * 2 - d);
  }
  function ringCoords(n, cx, cy, r, start) {
    var out = [];
    for (var i = 0; i < n; i++) {
      var a = toRad(start + i * 360 / n);
      out.push({ x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) });
    }
    return out;
  }

  /*
   * Builder: 座標を明示した原子／結合を積み上げる。
   * H と OH は「既存原子・結合方向から衝突しない角度を決めて置く」補助を使うが、
   * 生成される spec は座標がすべて具体値で確定している（描画時に自動配置しない）。
   */
  function Builder() { this.atoms = []; this.bonds = []; }

  Builder.prototype.at = function (el, x, y, extra) {
    var a = { el: el, x: r1(x), y: r1(y), h: 0 };
    if (extra) Object.keys(extra).forEach(function (k) { a[k] = extra[k]; });
    this.atoms.push(a);
    return this.atoms.length - 1;
  };

  Builder.prototype.bond = function (a, b, order, extra) {
    var o = { a: a, b: b, order: order || 1 };
    if (extra) Object.keys(extra).forEach(function (k) { o[k] = extra[k]; });
    this.bonds.push(o);
    return o;
  };

  Builder.prototype.bondAngles = function (i) {
    var self = this;
    var out = [];
    this.bonds.forEach(function (b) {
      var other = b.a === i ? b.b : (b.b === i ? b.a : null);
      if (other == null) return;
      var a = self.atoms[i];
      var o = self.atoms[other];
      out.push(Math.atan2(o.y - a.y, o.x - a.x));
    });
    return out;
  };

  // 基準原子 i から距離 distance の位置を、既存の結合方向と原子の混雑を避けて選ぶ。
  Builder.prototype.pick = function (i, distance, prefDeg, opts) {
    opts = opts || {};
    var a = this.atoms[i];
    var angles = this.bondAngles(i);
    var avoid = opts.avoid || [];
    var need = opts.need || 26;
    var best = null;
    var bestScore = -Infinity;
    for (var d = 0; d < 360; d += 5) {
      var rad = toRad(d);
      var clear = Math.PI;
      var k;
      for (k = 0; k < angles.length; k++) clear = Math.min(clear, angDist(rad, angles[k]));
      for (k = 0; k < avoid.length; k++) clear = Math.min(clear, angDist(rad, avoid[k]));
      var px = a.x + distance * Math.cos(rad);
      var py = a.y + distance * Math.sin(rad);
      var coll = 0;
      for (var j = 0; j < this.atoms.length; j++) {
        if (j === i) continue;
        var o = this.atoms[j];
        var dx = px - o.x, dy = py - o.y;
        var dd = Math.sqrt(dx * dx + dy * dy);
        if (dd < need) coll += 600 + (need - dd) * 60;
      }
      var pref = Math.cos(rad - toRad(prefDeg));
      // 指定方向を優先しつつ、既存結合方向との角度差と原子の混雑で補正する。
      var score = Math.min(clear, Math.PI * 0.9) * 45 + (pref + 1) * 95 - coll;
      if (score > bestScore) { bestScore = score; best = { deg: d, x: px, y: py }; }
    }
    return best;
  };

  Builder.prototype.h = function (i, prefDeg, distance) {
    var p = this.pick(i, distance || 34, prefDeg);
    var h = this.at('H', p.x, p.y);
    this.bond(i, h);
    return h;
  };

  Builder.prototype.oh = function (i, prefDeg, rO, rH) {
    var p = this.pick(i, rO || 38, prefDeg);
    var o = this.at('O', p.x, p.y);
    this.bond(i, o);
    var q = this.pick(o, rH || 32, p.deg);
    var hh = this.at('H', q.x, q.y);
    this.bond(o, hh);
    return { o: o, h: hh };
  };

  Builder.prototype.spec = function (extra) {
    var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    this.atoms.forEach(function (a) {
      minX = Math.min(minX, a.x); maxX = Math.max(maxX, a.x);
      minY = Math.min(minY, a.y); maxY = Math.max(maxY, a.y);
    });
    var s = {
      type: 'custom',
      mode: 'expanded',
      width: r1(maxX - minX + 70),
      height: r1(maxY - minY + 70),
      atoms: this.atoms,
      bonds: this.bonds
    };
    if (extra) Object.keys(extra).forEach(function (k) { s[k] = extra[k]; });
    return s;
  };

  var OUT = {};
  function reg(id, formula, structure) {
    OUT[id] = { formula: formula, structure: structure };
  }

  /* ==================================================================
   * 1. 島① 脂肪族基本 24 物質 — design-lab/app11-2d-core/data.js から流用
   *    （data.js の mol() と同じ規則。座標・原子・結合はそのまま）
   * ================================================================== */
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

  // C3
  var S = {};
  S.propane = mol(
    [['C', 30, 52], ['C', 66, 52], ['C', 102, 52]],
    [[0, 1], [1, 2]],
    [[0, [180, 120, 240]], [1, [270, 90]], [2, [0, 60, 300]]]
  );
  S.propene = mol(
    [['C', 30, 52], ['C', 66, 52], ['C', 102, 52]],
    [[0, 1, 2], [1, 2]],
    [[0, [150, 210]], [1, [270]], [2, [0, 60, 300]]]
  );
  S['propan-2-ol'] = mol(
    [['C', 28, 56], ['C', 64, 44], ['C', 100, 56], ['O', 64, 14]],
    [[0, 1], [1, 2], [1, 3]],
    [[0, [180, 120, 240]], [1, [90]], [2, [0, 60, 300]], [3, [-20], 24]]
  );
  S.acetone = mol(
    [['C', 28, 56], ['C', 64, 44], ['C', 100, 56], ['O', 64, 12]],
    [[0, 1], [1, 2], [1, 3, 2]],
    [[0, [180, 120, 240]], [2, [0, 60, 300]]]
  );

  // C2 派生（行1）
  S.bromoethene = mol(
    [['C', 52, 52], ['C', 88, 52], ['Br', 122, 52]],
    [[0, 1, 2], [1, 2]],
    [[0, [150, 210]], [1, [270]]]
  );
  S.ethane = mol(
    [['C', 58, 52], ['C', 94, 52]],
    [[0, 1]],
    [[0, [180, 120, 240]], [1, [0, 60, 300]]]
  );
  S['diethyl-ether'] = mol(
    [['C', 20, 58], ['C', 50, 46], ['O', 80, 58], ['C', 110, 46], ['C', 140, 58]],
    [[0, 1], [1, 2], [2, 3], [3, 4]],
    [[0, [180, 120, 240]], [1, [100, 280]], [3, [80, 260]], [4, [0, 60, 300]]]
  );
  S['acetic-anhydride'] = mol(
    [['C', 14, 58], ['C', 44, 46], ['O', 44, 14], ['O', 78, 58], ['C', 112, 46], ['O', 112, 14], ['C', 142, 58]],
    [[0, 1], [1, 2, 2], [1, 3], [3, 4], [4, 5, 2], [4, 6]],
    [[0, [180, 120, 240]], [6, [0, 60, 300]]]
  );

  // C2 主幹（行2）
  S.ethyne = mol(
    [['C', 55, 52], ['C', 91, 52]],
    [[0, 1, 3]],
    [[0, [180]], [1, [0]]]
  );
  S.ethene = mol(
    [['C', 55, 52], ['C', 91, 52]],
    [[0, 1, 2]],
    [[0, [150, 210]], [1, [30, 330]]]
  );
  S.ethanol = mol(
    [['C', 28, 58], ['C', 64, 46], ['O', 94, 58]],
    [[0, 1], [1, 2]],
    [[0, [180, 120, 240]], [1, [90, 270]], [2, [60]]]
  );
  S.ethanal = mol(
    [['C', 28, 58], ['C', 64, 46], ['O', 64, 14], ['H', 90, 46]],
    [[0, 1], [1, 2, 2], [1, 3]],
    [[0, [180, 120, 240]]]
  );
  S['acetic-acid'] = mol(
    [['C', 28, 58], ['C', 64, 46], ['O', 64, 14], ['O', 94, 58]],
    [[0, 1], [1, 2, 2], [1, 3]],
    [[0, [180, 120, 240]], [3, [60]]]
  );
  S['ethyl-acetate'] = mol(
    [['C', 12, 58], ['C', 44, 46], ['O', 44, 14], ['O', 76, 58], ['C', 108, 46], ['C', 138, 58]],
    [[0, 1], [1, 2, 2], [1, 3], [3, 4], [4, 5]],
    [[0, [180, 120, 240]], [4, [80, 260]], [5, [0, 60, 300]]]
  );

  // C2 派生（行3）
  S['1,2-dibromoethane'] = mol(
    [['C', 54, 52], ['C', 90, 52], ['Br', 24, 52], ['Br', 120, 52]],
    [[0, 1], [0, 2], [1, 3]],
    [[0, [270, 90]], [1, [270, 90]]]
  );
  S.bromoethane = mol(
    [['C', 44, 52], ['C', 80, 52], ['Br', 110, 52]],
    [[0, 1], [1, 2]],
    [[0, [180, 120, 240]], [1, [270, 90]]]
  );
  S['sodium-ethoxide'] = mol(
    [['C', 28, 52], ['C', 64, 52], ['O', 94, 52, '-'], ['Na', 140, 22, '+', true]],
    [[0, 1], [1, 2]],
    [[0, [180, 120, 240]], [1, [270, 90]]]
  );
  S['sodium-acetate'] = mol(
    [['C', 28, 58], ['C', 64, 46], ['O', 64, 14], ['O', 94, 58, '-'], ['Na', 140, 20, '+', true]],
    [[0, 1], [1, 2, 2], [1, 3]],
    [[0, [180, 120, 240]]]
  );

  // C1（行4）
  S['sodium-methoxide'] = mol(
    [['C', 40, 52], ['O', 70, 52, '-'], ['Na', 118, 22, '+', true]],
    [[0, 1]],
    [[0, [180, 120, 240]]]
  );
  S.methanol = mol(
    [['C', 50, 52], ['O', 80, 52]],
    [[0, 1]],
    [[0, [180, 120, 240]], [1, [60]]]
  );
  S.formaldehyde = mol(
    [['C', 58, 52], ['O', 58, 20]],
    [[0, 1, 2]],
    [[0, [180, 0]]]
  );
  S['formic-acid'] = mol(
    [['C', 58, 52], ['O', 58, 20], ['O', 90, 52]],
    [[0, 1, 2], [0, 2]],
    [[0, [180]], [2, [60]]]
  );
  S.methane = mol(
    [['C', 70, 50]],
    [],
    [[0, [0, 90, 180, 270]]]
  );
  S.chloromethane = mol(
    [['C', 54, 52], ['Cl', 87, 52]],
    [[0, 1]],
    [[0, [180, 120, 240]]]
  );

  reg('propane', 'C3H8', S.propane);
  reg('propene', 'C3H6', S.propene);
  reg('propan-2-ol', 'C3H8O', S['propan-2-ol']);
  reg('acetone', 'C3H6O', S.acetone);
  reg('bromoethene', 'C2H3Br', S.bromoethene);
  reg('ethane', 'C2H6', S.ethane);
  reg('diethyl-ether', 'C4H10O', S['diethyl-ether']);
  reg('acetic-anhydride', 'C4H6O3', S['acetic-anhydride']);
  reg('ethyne', 'C2H2', S.ethyne);
  reg('ethene', 'C2H4', S.ethene);
  reg('ethanol', 'C2H6O', S.ethanol);
  reg('ethanal', 'C2H4O', S.ethanal);
  reg('acetic-acid', 'C2H4O2', S['acetic-acid']);
  reg('ethyl-acetate', 'C4H8O2', S['ethyl-acetate']);
  reg('1,2-dibromoethane', 'C2H4Br2', S['1,2-dibromoethane']);
  reg('bromoethane', 'C2H5Br', S.bromoethane);
  reg('sodium-ethoxide', 'C2H5NaO', S['sodium-ethoxide']);
  reg('sodium-acetate', 'C2H3NaO2', S['sodium-acetate']);
  reg('sodium-methoxide', 'CH3NaO', S['sodium-methoxide']);
  reg('methanol', 'CH4O', S.methanol);
  reg('formaldehyde', 'CH2O', S.formaldehyde);
  reg('formic-acid', 'CH2O2', S['formic-acid']);
  reg('methane', 'CH4', S.methane);
  reg('chloromethane', 'CH3Cl', S.chloromethane);

  /* ==================================================================
   * 2. 島① 金属アセチリド（新規 2 物質・全原子展開）
   * ================================================================== */
  (function () {
    ['silver-acetylide', 'copper-i-acetylide'].forEach(function (id) {
      var metal = id === 'silver-acetylide' ? 'Ag' : 'Cu';
      var b = new Builder();
      var m1 = b.at(metal, 0, 0, { skipValence: true });
      var c1 = b.at('C', 48, 0);
      var c2 = b.at('C', 96, 0);
      var m2 = b.at(metal, 144, 0, { skipValence: true });
      b.bond(m1, c1);
      b.bond(c1, c2, 3);
      b.bond(c2, m2);
      reg(id, 'C2' + metal + '2', b.spec());
    });
  })();

  /* ==================================================================
   * 3. 島③ 油脂・セッケン・二価カルボン酸（9）
   * ================================================================== */

  // グリセリン C3H8O3（全原子展開）
  (function () {
    var b = new Builder();
    var c1 = b.at('C', -60, 0);
    var c2 = b.at('C', 0, 0);
    var c3 = b.at('C', 60, 0);
    b.bond(c1, c2); b.bond(c2, c3);
    b.oh(c1, 180, 44, 42);
    b.oh(c3, 0, 44, 42);
    b.oh(c2, 270, 52, 44);
    b.h(c1, 270, 42); b.h(c1, 90, 42);
    b.h(c3, 270, 42); b.h(c3, 90, 42);
    b.h(c2, 90, 42);
    reg('glycerol', 'C3H8O3', b.spec());
  })();

  // マレイン酸 C4H4O4（シス型・全原子展開）
  (function () {
    var b = new Builder();
    var c2 = b.at('C', 0, 0);
    var c3 = b.at('C', 60, 0);
    b.bond(c2, c3, 2);
    var c1 = b.at('C', -25, 43);
    var c4 = b.at('C', 85, 43);
    b.bond(c2, c1); b.bond(c3, c4);
    var o1 = b.at('O', 0, 81);      // C1 の C=O
    b.bond(c1, o1, 2);
    var o2 = b.at('O', -69, 43);
    b.bond(c1, o2);
    b.bond(o2, b.at('H', -113, 43));
    var o3 = b.at('O', 60, 81);     // C4 の C=O
    b.bond(c4, o3, 2);
    var o4 = b.at('O', 129, 43);
    b.bond(c4, o4);
    b.bond(o4, b.at('H', 173, 43));
    b.bond(c2, b.at('H', -25, -43));
    b.bond(c3, b.at('H', 85, -43));
    reg('maleic-acid', 'C4H4O4', b.spec());
  })();

  // 無水マレイン酸 C4H2O3（5員環・全原子展開）
  (function () {
    var b = new Builder();
    var cx = 40, cy = 65, r = 60;
    var center = { x: cx, y: cy };
    var v = ringCoords(5, cx, cy, r, -90);   // 0:C1 1:C2 2:C3 3:C4 4:O5
    var c1 = b.at('C', v[0].x, v[0].y);
    var c2 = b.at('C', v[1].x, v[1].y);
    var c3 = b.at('C', v[2].x, v[2].y);
    var c4 = b.at('C', v[3].x, v[3].y);
    var o5 = b.at('O', v[4].x, v[4].y);
    b.bond(c1, c2, 1, { ring: true, ringCenter: center });
    b.bond(c2, c3, 2, { ring: true, ringCenter: center });
    b.bond(c3, c4, 1, { ring: true, ringCenter: center });
    b.bond(c4, o5, 1, { ring: true, ringCenter: center });
    b.bond(o5, c1, 1, { ring: true, ringCenter: center });
    b.bond(c1, b.at('O', 40, -47), 2);       // C1 の C=O（外側）
    b.bond(c4, b.at('O', -24, 154), 2);      // C4 の C=O（外側）
    var pc2 = b.pick(c2, 48, -18);
    b.bond(c2, b.at('H', pc2.x, pc2.y));
    var pc3 = b.pick(c3, 48, 54);
    b.bond(c3, b.at('H', pc3.x, pc3.y));
    reg('maleic-anhydride', 'C4H2O3', b.spec());
  })();

  // 長鎖脂肪酸・油脂の共通ビルダー
  function fattyChain(label, opts) {
    // CH₃—(CH₂)ₙ—C(=O)—O(H / −)      （末端メチルとカルボキシルは完全展開）
    var o = opts || {};
    var b = new Builder();
    var c1 = b.at('C', 0, 0);
    b.h(c1, 180, 42); b.h(c1, 270, 42); b.h(c1, 90, 42);
    var a = b.at('C', 62, 0, { label: label, skipValence: true });
    b.bond(c1, a);
    var cc = b.at('C', 132, 0);
    b.bond(a, cc);
    b.bond(cc, b.at('O', 132, -52), 2);
    var ox = b.at('O', 182, 0, o.charge ? { charge: o.charge } : null);
    b.bond(cc, ox);
    if (!o.ion) b.bond(ox, b.at('H', 226, 0));
    if (o.counter) {
      b.at(o.counter, 218, -44, { charge: '+', skipValence: true });
    }
    return b;
  }

  reg('stearic-acid', 'C18H36O2', fattyChain('(CH₂)₁₆').spec());
  reg('sodium-stearate', 'C18H35NaO2', fattyChain('(CH₂)₁₆', { ion: true, charge: '-', counter: 'Na' }).spec());

  // オレイン酸系（二重結合の H—C=C—H とカルボキシルを完全展開）
  function oleicChain(opts) {
    var o = opts || {};
    var b = new Builder();
    var c1 = b.at('C', 0, 0);
    b.h(c1, 180, 42); b.h(c1, 270, 42); b.h(c1, 90, 42);
    var a1 = b.at('C', 64, 0, { label: '(CH₂)₇', skipValence: true });
    b.bond(c1, a1);
    var c2 = b.at('C', 132, 0);
    b.bond(a1, c2);
    var c3 = b.at('C', 194, 0);
    b.bond(c2, c3, 2);
    b.bond(c2, b.at('H', 132, -48));
    b.bond(c3, b.at('H', 194, -48));
    var a2 = b.at('C', 262, 0, { label: '(CH₂)₇', skipValence: true });
    b.bond(c3, a2);
    var cc = b.at('C', 332, 0);
    b.bond(a2, cc);
    b.bond(cc, b.at('O', 332, -52), 2);
    var ox = b.at('O', 382, 0, o.charge ? { charge: o.charge } : null);
    b.bond(cc, ox);
    if (!o.ion) b.bond(ox, b.at('H', 426, 0));
    if (o.counter) b.at(o.counter, 418, -44, { charge: '+', skipValence: true });
    return b;
  }

  reg('oleic-acid', 'C18H34O2', oleicChain().spec());
  reg('sodium-oleate', 'C18H33NaO2', oleicChain({ ion: true, charge: '-', counter: 'Na' }).spec());

  // トリグリセリド（グリセリン骨格＋エステルは完全展開、右端鎖は省略ノード）
  function triglyceride(label) {
    var b = new Builder();
    var rows = [0, 110, 220];
    var g = [];
    var i;
    for (i = 0; i < 3; i++) g.push(b.at('C', 0, rows[i]));
    b.bond(g[0], g[1]);
    b.bond(g[1], g[2]);
    b.h(g[0], 270, 42); b.h(g[0], 180, 42);
    b.h(g[1], 180, 42);
    b.h(g[2], 180, 42); b.h(g[2], 90, 42);
    var chainX = label.length > 12 ? 292 : 198;
    for (i = 0; i < 3; i++) {
      var oe = b.at('O', 52, rows[i]);
      var cc = b.at('C', 104, rows[i]);
      var ox = b.at('O', 104, i === 0 ? rows[i] - 52 : rows[i] + 52);
      var an = b.at('C', chainX, rows[i], { label: label, skipValence: true });
      b.bond(g[i], oe);
      b.bond(oe, cc);
      b.bond(cc, ox, 2);
      b.bond(cc, an);
    }
    return b;
  }

  reg('tristearin', 'C57H110O6', triglyceride('(CH₂)₁₆CH₃').spec());
  reg('triolein', 'C57H104O6', triglyceride('(CH₂)₇CH=CH(CH₂)₇CH₃').spec());

  /* ==================================================================
   * 4. 島④ 糖類（5）— 6員環/5員環の全 C・O・H と —O—H を展開
   * ================================================================== */

  // ピラノース環（C1..C5 + 環内 O5）。roles は各炭素の置換基指示。
  function pyranose(cfg) {
    var b = new Builder();
    var verts = ringCoords(6, cfg.cx, cfg.cy, cfg.r, cfg.start);
    var C = [];
    var i;
    for (i = 0; i < 5; i++) C.push(b.at('C', verts[i].x, verts[i].y));
    var o5 = b.at('O', verts[5].x, verts[5].y);
    for (i = 0; i < 4; i++) b.bond(C[i], C[i + 1]);
    b.bond(C[4], o5);
    b.bond(o5, C[0]);
    var roof = cfg.ro || 38;
    var rh = cfg.rh || 32;
    var rc6 = cfg.rc6 || 42;
    var radial = [];
    for (i = 0; i < 5; i++) {
      radial.push(Math.atan2(verts[i].y - cfg.cy, verts[i].x - cfg.cx) * 180 / Math.PI);
    }
    for (i = 0; i < 5; i++) {
      var role = cfg.roles[i] || {};
      if (role.oh != null) b.oh(C[i], radial[i] + role.oh, roof, rh);
      if (role.ch2oh != null) {
        var p = b.pick(C[i], rc6, radial[i] + role.ch2oh);
        var c6 = b.at('C', p.x, p.y);
        b.bond(C[i], c6);
        b.oh(c6, radial[i] + role.ch2oh, roof - 4, rh - 2);
        b.h(c6, radial[i] + role.ch2oh - 64, rh + 4);
        b.h(c6, radial[i] + role.ch2oh + 64, rh + 4);
      }
      if (role.h != null) b.h(C[i], radial[i] + role.h, rh + 2);
    }
    return { b: b, C: C, o5: o5, verts: verts };
  }

  // フラノース環（C2..C5 + 環内 O5）。v0=C2。
  function furanose(cfg) {
    var b = new Builder();
    var verts = ringCoords(5, cfg.cx, cfg.cy, cfg.r, cfg.start);
    var C = [];
    var i;
    for (i = 0; i < 4; i++) C.push(b.at('C', verts[i].x, verts[i].y));
    var o5 = b.at('O', verts[4].x, verts[4].y);
    for (i = 0; i < 3; i++) b.bond(C[i], C[i + 1]);
    b.bond(C[3], o5);
    b.bond(o5, C[0]);
    var roof = cfg.ro || 34;
    var rh = cfg.rh || 30;
    var rc6 = cfg.rc6 || 40;
    var radial = [];
    for (i = 0; i < 4; i++) {
      radial.push(Math.atan2(verts[i].y - cfg.cy, verts[i].x - cfg.cx) * 180 / Math.PI);
    }
    for (i = 0; i < 4; i++) {
      var role = cfg.roles[i] || {};
      if (role.oh != null) b.oh(C[i], radial[i] + role.oh, roof, rh);
      if (role.ch2oh != null) {
        var p = b.pick(C[i], rc6, radial[i] + role.ch2oh);
        var c6 = b.at('C', p.x, p.y);
        b.bond(C[i], c6);
        b.oh(c6, radial[i] + role.ch2oh, roof - 2, rh - 2);
        b.h(c6, radial[i] + role.ch2oh - 62, rh + 4);
        b.h(c6, radial[i] + role.ch2oh + 62, rh + 4);
      }
      if (role.h != null) b.h(C[i], radial[i] + role.h, rh + 2);
    }
    return { b: b, C: C, o5: o5, verts: verts };
  }

  function pyranoseRoles(c1, c4) {
    return [
      { oh: c1 === 'link' ? null : 0, h: -62 },
      { oh: 0, h: -76 },
      { oh: 0, h: -76 },
      { oh: c4 === 'link' ? null : 0, h: c4 === 'link' ? 62 : -76 },
      { ch2oh: 0, h: -76 }
    ];
  }

  // グルコース（α-D-グルコピラノース）C6H12O6
  (function () {
    var g = pyranose({
      cx: 0, cy: 0, r: 54, start: -90,
      ro: 38, rh: 32, rc6: 42,
      roles: pyranoseRoles('oh', 'oh')
    });
    reg('glucose', 'C6H12O6', g.b.spec());
  })();

  // フルクトース（β-D-フルクトフラノース）C6H12O6
  (function () {
    var f = furanose({
      cx: 0, cy: 0, r: 50, start: -90,
      ro: 36, rh: 30, rc6: 40,
      roles: [
        { ch2oh: -68, oh: 0 },   // C2（アノマー炭素・H なし）
        { oh: 0, h: -72 },       // C3
        { oh: 0, h: -72 },       // C4
        { ch2oh: 0, h: -72 }     // C5
      ]
    });
    reg('fructose', 'C6H12O6', f.b.spec());
  })();

  // マルトース（α-1,4-グリコシド結合）C12H22O11
  (function () {
    var a = pyranose({
      cx: -95, cy: 60, r: 52, start: 0,
      ro: 38, rh: 32, rc6: 42,
      roles: pyranoseRoles('link', 'oh')
    });
    var bb = pyranose({
      cx: 95, cy: 60, r: 52, start: 0,
      ro: 38, rh: 32, rc6: 42,
      roles: pyranoseRoles('oh', 'link')
    });
    var b = new Builder();
    a.b.atoms.forEach(function (x) { b.atoms.push(x); });
    a.b.bonds.forEach(function (x) { b.bonds.push({ a: x.a, b: x.b, order: x.order }); });
    var off = b.atoms.length;
    bb.b.atoms.forEach(function (x) { b.atoms.push(x); });
    bb.b.bonds.forEach(function (x) { b.bonds.push({ a: x.a + off, b: x.b + off, order: x.order }); });
    var c1 = a.C[0];
    var c4 = bb.C[3] + off;
    var mid = { x: (b.atoms[c1].x + b.atoms[c4].x) / 2, y: (b.atoms[c1].y + b.atoms[c4].y) / 2 };
    var o = b.at('O', mid.x, mid.y);
    b.bond(c1, o);
    b.bond(o, c4);
    reg('maltose', 'C12H22O11', b.spec());
  })();

  // スクロース（グルコース6員環＋フルクトース5員環）C12H22O11
  (function () {
    var gl = pyranose({
      cx: -95, cy: 60, r: 52, start: 0,
      ro: 38, rh: 32, rc6: 42,
      roles: pyranoseRoles('link', 'oh')
    });
    var fr = furanose({
      cx: 85, cy: 60, r: 46, start: 180,
      ro: 34, rh: 30, rc6: 40,
      roles: [
        { ch2oh: -68 },          // C2（アノマー炭素・H なし・OH は結合へ）
        { oh: 0, h: -72 },       // C3
        { oh: 0, h: -72 },       // C4
        { ch2oh: 0, h: -72 }     // C5
      ]
    });
    var b = new Builder();
    gl.b.atoms.forEach(function (x) { b.atoms.push(x); });
    gl.b.bonds.forEach(function (x) { b.bonds.push({ a: x.a, b: x.b, order: x.order }); });
    var off = b.atoms.length;
    fr.b.atoms.forEach(function (x) { b.atoms.push(x); });
    fr.b.bonds.forEach(function (x) { b.bonds.push({ a: x.a + off, b: x.b + off, order: x.order }); });
    var c1 = gl.C[0];
    var c2 = fr.C[0] + off;
    var mid = { x: (b.atoms[c1].x + b.atoms[c2].x) / 2, y: (b.atoms[c1].y + b.atoms[c2].y) / 2 };
    var o = b.at('O', mid.x, mid.y);
    b.bond(c1, o);
    b.bond(o, c2);
    reg('sucrose', 'C12H22O11', b.spec());
  })();

  // デンプン（アミロース）— グルコース6員環の繰返単位＋[ ]ₙ 用メタ情報
  (function () {
    var g = pyranose({
      cx: 0, cy: 0, r: 52, start: 0,
      ro: 38, rh: 32, rc6: 42,
      roles: pyranoseRoles('link', 'link')
    });
    var b = g.b;
    var c1 = g.C[0];      // 右（1位）
    var c4 = g.C[3];      // 左（4位）
    var or = b.at('O', 100, 0);
    b.bond(c1, or);
    var dRight = b.at('C', 140, 0, { label: '', skipValence: true });
    b.bond(or, dRight);
    var ol = b.at('O', -100, 0);
    b.bond(c4, ol);
    var dLeft = b.at('C', -140, 0, { label: '', skipValence: true });
    b.bond(ol, dLeft);
    reg('starch', '(C6H10O5)n', b.spec({
      polymerBracket: { x1: -118, x2: 118, yTop: -152, yBottom: 122, sub: 'n' }
    }));
  })();

  /* ==================================================================
   * 5. 島⑤ アミノ酸・ペプチド（3）— 全 C・H・N・O・全結合を展開
   * ================================================================== */

  // グリシン C2H5NO2
  (function () {
    var b = new Builder();
    var n = b.at('N', -84, 0);
    b.h(n, 150, 36); b.h(n, 210, 36);
    var c1 = b.at('C', -40, 0);
    b.bond(n, c1);
    b.h(c1, 270, 44); b.h(c1, 90, 44);
    var c2 = b.at('C', 16, 0);
    b.bond(c1, c2);
    b.bond(c2, b.at('O', 16, -50), 2);
    var o2 = b.at('O', 66, 0);
    b.bond(c2, o2);
    b.bond(o2, b.at('H', 110, 0));
    reg('glycine', 'C2H5NO2', b.spec());
  })();

  // アラニン C3H7NO2
  (function () {
    var b = new Builder();
    var n = b.at('N', -110, 0);
    b.h(n, 150, 36); b.h(n, 210, 36);
    var c1 = b.at('C', -66, 0);
    b.bond(n, c1);
    var cm = b.at('C', -66, -48);
    b.bond(c1, cm);
    b.bond(cm, b.at('H', -66, -90));
    b.bond(cm, b.at('H', -108, -48));
    b.bond(cm, b.at('H', -36.3, -18.3));
    b.h(c1, 90, 44);
    var c2 = b.at('C', -10, 0);
    b.bond(c1, c2);
    b.bond(c2, b.at('O', -10, -50), 2);
    var o2 = b.at('O', 40, 0);
    b.bond(c2, o2);
    b.bond(o2, b.at('H', 84, 0));
    reg('alanine', 'C3H7NO2', b.spec());
  })();

  // グリシルアラニン C5H10N2O3
  (function () {
    var b = new Builder();
    var n1 = b.at('N', -196, 0);
    b.h(n1, 150, 36); b.h(n1, 210, 36);
    var c1 = b.at('C', -152, 0);
    b.bond(n1, c1);
    b.h(c1, 270, 44); b.h(c1, 90, 44);
    var c2 = b.at('C', -96, 0);
    b.bond(c1, c2);
    b.bond(c2, b.at('O', -96, -50), 2);
    var n2 = b.at('N', -46, 0);
    b.bond(c2, n2);
    b.bond(n2, b.at('H', -46, 42));
    var c3 = b.at('C', 10, 0);
    b.bond(n2, c3);
    var cm = b.at('C', 10, -48);
    b.bond(c3, cm);
    b.bond(cm, b.at('H', 10, -90));
    b.bond(cm, b.at('H', -32, -48));
    b.bond(cm, b.at('H', 39.7, -18.3));
    b.h(c3, 90, 44);
    var c4 = b.at('C', 66, 0);
    b.bond(c3, c4);
    b.bond(c4, b.at('O', 66, -50), 2);
    var o3 = b.at('O', 116, 0);
    b.bond(c4, o3);
    b.bond(o3, b.at('H', 160, 0));
    reg('glycylalanine', 'C5H10N2O3', b.spec());
  })();

  return OUT;
});
