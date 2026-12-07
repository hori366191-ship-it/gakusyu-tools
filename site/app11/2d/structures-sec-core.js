/*
 * 統一 2D 有機反応マップ v2 — 補助経路の完全構造式（前半 37 物質）
 *
 * 島① 脂肪族基本の補助（11）・島② 芳香族の補助（4）・島③ 油脂/二価酸/エステルの補助（22）。
 * すべて type: "custom" / mode: "expanded"、水素は H 原子として全展開し h は常に 0。
 * 共有描画器（site/shared/organic-structure.js の createRenderer）で描画でき、
 * checkValence に全物質が合格することを verify-structures-sec-core.cjs で検証する。
 *
 * - UMD: ブラウザでは window.RP2DV2_STRUCTURES へ各 ID の構造 spec をマージ登録する。
 *   Node では module.exports で { id: spec } を返す（マージは呼び出し側で行う）。
 * - ベンゼン環は ring: true + ringCenter を明示したケクレ式。
 * - 長鎖脂肪酸・油脂は官能基とグリセリン骨格を完全展開し、長いメチレン鎖の中間だけを
 *   skipValence:true の省略ノード（ラベル付き）にする。
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    var api = factory();
    var registry = root.RP2DV2_STRUCTURES || (root.RP2DV2_STRUCTURES = {});
    Object.keys(api).forEach(function (id) { registry[id] = api[id]; });
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  // 局所座標のスケール。SVG は viewBox で自動フィットするため、大きめに取って
  // 原子ラベル（23px 固定）と結合線の余白を確保する（既存 2d-core と同じ 1.3）。
  var SCALE = 1.3;

  function r1(n) { return Math.round(n * 10) / 10; }

  /* ------------------------------------------------------------------
   * 構造式ビルダー
   *   A(el, x, y, extra)  … 原子（extra: charge / skipValence / label）
   *   B(a, b, order)      … 結合
   *   H(idx, deg, radius) … 指定角度に H 原子を追加（radius 既定 26）
   *   Hs(idx, [deg...])   … H をまとめて追加
   *   ring(cx, cy, r)     … ケクレ式ベンゼン環（ring:true + ringCenter 明示）
   * ------------------------------------------------------------------ */
  function builder() {
    var atoms = [];
    var bonds = [];

    var api = {
      A: function (el, x, y, extra) {
        var a = { el: el, x: x, y: y, h: 0 };
        if (extra) {
          if (extra.charge) a.charge = extra.charge;
          if (extra.skipValence) a.skipValence = true;
          if (extra.label) a.label = extra.label;
          if (extra.ring) a.ring = true;
        }
        atoms.push(a);
        return atoms.length - 1;
      },
      B: function (a, b, order) {
        bonds.push({ a: a, b: b, order: order || 1 });
      },
      H: function (idx, deg, radius) {
        var base = atoms[idx];
        var rad = deg * Math.PI / 180;
        var r = radius == null ? 26 : radius;
        atoms.push({ el: 'H', x: base.x + r * Math.cos(rad), y: base.y + r * Math.sin(rad), h: 0 });
        bonds.push({ a: idx, b: atoms.length - 1, order: 1 });
        return atoms.length - 1;
      },
      Hs: function (idx, degs, radius) {
        degs.forEach(function (d) { api.H(idx, d, radius); });
      },
      ring: function (cx, cy, r) {
        var ids = [];
        for (var i = 0; i < 6; i++) {
          var t = i * Math.PI / 3;
          ids.push(api.A('C', cx + r * Math.cos(t), cy + r * Math.sin(t)));
        }
        var orders = [2, 1, 2, 1, 2, 1];
        for (var j = 0; j < 6; j++) {
          bonds.push({
            a: ids[j], b: ids[(j + 1) % 6], order: orders[j],
            ring: true, ringCenter: { x: cx, y: cy }
          });
        }
        return ids;
      },
      done: function () {
        atoms.forEach(function (a) {
          a.x = r1(a.x * SCALE);
          a.y = r1(a.y * SCALE);
        });
        var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        atoms.forEach(function (a) {
          if (a.x < minX) minX = a.x;
          if (a.x > maxX) maxX = a.x;
          if (a.y < minY) minY = a.y;
          if (a.y > maxY) maxY = a.y;
        });
        return {
          type: 'custom',
          mode: 'expanded',
          width: r1(maxX - minX + 28),
          height: r1(maxY - minY + 28),
          atoms: atoms,
          bonds: bonds
        };
      }
    };
    return api;
  }

  function def(fn) {
    var b = builder();
    fn(b);
    return b.done();
  }

  // 既存 aromatic-map.json から流用する構造（そのまま）。
  var CYCLOHEXANE = {"type":"custom","mode":"expanded","width":420,"height":260,"atoms":[{"el":"C","x":220,"y":130,"h":0},{"el":"C","x":180,"y":199.28,"h":0},{"el":"C","x":100,"y":199.28,"h":0},{"el":"C","x":60,"y":130,"h":0},{"el":"C","x":100,"y":60.72,"h":0},{"el":"C","x":180,"y":60.72,"h":0},{"el":"H","x":265.03,"y":156,"h":0},{"el":"H","x":265.03,"y":104,"h":0},{"el":"H","x":180,"y":251.28,"h":0},{"el":"H","x":225.03,"y":225.28,"h":0},{"el":"H","x":54.97,"y":225.28,"h":0},{"el":"H","x":100,"y":251.28,"h":0},{"el":"H","x":14.97,"y":104,"h":0},{"el":"H","x":14.97,"y":156,"h":0},{"el":"H","x":100,"y":8.72,"h":0},{"el":"H","x":54.97,"y":34.72,"h":0},{"el":"H","x":225.03,"y":34.72,"h":0},{"el":"H","x":180,"y":8.72,"h":0}],"bonds":[{"a":0,"b":1,"order":1,"ring":true,"ringCenter":{"x":140,"y":130}},{"a":1,"b":2,"order":1,"ring":true,"ringCenter":{"x":140,"y":130}},{"a":2,"b":3,"order":1,"ring":true,"ringCenter":{"x":140,"y":130}},{"a":3,"b":4,"order":1,"ring":true,"ringCenter":{"x":140,"y":130}},{"a":4,"b":5,"order":1,"ring":true,"ringCenter":{"x":140,"y":130}},{"a":5,"b":0,"order":1,"ring":true,"ringCenter":{"x":140,"y":130}},{"a":0,"b":6,"order":1},{"a":0,"b":7,"order":1},{"a":1,"b":8,"order":1},{"a":1,"b":9,"order":1},{"a":2,"b":10,"order":1},{"a":2,"b":11,"order":1},{"a":3,"b":12,"order":1},{"a":3,"b":13,"order":1},{"a":4,"b":14,"order":1},{"a":4,"b":15,"order":1},{"a":5,"b":16,"order":1},{"a":5,"b":17,"order":1}]};
  var TOLUENE = {"type":"custom","mode":"expanded","width":420,"height":260,"atoms":[{"el":"C","x":220,"y":130,"h":0},{"el":"C","x":180,"y":199.28,"h":0},{"el":"C","x":100,"y":199.28,"h":0},{"el":"C","x":60,"y":130,"h":0},{"el":"C","x":100,"y":60.72,"h":0},{"el":"C","x":180,"y":60.72,"h":0},{"el":"C","x":270,"y":130,"h":0},{"el":"H","x":316,"y":130,"h":0},{"el":"H","x":285.73,"y":173.23,"h":0},{"el":"H","x":285.73,"y":86.77,"h":0},{"el":"H","x":204,"y":240.85,"h":0},{"el":"H","x":76,"y":240.85,"h":0},{"el":"H","x":12,"y":130,"h":0},{"el":"H","x":76,"y":19.15,"h":0},{"el":"H","x":204,"y":19.15,"h":0}],"bonds":[{"a":0,"b":1,"order":2,"ring":true,"ringCenter":{"x":140,"y":130}},{"a":1,"b":2,"order":1,"ring":true,"ringCenter":{"x":140,"y":130}},{"a":2,"b":3,"order":2,"ring":true,"ringCenter":{"x":140,"y":130}},{"a":3,"b":4,"order":1,"ring":true,"ringCenter":{"x":140,"y":130}},{"a":4,"b":5,"order":2,"ring":true,"ringCenter":{"x":140,"y":130}},{"a":5,"b":0,"order":1,"ring":true,"ringCenter":{"x":140,"y":130}},{"a":0,"b":6,"order":1},{"a":6,"b":7,"order":1},{"a":6,"b":8,"order":1},{"a":6,"b":9,"order":1},{"a":1,"b":10,"order":1},{"a":2,"b":11,"order":1},{"a":3,"b":12,"order":1},{"a":4,"b":13,"order":1},{"a":5,"b":14,"order":1}]};

  var STRUCTURES = {};

  /* ==================================================================
   * 島① 脂肪族基本の補助（11 物質）
   * ================================================================== */

  // 1,1,2,2-tetrabromoethane: Br2HC—CHBr2
  STRUCTURES['1,1,2,2-tetrabromoethane'] = def(function (b) {
    var c0 = b.A('C', 40, 52);
    var c1 = b.A('C', 76, 52);
    b.B(c0, c1);
    b.B(c0, b.A('Br', 40 + 26 * Math.cos(Math.PI / 3), 52 + 26 * Math.sin(Math.PI / 3)));
    b.B(c0, b.A('Br', 40 + 26 * Math.cos(4 * Math.PI / 3), 52 + 26 * Math.sin(4 * Math.PI / 3)));
    b.H(c0, 180);
    b.B(c1, b.A('Br', 76 + 26 * Math.cos(-Math.PI / 3), 52 + 26 * Math.sin(-Math.PI / 3)));
    b.B(c1, b.A('Br', 76 + 26 * Math.cos(Math.PI / 3), 52 + 26 * Math.sin(Math.PI / 3)));
    b.H(c1, 0);
  });

  // 1,2-dibromoethene（トランス）: BrHC=CHBr
  STRUCTURES['1,2-dibromoethene'] = def(function (b) {
    var c0 = b.A('C', 40, 52);
    var c1 = b.A('C', 76, 52);
    b.B(c0, c1, 2);
    b.B(c0, b.A('Br', 40 + 26 * Math.cos(5 * Math.PI / 6), 52 + 26 * Math.sin(5 * Math.PI / 6)));
    b.H(c0, 210);
    b.B(c1, b.A('Br', 76 + 26 * Math.cos(Math.PI / 6), 52 + 26 * Math.sin(Math.PI / 6)));
    b.H(c1, 330);
  });

  // 2-chloro-2-methylpropane: (CH3)3C—Cl
  STRUCTURES['2-chloro-2-methylpropane'] = def(function (b) {
    var c = b.A('C', 64, 52);
    var cl = b.A('Cl', 64, 14);
    b.B(c, cl);
    var m1 = b.A('C', 28, 52);
    b.B(c, m1); b.Hs(m1, [130, 180, 230]);
    var m2 = b.A('C', 100, 30);
    b.B(c, m2); b.Hs(m2, [-81, -31, 19]);
    var m3 = b.A('C', 100, 74);
    b.B(c, m3); b.Hs(m3, [-19, 31, 81]);
  });

  STRUCTURES.cyclohexane = CYCLOHEXANE;

  // iodoform: H—C(I)3
  STRUCTURES.iodoform = def(function (b) {
    var c = b.A('C', 64, 52);
    b.H(c, 270);
    b.B(c, b.A('I', 64 + 30 * Math.cos(Math.PI / 6), 52 + 30 * Math.sin(Math.PI / 6)));
    b.B(c, b.A('I', 64 + 30 * Math.cos(5 * Math.PI / 6), 52 + 30 * Math.sin(5 * Math.PI / 6)));
    b.B(c, b.A('I', 64, 52 + 30));
  });

  // isobutene: H2C=C(CH3)2
  STRUCTURES.isobutene = def(function (b) {
    var c0 = b.A('C', 28, 52);
    var c1 = b.A('C', 64, 52);
    b.B(c0, c1, 2);
    b.Hs(c0, [150, 210]);
    var m1 = b.A('C', 100, 30);
    b.B(c1, m1); b.Hs(m1, [-81, -31, 19]);
    var m2 = b.A('C', 100, 74);
    b.B(c1, m2); b.Hs(m2, [-19, 31, 81]);
  });

  // propyne: H—C≡C—CH3
  STRUCTURES.propyne = def(function (b) {
    var c0 = b.A('C', 30, 52);
    var c1 = b.A('C', 66, 52);
    var c2 = b.A('C', 102, 52);
    b.B(c0, c1, 3);
    b.B(c1, c2);
    b.H(c0, 180);
    b.Hs(c2, [-50, 0, 50]);
  });

  // 2-methylpropan-2-ol: (CH3)3C—O—H
  STRUCTURES['2-methylpropan-2-ol'] = def(function (b) {
    var c = b.A('C', 64, 52);
    var o = b.A('O', 64, 18);
    b.B(c, o);
    b.H(o, 270, 24);
    var m1 = b.A('C', 28, 52);
    b.B(c, m1); b.Hs(m1, [130, 180, 230]);
    var m2 = b.A('C', 100, 26);
    b.B(c, m2); b.Hs(m2, [274, 324, 14]);
    var m3 = b.A('C', 100, 78);
    b.B(c, m3); b.Hs(m3, [-14, 36, 86]);
  });

  // 3-methylbutan-1-ol: (CH3)2CH—CH2—CH2—O—H
  STRUCTURES['3-methylbutan-1-ol'] = def(function (b) {
    var c0 = b.A('C', 50, 60);
    var c1 = b.A('C', 86, 72);
    var c2 = b.A('C', 122, 60);
    var c3 = b.A('C', 158, 72);
    var o = b.A('O', 190, 60);
    b.B(c0, c1); b.B(c1, c2); b.B(c2, c3); b.B(c3, o);
    b.H(o, -30, 24);
    b.Hs(c0, [148, 198, 248]);
    var branch = b.A('C', 86, 34);
    b.B(c1, branch); b.Hs(branch, [220, 270, 320]);
    b.H(c1, 90);
    b.Hs(c2, [250, 290]);
    b.Hs(c3, [50, 130]);
  });

  // butan-1-ol: CH3—CH2—CH2—CH2—O—H
  STRUCTURES['butan-1-ol'] = def(function (b) {
    var c0 = b.A('C', 30, 60);
    var c1 = b.A('C', 66, 72);
    var c2 = b.A('C', 102, 60);
    var c3 = b.A('C', 138, 72);
    var o = b.A('O', 170, 60);
    b.B(c0, c1); b.B(c1, c2); b.B(c2, c3); b.B(c3, o);
    b.H(o, -30, 24);
    b.Hs(c0, [148, 198, 248]);
    b.Hs(c1, [250, 290]);
    b.Hs(c2, [70, 110]);
    b.Hs(c3, [60, 110]);
  });

  // propan-1-ol: CH3—CH2—CH2—O—H
  STRUCTURES['propan-1-ol'] = def(function (b) {
    var c0 = b.A('C', 30, 60);
    var c1 = b.A('C', 66, 48);
    var c2 = b.A('C', 102, 60);
    var o = b.A('O', 134, 48);
    b.B(c0, c1); b.B(c1, c2); b.B(c2, o);
    b.H(o, -30, 24);
    b.Hs(c0, [112, 162, 212]);
    b.Hs(c1, [250, 290]);
    b.Hs(c2, [50, 130]);
  });

  /* ==================================================================
   * 島② 芳香族の補助（4 物質）
   * ================================================================== */

  // o-xylene: ベンゼン環(4H) + 1,2-ジメチル
  STRUCTURES['o-xylene'] = def(function (b) {
    var ring = b.ring(110, 80, 46);
    var m1 = b.A('C', 190, 80);
    b.B(ring[0], m1); b.Hs(m1, [-50, 0, 50]);
    var m2 = b.A('C', 150, 149.3);
    b.B(ring[1], m2); b.Hs(m2, [10, 60, 110]);
    b.H(ring[2], 120);
    b.H(ring[3], 180);
    b.H(ring[4], 240);
    b.H(ring[5], 300);
  });

  STRUCTURES.toluene = TOLUENE;

  // sodium-benzenesulfonate: ベンゼン環(5H) + —S(=O)(=O)—O⁻ + Na⁺
  STRUCTURES['sodium-benzenesulfonate'] = def(function (b) {
    var ring = b.ring(120, 90, 46);
    var s = b.A('S', 200, 90);
    b.B(ring[0], s);
    var o1 = b.A('O', 200, 52);
    b.B(s, o1, 2);
    var o2 = b.A('O', 200, 128);
    b.B(s, o2, 2);
    var o3 = b.A('O', 234, 90, { charge: '-' });
    b.B(s, o3);
    b.H(ring[1], 60);
    b.H(ring[2], 120);
    b.H(ring[3], 180);
    b.H(ring[4], 240);
    b.H(ring[5], 300);
    b.A('Na', 280, 50, { charge: '+', skipValence: true });
  });

  // sodium-salicylate: ベンゼン環(4H) + 1位 —C(=O)O⁻ + 2位 —O—H + Na⁺
  STRUCTURES['sodium-salicylate'] = def(function (b) {
    var ring = b.ring(110, 80, 46);
    var c = b.A('C', 190, 80);
    b.B(ring[0], c);
    var o1 = b.A('O', 190, 42);
    b.B(c, o1, 2);
    var o2 = b.A('O', 224, 80, { charge: '-' });
    b.B(c, o2);
    var o3 = b.A('O', 150, 149.2);
    b.B(ring[1], o3);
    b.H(o3, 60, 24);
    b.H(ring[2], 120);
    b.H(ring[3], 180);
    b.H(ring[4], 240);
    b.H(ring[5], 300);
    b.A('Na', 240, 136, { charge: '+', skipValence: true });
  });

  /* ==================================================================
   * 島③ 油脂・二価酸・エステルの補助（22 物質）
   * ================================================================== */

  // adipoyl chloride: Cl—C(=O)—(CH2)4—C(=O)—Cl
  STRUCTURES['adipoyl-chloride'] = def(function (b) {
    var cl0 = b.A('Cl', 24, 52);
    var c1 = b.A('C', 60, 52);
    var o1 = b.A('O', 60, 20);
    b.B(cl0, c1); b.B(c1, o1, 2);
    var c2 = b.A('C', 96, 52);
    var c3 = b.A('C', 132, 52);
    var c4 = b.A('C', 168, 52);
    var c5 = b.A('C', 204, 52);
    b.B(c1, c2); b.B(c2, c3); b.B(c3, c4); b.B(c4, c5);
    b.Hs(c2, [270, 90]); b.Hs(c3, [270, 90]);
    b.Hs(c4, [270, 90]); b.Hs(c5, [270, 90]);
    var c6 = b.A('C', 240, 52);
    var o2 = b.A('O', 240, 20);
    var cl1 = b.A('Cl', 276, 52);
    b.B(c5, c6); b.B(c6, o2, 2); b.B(c6, cl1);
  });

  // butanal: CH3—CH2—CH2—C(=O)—H
  STRUCTURES.butanal = def(function (b) {
    var c0 = b.A('C', 35, 60);
    var c1 = b.A('C', 71, 48);
    var c2 = b.A('C', 107, 60);
    var c3 = b.A('C', 139, 48);
    b.B(c0, c1); b.B(c1, c2); b.B(c2, c3);
    b.B(c3, b.A('O', 139, 16), 2);
    b.H(c3, 0);
    b.Hs(c0, [112, 162, 212]);
    b.Hs(c1, [250, 290]);
    b.Hs(c2, [70, 110]);
  });

  // butanoic acid: CH3—CH2—CH2—C(=O)—O—H
  STRUCTURES['butanoic-acid'] = def(function (b) {
    var c0 = b.A('C', 35, 60);
    var c1 = b.A('C', 71, 48);
    var c2 = b.A('C', 107, 60);
    var c3 = b.A('C', 139, 48);
    b.B(c0, c1); b.B(c1, c2); b.B(c2, c3);
    b.B(c3, b.A('O', 139, 16), 2);
    var o = b.A('O', 171, 60);
    b.B(c3, o);
    b.H(o, -20, 24);
    b.Hs(c0, [112, 162, 212]);
    b.Hs(c1, [250, 290]);
    b.Hs(c2, [70, 110]);
  });

  // oxalic acid: H—O—C(=O)—C(=O)—O—H
  STRUCTURES['oxalic-acid'] = def(function (b) {
    var c0 = b.A('C', 70, 60);
    var c1 = b.A('C', 110, 60);
    b.B(c0, c1);
    b.B(c0, b.A('O', 70, 26), 2);
    var o2 = b.A('O', 38, 74);
    b.B(c0, o2);
    b.H(o2, 156.4, 24);
    b.B(c1, b.A('O', 110, 26), 2);
    var o3 = b.A('O', 142, 74);
    b.B(c1, o3);
    b.H(o3, 23.6, 24);
  });

  // propanal: CH3—CH2—C(=O)—H
  STRUCTURES.propanal = def(function (b) {
    var c0 = b.A('C', 30, 60);
    var c1 = b.A('C', 66, 48);
    var c2 = b.A('C', 102, 60);
    b.B(c0, c1); b.B(c1, c2);
    b.B(c2, b.A('O', 102, 28), 2);
    b.H(c2, 0);
    b.Hs(c0, [112, 162, 212]);
    b.Hs(c1, [250, 290]);
  });

  // propionic acid: CH3—CH2—C(=O)—O—H
  STRUCTURES['propionic-acid'] = def(function (b) {
    var c0 = b.A('C', 30, 60);
    var c1 = b.A('C', 66, 48);
    var c2 = b.A('C', 102, 60);
    b.B(c0, c1); b.B(c1, c2);
    b.B(c2, b.A('O', 102, 28), 2);
    var o = b.A('O', 134, 72);
    b.B(c2, o);
    b.H(o, -10, 24);
    b.Hs(c0, [112, 162, 212]);
    b.Hs(c1, [250, 290]);
  });

  // butyl acetate: CH3—C(=O)—O—(CH2)3—CH3
  STRUCTURES['butyl-acetate'] = def(function (b) {
    var c0 = b.A('C', 40, 60);
    var c1 = b.A('C', 76, 48);
    var o1 = b.A('O', 76, 16);
    var o2 = b.A('O', 108, 60);
    var c2 = b.A('C', 140, 48);
    var c3 = b.A('C', 176, 60);
    var c4 = b.A('C', 208, 48);
    var c5 = b.A('C', 240, 60);
    b.B(c0, c1); b.B(c1, o1, 2); b.B(c1, o2);
    b.B(o2, c2); b.B(c2, c3); b.B(c3, c4); b.B(c4, c5);
    b.Hs(c0, [112, 162, 212]);
    b.Hs(c2, [250, 290]);
    b.Hs(c3, [70, 110]);
    b.Hs(c4, [250, 290]);
    b.Hs(c5, [-29, 21, 71]);
  });

  // dimethyl oxalate: CH3—O—C(=O)—C(=O)—O—CH3
  STRUCTURES['dimethyl-oxalate'] = def(function (b) {
    var c0 = b.A('C', 30, 60);
    var o0 = b.A('O', 60, 48);
    var c1 = b.A('C', 92, 60);
    var o1 = b.A('O', 92, 24);
    var c2 = b.A('C', 132, 60);
    var o2 = b.A('O', 132, 24);
    var o3 = b.A('O', 164, 48);
    var c3 = b.A('C', 196, 60);
    b.B(c0, o0); b.B(o0, c1); b.B(c1, o1, 2); b.B(c1, c2);
    b.B(c2, o2, 2); b.B(c2, o3); b.B(o3, c3);
    b.Hs(c0, [108, 158, 208]);
    b.Hs(c3, [-29, 21, 71]);
  });

  // ethyl butyrate: CH3—(CH2)2—C(=O)—O—CH2—CH3
  STRUCTURES['ethyl-butyrate'] = def(function (b) {
    var c0 = b.A('C', 40, 60);
    var c1 = b.A('C', 76, 48);
    var c2 = b.A('C', 112, 60);
    var c3 = b.A('C', 144, 48);
    var o1 = b.A('O', 144, 16);
    var o2 = b.A('O', 176, 60);
    var c4 = b.A('C', 208, 48);
    var c5 = b.A('C', 240, 60);
    b.B(c0, c1); b.B(c1, c2); b.B(c2, c3);
    b.B(c3, o1, 2); b.B(c3, o2); b.B(o2, c4); b.B(c4, c5);
    b.Hs(c0, [112, 162, 212]);
    b.Hs(c1, [250, 290]);
    b.Hs(c2, [70, 110]);
    b.Hs(c4, [250, 290]);
    b.Hs(c5, [-29, 21, 71]);
  });

  // ethyl formate: H—C(=O)—O—CH2—CH3
  STRUCTURES['ethyl-formate'] = def(function (b) {
    var c0 = b.A('C', 50, 60);
    var o1 = b.A('O', 50, 28);
    var o2 = b.A('O', 82, 60);
    var c1 = b.A('C', 114, 48);
    var c2 = b.A('C', 146, 60);
    b.B(c0, o1, 2); b.B(c0, o2); b.B(o2, c1); b.B(c1, c2);
    b.H(c0, 180);
    b.Hs(c1, [250, 290]);
    b.Hs(c2, [-29, 21, 71]);
  });

  // ethyl propionate: CH3—CH2—C(=O)—O—CH2—CH3
  STRUCTURES['ethyl-propionate'] = def(function (b) {
    var c0 = b.A('C', 40, 60);
    var c1 = b.A('C', 76, 48);
    var c2 = b.A('C', 108, 60);
    var o1 = b.A('O', 108, 28);
    var o2 = b.A('O', 140, 60);
    var c3 = b.A('C', 172, 48);
    var c4 = b.A('C', 204, 60);
    b.B(c0, c1); b.B(c1, c2);
    b.B(c2, o1, 2); b.B(c2, o2); b.B(o2, c3); b.B(c3, c4);
    b.Hs(c0, [112, 162, 212]);
    b.Hs(c1, [250, 290]);
    b.Hs(c3, [250, 290]);
    b.Hs(c4, [-29, 21, 71]);
  });

  // isoamyl acetate: CH3—C(=O)—O—CH2—CH2—CH(CH3)2
  STRUCTURES['isoamyl-acetate'] = def(function (b) {
    var c0 = b.A('C', 30, 60);
    var c1 = b.A('C', 66, 48);
    var o1 = b.A('O', 66, 16);
    var o2 = b.A('O', 98, 60);
    var c2 = b.A('C', 130, 48);
    var c3 = b.A('C', 166, 60);
    var c4 = b.A('C', 198, 48);
    var m1 = b.A('C', 198, 84);
    var m2 = b.A('C', 230, 48);
    b.B(c0, c1); b.B(c1, o1, 2); b.B(c1, o2);
    b.B(o2, c2); b.B(c2, c3); b.B(c3, c4); b.B(c4, m1); b.B(c4, m2);
    b.Hs(c0, [112, 162, 212]);
    b.Hs(c2, [250, 290]);
    b.Hs(c3, [70, 110]);
    b.H(c4, 270);
    b.Hs(m1, [40, 90, 140]);
    b.Hs(m2, [-50, 0, 50]);
  });

  // methyl acetate: CH3—C(=O)—O—CH3
  STRUCTURES['methyl-acetate'] = def(function (b) {
    var c0 = b.A('C', 30, 60);
    var c1 = b.A('C', 66, 48);
    var o1 = b.A('O', 66, 16);
    var o2 = b.A('O', 98, 60);
    var c2 = b.A('C', 130, 48);
    b.B(c0, c1); b.B(c1, o1, 2); b.B(c1, o2); b.B(o2, c2);
    b.Hs(c0, [112, 162, 212]);
    b.Hs(c2, [289, 339, 29]);
  });

  // methyl formate: H—C(=O)—O—CH3
  STRUCTURES['methyl-formate'] = def(function (b) {
    var c0 = b.A('C', 50, 60);
    var o1 = b.A('O', 50, 28);
    var o2 = b.A('O', 82, 60);
    var c1 = b.A('C', 114, 48);
    b.B(c0, o1, 2); b.B(c0, o2); b.B(o2, c1);
    b.H(c0, 180);
    b.Hs(c1, [289, 339, 29]);
  });

  // methyl propionate: CH3—CH2—C(=O)—O—CH3
  STRUCTURES['methyl-propionate'] = def(function (b) {
    var c0 = b.A('C', 30, 60);
    var c1 = b.A('C', 66, 48);
    var c2 = b.A('C', 98, 60);
    var o1 = b.A('O', 98, 28);
    var o2 = b.A('O', 130, 60);
    var c3 = b.A('C', 162, 48);
    b.B(c0, c1); b.B(c1, c2);
    b.B(c2, o1, 2); b.B(c2, o2); b.B(o2, c3);
    b.Hs(c0, [112, 162, 212]);
    b.Hs(c1, [250, 290]);
    b.Hs(c3, [289, 339, 29]);
  });

  // phenyl acetate: CH3—C(=O)—O—ベンゼン環(5H)
  STRUCTURES['phenyl-acetate'] = def(function (b) {
    var ring = b.ring(150, 90, 46);
    var o = b.A('O', 228, 90);
    b.B(ring[0], o);
    var c1 = b.A('C', 262, 90);
    var o2 = b.A('O', 262, 58);
    var c2 = b.A('C', 296, 90);
    b.B(o, c1); b.B(c1, o2, 2); b.B(c1, c2);
    b.Hs(c2, [-50, 0, 50]);
    b.H(ring[1], 60);
    b.H(ring[2], 120);
    b.H(ring[3], 180);
    b.H(ring[4], 240);
    b.H(ring[5], 300);
  });

  // triacetin: 縦グリセリン骨格の3箇所に —O—C(=O)—CH3
  STRUCTURES.triacetin = def(function (b) {
    var g1 = b.A('C', 140, 60);
    var g2 = b.A('C', 140, 126);
    var g3 = b.A('C', 140, 192);
    b.B(g1, g2); b.B(g2, g3);
    b.Hs(g1, [300, 345]);
    b.H(g2, 0);
    b.Hs(g3, [300, 345]);
    [60, 126, 192].forEach(function (y, i) {
      var o = b.A('O', 108, y - 12);
      b.B([g1, g2, g3][i], o);
      var c = b.A('C', 74, y - 12);
      b.B(o, c);
      b.B(c, b.A('O', 74, y - 44), 2);
      var m = b.A('C', 42, y - 12);
      b.B(c, m);
      b.Hs(m, [130, 180, 230]);
    });
  });

  /* ------------------------------------------------------------------
   * 長鎖脂肪酸・油脂（官能基/グリセリン骨格は完全展開、長鎖中間は省略ノード）
   * ------------------------------------------------------------------ */

  // palmitic acid: CH3—(CH2)14—C(=O)—O—H
  STRUCTURES['palmitic-acid'] = def(function (b) {
    var m = b.A('C', 50, 60);
    var chain = b.A('C', 110, 60, { label: '(CH₂)₁₄', skipValence: true });
    var c = b.A('C', 170, 60);
    var o1 = b.A('O', 170, 28);
    var o2 = b.A('O', 202, 60);
    b.B(m, chain); b.B(chain, c); b.B(c, o1, 2); b.B(c, o2);
    b.H(o2, -30, 24);
    b.Hs(m, [130, 180, 230]);
  });

  // sodium palmitate: 同上の —O⁻ ＋ 無結合 Na⁺
  STRUCTURES['sodium-palmitate'] = def(function (b) {
    var m = b.A('C', 50, 60);
    var chain = b.A('C', 110, 60, { label: '(CH₂)₁₄', skipValence: true });
    var c = b.A('C', 170, 60);
    var o1 = b.A('O', 170, 28);
    var o2 = b.A('O', 202, 60, { charge: '-' });
    b.B(m, chain); b.B(chain, c); b.B(c, o1, 2); b.B(c, o2);
    b.Hs(m, [130, 180, 230]);
    b.A('Na', 250, 124, { charge: '+', skipValence: true });
  });

  // linoleic acid: CH3—(CH2)4—CH=CH—CH2—CH=CH—(CH2)7—C(=O)—O—H
  STRUCTURES['linoleic-acid'] = def(function (b) {
    var c0 = b.A('C', 40, 60);
    var x1 = b.A('C', 100, 60, { label: '(CH₂)₄', skipValence: true });
    var c2 = b.A('C', 160, 48);
    var c3 = b.A('C', 196, 60);
    var c4 = b.A('C', 226, 48);
    var c5 = b.A('C', 260, 60);
    var c6 = b.A('C', 296, 48);
    var x2 = b.A('C', 356, 60, { label: '(CH₂)₇', skipValence: true });
    var c7 = b.A('C', 416, 48);
    var o1 = b.A('O', 416, 16);
    var o2 = b.A('O', 448, 48);
    b.B(c0, x1); b.B(x1, c2); b.B(c2, c3, 2); b.B(c3, c4);
    b.B(c4, c5); b.B(c5, c6, 2); b.B(c6, x2); b.B(x2, c7);
    b.B(c7, o1, 2); b.B(c7, o2);
    b.H(o2, 0, 24);
    b.Hs(c0, [130, 180, 230]);
    b.H(c2, 270);
    b.H(c3, 90);
    b.Hs(c4, [250, 290]);
    b.H(c5, 90);
    b.H(c6, 270);
  });

  // tripalmitin: グリセリン骨格＋3つの —O—C(=O)— ＋ 右端 (CH2)14CH3
  STRUCTURES.tripalmitin = def(function (b) {
    var g = [b.A('C', 330, 60), b.A('C', 330, 126), b.A('C', 330, 192)];
    b.B(g[0], g[1]); b.B(g[1], g[2]);
    b.Hs(g[0], [300, 345]);
    b.H(g[1], 0);
    b.Hs(g[2], [300, 345]);
    [60, 126, 192].forEach(function (y, i) {
      var o = b.A('O', 298, y - 12);
      b.B(g[i], o);
      var c = b.A('C', 264, y - 12);
      b.B(o, c);
      b.B(c, b.A('O', 264, y - 44), 2);
      var chain = b.A('C', 160, y - 12, { label: '(CH₂)₁₄', skipValence: true });
      b.B(c, chain);
      var m = b.A('C', 80, y - 12);
      b.B(chain, m);
      b.Hs(m, [130, 180, 230]);
    });
  });

  // trilinolein: グリセリン骨格＋3つの —O—C(=O)— ＋ 右端鎖の省略ラベル
  STRUCTURES.trilinolein = def(function (b) {
    var g = [b.A('C', 420, 60), b.A('C', 420, 126), b.A('C', 420, 192)];
    b.B(g[0], g[1]); b.B(g[1], g[2]);
    b.Hs(g[0], [300, 345]);
    b.H(g[1], 0);
    b.Hs(g[2], [300, 345]);
    [60, 126, 192].forEach(function (y, i) {
      var o = b.A('O', 388, y - 12);
      b.B(g[i], o);
      var c = b.A('C', 354, y - 12);
      b.B(o, c);
      b.B(c, b.A('O', 354, y - 44), 2);
      var a1 = b.A('C', 244, y - 12, { label: '(CH₂)₇CH=CH', skipValence: true });
      var a2 = b.A('C', 0, y - 12, { label: 'CH₂CH=CH(CH₂)₄CH₃', skipValence: true });
      b.B(c, a1); b.B(a1, a2);
    });
  });

  return STRUCTURES;
});
