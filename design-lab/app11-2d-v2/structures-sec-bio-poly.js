/*
 * design-lab/app11-2d-v2 — 統一 2D 有機反応マップ 構造式モジュール（後半 33 物質）
 *
 *   島④ 糖類の補助（7）・島⑤ アミノ酸/タンパク質の補助（6）・
 *   島⑥ 高分子/材料の補助（20 = 単量体 9 + 高分子 11）
 *
 * すべて type:"custom" / mode:"expanded"、全原子 h:0・全座標明示。
 * 共有描画器（site/shared/organic-structure.js の createRenderer）で
 * そのまま描画できる形のみを登録する。
 *
 * 高分子・多糖・タンパク質は繰り返し単位内を完全展開し、左右の開放末端に
 * ダミー端点 { el:"C", x, y, h:0, label:"", skipValence:true } を置き、
 * polymerBracket を付与する（描画側の [ ]ₙ 用メタ情報）。
 *
 * 末尾の連携: window.RP2DV2_STRUCTURES へマージ登録し、module.exports でも返す。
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
   * 基本ヘルパー（structures-core.js と同じ Builder 規約）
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
      var score = Math.min(clear, Math.PI * 0.9) * 120 + (pref + 1) * 26 - coll;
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

  // 混雑した分子向け: 既存原子との衝突を避けて置いた重原子を結合する。
  Builder.prototype.sub = function (from, el, prefDeg, dist, order, extra) {
    var p = this.pick(from, dist || 46, prefDeg, { need: 30 });
    var i = this.at(el, p.x, p.y, extra);
    this.bond(from, i, order || 1);
    return i;
  };

  Builder.prototype.bounds = function (skip) {
    var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    this.atoms.forEach(function (a, i) {
      if (skip && skip.indexOf(i) >= 0) return;
      minX = Math.min(minX, a.x); maxX = Math.max(maxX, a.x);
      minY = Math.min(minY, a.y); maxY = Math.max(maxY, a.y);
    });
    return { minX: minX, minY: minY, maxX: maxX, maxY: maxY };
  };

  Builder.prototype.spec = function (extra) {
    var bd = this.bounds();
    var s = {
      type: 'custom',
      mode: 'expanded',
      width: r1(bd.maxX - bd.minX + 70),
      height: r1(bd.maxY - bd.minY + 70),
      atoms: this.atoms,
      bonds: this.bonds
    };
    if (extra) Object.keys(extra).forEach(function (k) { s[k] = extra[k]; });
    return s;
  };

  // 高分子: ダミー端点（skipValence）を除いた範囲で [ ]ₙ の枠情報を作る
  // 高分子: 全原子を覆う範囲で [ ]ₙ の枠情報を作る
  Builder.prototype.polySpec = function (dummyIdxs) {
    var all = this.bounds();
    var s = this.spec();
    s.polymerBracket = {
      x1: r1(all.minX - 14),
      x2: r1(all.maxX + 14),
      yTop: r1(all.minY - 18),
      yBottom: r1(all.maxY + 18),
      sub: 'n'
    };
    return s;
  };

  function mergeBuild(dst, src) {
    var off = dst.atoms.length;
    src.atoms.forEach(function (a) { dst.atoms.push(Object.assign({}, a)); });
    src.bonds.forEach(function (b) {
      var o = Object.assign({}, b);
      o.a += off; o.b += off;
      dst.bonds.push(o);
    });
    return off;
  }

  // 6 員芳香環（C6・ケクレ式）。戻り値の C は環炭素のインデックス。
  function benzeneRing(b, cx, cy, r, start) {
    var center = { x: cx, y: cy };
    var v = ringCoords(6, cx, cy, r, start);
    var C = [];
    var i;
    for (i = 0; i < 6; i++) C.push(b.at('C', v[i].x, v[i].y));
    for (i = 0; i < 6; i++) {
      b.bond(C[i], C[(i + 1) % 6], i % 2 === 0 ? 2 : 1, { ring: true, ringCenter: center });
    }
    return { C: C, center: center, verts: v };
  }

  // 1,3,5-トリアジン環（C3N3・ケクレ式）。even=炭素 / odd=窒素。
  function triazineRing(b, cx, cy, r, start) {
    var center = { x: cx, y: cy };
    var v = ringCoords(6, cx, cy, r, start);
    var idx = [];
    var i;
    for (i = 0; i < 6; i++) idx.push(b.at(i % 2 === 0 ? 'C' : 'N', v[i].x, v[i].y));
    for (i = 0; i < 6; i++) {
      b.bond(idx[i], idx[(i + 1) % 6], i % 2 === 0 ? 2 : 1, { ring: true, ringCenter: center });
    }
    return { idx: idx, C: [idx[0], idx[2], idx[4]], verts: v, center: center };
  }

  var OUT = {};
  function reg(id, formula, structure) {
    OUT[id] = { formula: formula, structure: structure };
  }

  /* ==================================================================
   * 島④ 糖類の補助（7）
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
        var p = b.pick(C[i], rc6, radial[i] + role.ch2oh, { need: 30 });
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

  function pyranoseRoles(c1, c4) {
    return [
      { oh: c1 === 'link' ? null : 0, h: -62 },
      { oh: 0, h: -76 },
      { oh: 0, h: -76 },
      { oh: c4 === 'link' ? null : 0, h: c4 === 'link' ? 62 : -76 },
      { ch2oh: 0, h: -76 }
    ];
  }

  var SUGAR_CFG = { cx: 0, cy: 0, r: 54, start: -90, ro: 38, rh: 32, rc6: 44 };

  // β-D-ガラクトピラノース C6H12O6
  (function () {
    var cfg = Object.assign({}, SUGAR_CFG);
    cfg.roles = pyranoseRoles('oh', 'oh');
    var g = pyranose(cfg);
    reg('galactose', 'C6H12O6', g.b.spec());
  })();

  // α-D-マンノピラノース C6H12O6
  (function () {
    var cfg = Object.assign({}, SUGAR_CFG);
    cfg.roles = pyranoseRoles('oh', 'oh');
    var g = pyranose(cfg);
    reg('mannose', 'C6H12O6', g.b.spec());
  })();

  // ソルビトール C6H14O6（6 炭素鎖・各 C に —O—H）
  (function () {
    var b = new Builder();
    var xs = [0, 50, 100, 150, 200, 250];
    var ys = [0, 24, 0, 24, 0, 24];
    var C = [];
    var i;
    for (i = 0; i < 6; i++) C.push(b.at('C', xs[i], ys[i]));
    for (i = 0; i < 5; i++) b.bond(C[i], C[i + 1]);
    for (i = 0; i < 6; i++) {
      var up = (i % 2 === 0) ? -90 : 90;
      if (i === 0 || i === 5) {
        b.oh(C[i], up, 42, 32);
        b.h(C[i], up > 0 ? 210 : 150, 32);
        b.h(C[i], up > 0 ? 330 : 30, 32);
      } else {
        b.oh(C[i], up, 42, 32);
        b.h(C[i], -up, 32);
      }
    }
    reg('sorbitol', 'C6H14O6', b.spec());
  })();

  // ラクトース（β-1,4-グリコシド結合）C12H22O11
  (function () {
    var gal = pyranose({
      cx: -104, cy: 60, r: 52, start: 0,
      ro: 38, rh: 32, rc6: 42,
      roles: pyranoseRoles('link', 'oh')
    });
    var glc = pyranose({
      cx: 104, cy: 60, r: 52, start: 0,
      ro: 38, rh: 32, rc6: 42,
      roles: pyranoseRoles('oh', 'link')
    });
    var b = new Builder();
    mergeBuild(b, gal.b);
    var off = mergeBuild(b, glc.b);
    var c1 = gal.C[0];
    var c4 = glc.C[3] + off;
    var mid = { x: (b.atoms[c1].x + b.atoms[c4].x) / 2, y: (b.atoms[c1].y + b.atoms[c4].y) / 2 };
    var o = b.at('O', mid.x, mid.y);
    b.bond(c1, o);
    b.bond(o, c4);
    reg('lactose', 'C12H22O11', b.spec());
  })();

  // セルロース（β-グルコース繰り返し単位）(C6H10O5)n
  (function () {
    var g = pyranose({
      cx: 0, cy: 0, r: 52, start: 0,
      ro: 38, rh: 32, rc6: 42,
      roles: pyranoseRoles('link', 'link')
    });
    var b = g.b;
    var c1 = g.C[0];
    var c4 = g.C[3];
    var or = b.at('O', 104, 0);
    b.bond(c1, or);
    var dr = b.at('C', 148, 0, { label: '', skipValence: true });
    b.bond(or, dr);
    var ol = b.at('O', -104, 0);
    b.bond(c4, ol);
    var dl = b.at('C', -148, 0, { label: '', skipValence: true });
    b.bond(ol, dl);
    reg('cellulose', '(C6H10O5)n', b.polySpec([dl, dr]));
  })();

  // アセチル基（—O—C(=O)—CH₃）を炭素 from から伸ばす
  function attachAcetate(b, from, deg) {
    var o = b.sub(from, 'O', deg, 42);
    var cc = b.sub(o, 'C', deg, 44);
    b.sub(cc, 'O', deg + 90, 46, 2);
    var me = b.sub(cc, 'C', deg - 90, 46);
    b.h(me, deg - 150, 30);
    b.h(me, deg - 30, 30);
    b.h(me, deg + 90, 30);
    return { o: o, c: cc, me: me };
  }

  // セルロースアセテート（トリアセチルセルロース代表単位）組成依存
  (function () {
    var g = pyranose({
      cx: 0, cy: 0, r: 52, start: 0,
      ro: 38, rh: 32, rc6: 42,
      roles: [
        { oh: null, h: -62 },     // C1: グリコシド結合
        { oh: null, h: -76 },     // C2: OAc
        { oh: null, h: -76 },     // C3: OAc
        { oh: null, h: 62 },      // C4: グリコシド結合
        { oh: null, h: -76 }      // C5: C6 は手動展開
      ]
    });
    var b = g.b;
    var radial = [0, 60, 120, 180, 240];
    // C2 / C3 のアセチル
    attachAcetate(b, g.C[1], radial[1]);
    attachAcetate(b, g.C[2], radial[2]);
    // C5 → C6 → アセチル
    var c6 = b.sub(g.C[4], 'C', radial[4], 44);
    b.h(c6, radial[4] - 70, 30);
    b.h(c6, radial[4] + 70, 30);
    attachAcetate(b, c6, radial[4]);
    // グリコシドの開放末端
    var or = b.at('O', 104, 0);
    b.bond(g.C[0], or);
    var dr = b.at('C', 148, 0, { label: '', skipValence: true });
    b.bond(or, dr);
    var ol = b.at('O', -104, 0);
    b.bond(g.C[3], ol);
    var dl = b.at('C', -148, 0, { label: '', skipValence: true });
    b.bond(ol, dl);
    reg('cellulose-acetate', '組成依存', b.polySpec([dl, dr]));
  })();

  // 硝酸エステル基（—O—N⁺(=O)—O⁻）
  function attachNitrate(b, from, deg) {
    var o = b.sub(from, 'O', deg, 42);
    var n = b.sub(o, 'N', deg, 42, 1, { charge: '+' });
    b.sub(n, 'O', deg + 80, 44, 2);
    b.sub(n, 'O', deg - 80, 44, 1, { charge: '-' });
    return { o: o, n: n };
  }

  // セルロースナイトレート（トリニトロセルロース代表単位）組成依存
  (function () {
    var g = pyranose({
      cx: 0, cy: 0, r: 52, start: 0,
      ro: 38, rh: 32, rc6: 42,
      roles: [
        { oh: null, h: -62 },
        { oh: null, h: -76 },
        { oh: null, h: -76 },
        { oh: null, h: 62 },
        { oh: null, h: -76 }
      ]
    });
    var b = g.b;
    var radial = [0, 60, 120, 180, 240];
    attachNitrate(b, g.C[1], radial[1]);
    attachNitrate(b, g.C[2], radial[2]);
    var c6 = b.sub(g.C[4], 'C', radial[4], 44);
    b.h(c6, radial[4] - 70, 30);
    b.h(c6, radial[4] + 70, 30);
    attachNitrate(b, c6, radial[4]);
    var or = b.at('O', 104, 0);
    b.bond(g.C[0], or);
    var dr = b.at('C', 148, 0, { label: '', skipValence: true });
    b.bond(or, dr);
    var ol = b.at('O', -104, 0);
    b.bond(g.C[3], ol);
    var dl = b.at('C', -148, 0, { label: '', skipValence: true });
    b.bond(ol, dl);
    reg('cellulose-nitrate', '組成依存', b.polySpec([dl, dr]));
  })();

  /* ==================================================================
   * 島⑤ アミノ酸・タンパク質の補助（6）
   * ================================================================== */

  // 6-アミノヘキサン酸 C6H13NO2
  (function () {
    var b = new Builder();
    var n = b.at('N', -60, 0);
    b.h(n, 150, 34); b.h(n, 210, 34);
    var prev = n;
    var cs = [];
    var i;
    for (i = 0; i < 5; i++) {
      var c = b.at('C', i * 54, 0);
      b.bond(prev, c);
      b.h(c, 270, 34); b.h(c, 90, 34);
      cs.push(c);
      prev = c;
    }
    var cc = b.at('C', 270, 0);
    b.bond(prev, cc);
    var ox = b.at('O', 270, -52);
    b.bond(cc, ox, 2);
    var o = b.at('O', 322, 0);
    b.bond(cc, o);
    b.bond(o, b.at('H', 362, 0));
    reg('6-aminohexanoic-acid', 'C6H13NO2', b.spec());
  })();

  // グリシルグリシン C4H8N2O3
  (function () {
    var b = new Builder();
    var n1 = b.at('N', -64, 0);
    b.h(n1, 150, 34); b.h(n1, 210, 34);
    var c1 = b.at('C', -10, 0);
    b.bond(n1, c1);
    b.h(c1, 90, 34); b.h(c1, 270, 34);
    var c2 = b.at('C', 42, 0);
    b.bond(c1, c2);
    b.bond(c2, b.at('O', 42, -52), 2);
    var n2 = b.at('N', 96, 0);
    b.bond(c2, n2);
    b.h(n2, 270, 34);
    var c3 = b.at('C', 150, 0);
    b.bond(n2, c3);
    b.h(c3, 90, 34); b.h(c3, 270, 34);
    var c4 = b.at('C', 202, 0);
    b.bond(c3, c4);
    b.bond(c4, b.at('O', 202, -52), 2);
    var o3 = b.at('O', 254, 0);
    b.bond(c4, o3);
    b.bond(o3, b.at('H', 294, 0));
    reg('glycylglycine', 'C4H8N2O3', b.spec());
  })();

  // アラニルグリシン C5H10N2O3
  (function () {
    var b = new Builder();
    var n1 = b.at('N', -70, 0);
    b.h(n1, 150, 34); b.h(n1, 210, 34);
    var c1 = b.at('C', -16, 0);
    b.bond(n1, c1);
    var cm = b.at('C', -16, -54);
    b.bond(c1, cm);
    b.h(cm, 210, 32); b.h(cm, 270, 32); b.h(cm, 330, 32);
    b.h(c1, 90, 34);
    var c2 = b.at('C', 36, 0);
    b.bond(c1, c2);
    b.bond(c2, b.at('O', 36, -52), 2);
    var n2 = b.at('N', 90, 0);
    b.bond(c2, n2);
    b.h(n2, 270, 34);
    var c3 = b.at('C', 144, 0);
    b.bond(n2, c3);
    b.h(c3, 90, 34); b.h(c3, 270, 34);
    var c4 = b.at('C', 196, 0);
    b.bond(c3, c4);
    b.bond(c4, b.at('O', 196, -52), 2);
    var o3 = b.at('O', 248, 0);
    b.bond(c4, o3);
    b.bond(o3, b.at('H', 288, 0));
    reg('alanylglycine', 'C5H10N2O3', b.spec());
  })();

  // システイン C3H7NO2S
  (function () {
    var b = new Builder();
    var n = b.at('N', -100, 0);
    b.h(n, 150, 34); b.h(n, 210, 34);
    var ca = b.at('C', -46, 0);
    b.bond(n, ca);
    b.h(ca, 270, 34);
    var cb = b.at('C', -46, 52);
    b.bond(ca, cb);
    b.h(cb, 200, 32); b.h(cb, 260, 32);
    var s = b.at('S', 6, 52);
    b.bond(cb, s);
    b.bond(s, b.at('H', 50, 52));
    var cc = b.at('C', 6, 0);
    b.bond(ca, cc);
    b.bond(cc, b.at('O', 6, -50), 2);
    var o = b.at('O', 58, 0);
    b.bond(cc, o);
    b.bond(o, b.at('H', 98, 0));
    reg('cysteine', 'C3H7NO2S', b.spec());
  })();

  // シスチン（ジスルフィド結合）C6H12N2O4S2
  (function () {
    var b = new Builder();
    var s1 = b.at('S', 0, 0);
    var s2 = b.at('S', 52, 0);
    b.bond(s1, s2);
    // 右半分
    var cbR = b.at('C', 104, 0);
    b.bond(s2, cbR);
    b.h(cbR, 90, 32); b.h(cbR, 270, 32);
    var caR = b.at('C', 156, 0);
    b.bond(cbR, caR);
    b.h(caR, 0, 34);
    var nR = b.at('N', 156, -56);
    b.bond(caR, nR);
    b.h(nR, 150, 32); b.h(nR, 210, 32);
    var cR = b.at('C', 156, 56);
    b.bond(caR, cR);
    b.bond(cR, b.at('O', 106, 58), 2);
    var oR = b.at('O', 206, 58);
    b.bond(cR, oR);
    b.bond(oR, b.at('H', 246, 58));
    // 左半分（鏡像）
    var cbL = b.at('C', -52, 0);
    b.bond(s1, cbL);
    b.h(cbL, 90, 32); b.h(cbL, 270, 32);
    var caL = b.at('C', -104, 0);
    b.bond(cbL, caL);
    b.h(caL, 180, 34);
    var nL = b.at('N', -104, -56);
    b.bond(caL, nL);
    b.h(nL, 150, 32); b.h(nL, 210, 32);
    var cL = b.at('C', -104, 56);
    b.bond(caL, cL);
    b.bond(cL, b.at('O', -54, 58), 2);
    var oL = b.at('O', -154, 58);
    b.bond(cL, oL);
    b.bond(oL, b.at('H', -194, 58));
    reg('cystine', 'C6H12N2O4S2', b.spec());
  })();

  // タンパク質（ポリペプチド繰り返し単位）R 依存
  (function () {
    var b = new Builder();
    var dl = b.at('C', -98, 0, { label: '', skipValence: true });
    var n = b.at('N', -42, 0);
    b.bond(dl, n);
    b.h(n, 270, 34);
    var ca = b.at('C', 12, 0);
    b.bond(n, ca);
    b.h(ca, 270, 34);
    var rr = b.at('C', 12, -54, { label: 'R', skipValence: true });
    b.bond(ca, rr);
    var cc = b.at('C', 66, 0);
    b.bond(ca, cc);
    b.bond(cc, b.at('O', 66, -54), 2);
    var dr = b.at('C', 124, 0, { label: '', skipValence: true });
    b.bond(cc, dr);
    reg('protein', 'R依存', b.polySpec([dl, dr]));
  })();

  /* ==================================================================
   * 島⑥ 高分子・材料の補助 — 単量体 9（全原子展開）
   * ================================================================== */

  // テトラフルオロエチレン C2F4
  (function () {
    var b = new Builder();
    var c1 = b.at('C', 40, 50);
    var c2 = b.at('C', 86, 50);
    b.bond(c1, c2, 2);
    b.bond(c1, b.at('F', 18, 14));
    b.bond(c1, b.at('F', 18, 86));
    b.bond(c2, b.at('F', 108, 14));
    b.bond(c2, b.at('F', 108, 86));
    reg('tetrafluoroethylene', 'C2F4', b.spec());
  })();

  // 酢酸ビニル C4H6O2
  (function () {
    var b = new Builder();
    var c1 = b.at('C', 20, 52);
    var c2 = b.at('C', 64, 52);
    b.bond(c1, c2, 2);
    b.h(c1, 150, 32); b.h(c1, 210, 32);
    b.bond(c2, b.at('H', 64, 87));
    var o = b.at('O', 106, 52);
    b.bond(c2, o);
    var cc = b.at('C', 148, 52);
    b.bond(o, cc);
    b.bond(cc, b.at('O', 148, 8), 2);
    var me = b.at('C', 190, 52);
    b.bond(cc, me);
    b.h(me, 120, 30); b.h(me, 60, 30); b.h(me, 0, 30);
    reg('vinyl-acetate', 'C4H6O2', b.spec());
  })();

  // メタクリル酸メチル C5H8O2
  (function () {
    var b = new Builder();
    var c1 = b.at('C', 16, 54);
    var c2 = b.at('C', 60, 54);
    b.bond(c1, c2, 2);
    b.h(c1, 150, 32); b.h(c1, 210, 32);
    var cm = b.at('C', 60, 4);
    b.bond(c2, cm);
    b.h(cm, 210, 30); b.h(cm, 270, 30); b.h(cm, 330, 30);
    var c3 = b.at('C', 104, 54);
    b.bond(c2, c3);
    b.bond(c3, b.at('O', 104, 100), 2);
    var o = b.at('O', 150, 54);
    b.bond(c3, o);
    var c4 = b.at('C', 192, 54);
    b.bond(o, c4);
    b.h(c4, 60, 30); b.h(c4, 0, 30); b.h(c4, 330, 30);
    reg('methyl-methacrylate', 'C5H8O2', b.spec());
  })();

  // アクリロニトリル C3H3N
  (function () {
    var b = new Builder();
    var c1 = b.at('C', 30, 50);
    var c2 = b.at('C', 74, 50);
    b.bond(c1, c2, 2);
    b.h(c1, 150, 32); b.h(c1, 210, 32);
    b.bond(c2, b.at('H', 74, 86));
    var c3 = b.at('C', 118, 50);
    b.bond(c2, c3);
    var n = b.at('N', 164, 50);
    b.bond(c3, n, 3);
    reg('acrylonitrile', 'C3H3N', b.spec());
  })();

  // ブタジエン C4H6
  (function () {
    var b = new Builder();
    var c1 = b.at('C', 24, 50);
    var c2 = b.at('C', 66, 50);
    var c3 = b.at('C', 108, 50);
    var c4 = b.at('C', 150, 50);
    b.bond(c1, c2, 2);
    b.bond(c2, c3);
    b.bond(c3, c4, 2);
    b.h(c1, 150, 32); b.h(c1, 210, 32);
    b.h(c2, 270, 32);
    b.h(c3, 90, 32);
    b.h(c4, 30, 32); b.h(c4, 330, 32);
    reg('butadiene', 'C4H6', b.spec());
  })();

  // クロロプレン C4H5Cl
  (function () {
    var b = new Builder();
    var c1 = b.at('C', 24, 54);
    var c2 = b.at('C', 66, 54);
    var c3 = b.at('C', 108, 54);
    var c4 = b.at('C', 150, 54);
    b.bond(c1, c2, 2);
    b.bond(c2, c3);
    b.bond(c3, c4, 2);
    b.bond(c2, b.at('Cl', 66, 6));
    b.h(c1, 150, 32); b.h(c1, 210, 32);
    b.h(c3, 270, 32);
    b.h(c4, 30, 32); b.h(c4, 330, 32);
    reg('chloroprene', 'C4H5Cl', b.spec());
  })();

  // イソプレン C5H8
  (function () {
    var b = new Builder();
    var c1 = b.at('C', 24, 54);
    var c2 = b.at('C', 66, 54);
    var c3 = b.at('C', 108, 54);
    var c4 = b.at('C', 150, 54);
    b.bond(c1, c2, 2);
    b.bond(c2, c3);
    b.bond(c3, c4, 2);
    var cm = b.at('C', 66, 4);
    b.bond(c2, cm);
    b.h(cm, 210, 30); b.h(cm, 270, 30); b.h(cm, 330, 30);
    b.h(c1, 150, 32); b.h(c1, 210, 32);
    b.h(c3, 270, 32);
    b.h(c4, 30, 32); b.h(c4, 330, 32);
    reg('isoprene', 'C5H8', b.spec());
  })();

  // 尿素 CH4N2O
  (function () {
    var b = new Builder();
    var n1 = b.at('N', -46, 46);
    b.h(n1, 150, 32); b.h(n1, 210, 32);
    var c = b.at('C', 0, 46);
    b.bond(n1, c);
    var n2 = b.at('N', 46, 46);
    b.bond(c, n2);
    b.h(n2, 30, 32); b.h(n2, 330, 32);
    b.bond(c, b.at('O', 0, 0), 2);
    reg('urea', 'CH4N2O', b.spec());
  })();

  // メラミン C3H6N6（トリアジン環＋3 つの —NH₂）
  (function () {
    var b = new Builder();
    var t = triazineRing(b, 0, 0, 54, -90);
    var i;
    for (i = 0; i < 3; i++) {
      var ci = t.C[i];
      var a = Math.atan2(t.verts[i * 2].y, t.verts[i * 2].x) * 180 / Math.PI;
      var p = b.pick(ci, 46, a, { need: 30 });
      var nn = b.at('N', p.x, p.y);
      b.bond(ci, nn);
      b.h(nn, a + 50, 30);
      b.h(nn, a - 50, 30);
    }
    reg('melamine', 'C3H6N6', b.spec());
  })();

  /* ==================================================================
   * 島⑥ 高分子・樹脂（11）— 繰り返し単位完全展開＋polymerBracket
   * ================================================================== */

  // 慣例: 主鎖は水平、左右ダミー端点は skipValence の C。
  // PTFE —[C(F)₂—C(F)₂]ₙ—
  (function () {
    var b = new Builder();
    var dl = b.at('C', -58, 0, { label: '', skipValence: true });
    var c1 = b.at('C', 0, 0);
    var c2 = b.at('C', 56, 0);
    var dr = b.at('C', 114, 0, { label: '', skipValence: true });
    b.bond(dl, c1); b.bond(c1, c2); b.bond(c2, dr);
    b.bond(c1, b.at('F', 0, -42));
    b.bond(c1, b.at('F', 0, 42));
    b.bond(c2, b.at('F', 56, -42));
    b.bond(c2, b.at('F', 56, 42));
    reg('ptfe', '(C2F4)n', b.polySpec([dl, dr]));
  })();

  // 酢酸ビニル樹脂 —[C(H)₂—C(H)(OAc)]ₙ—
  (function () {
    var b = new Builder();
    var dl = b.at('C', -58, 0, { label: '', skipValence: true });
    var c1 = b.at('C', 0, 0);
    var c2 = b.at('C', 56, 0);
    var dr = b.at('C', 112, 0, { label: '', skipValence: true });
    b.bond(dl, c1); b.bond(c1, c2); b.bond(c2, dr);
    b.h(c1, 270, 34); b.h(c1, 90, 34);
    b.h(c2, 270, 34);
    var o = b.sub(c2, 'O', -90, 44);
    var cc = b.sub(o, 'C', -90, 44);
    b.sub(cc, 'O', 0, 48, 2);
    var me = b.sub(cc, 'C', 180, 48);
    b.h(me, 210, 30); b.h(me, 150, 30); b.h(me, 270, 30);
    reg('pvac', '(C4H6O2)n', b.polySpec([dl, dr]));
  })();

  // PMMA —[C(H)₂—C(CH₃)(CO₂CH₃)]ₙ—
  (function () {
    var b = new Builder();
    var dl = b.at('C', -58, 0, { label: '', skipValence: true });
    var c1 = b.at('C', 0, 0);
    var c2 = b.at('C', 56, 0);
    var dr = b.at('C', 112, 0, { label: '', skipValence: true });
    b.bond(dl, c1); b.bond(c1, c2); b.bond(c2, dr);
    b.h(c1, 270, 34); b.h(c1, 90, 34);
    var cm = b.sub(c2, 'C', 90, 46);
    b.h(cm, 30, 30); b.h(cm, 90, 30); b.h(cm, 150, 30);
    var cc = b.sub(c2, 'C', -90, 46);
    b.sub(cc, 'O', 180, 48, 2);
    var o = b.sub(cc, 'O', 0, 48);
    var me = b.sub(o, 'C', 0, 46);
    b.h(me, 30, 30); b.h(me, 330, 30); b.h(me, 90, 30);
    reg('pmma', '(C5H8O2)n', b.polySpec([dl, dr]));
  })();

  // PAN —[C(H)₂—C(H)(CN)]ₙ—
  (function () {
    var b = new Builder();
    var dl = b.at('C', -58, 0, { label: '', skipValence: true });
    var c1 = b.at('C', 0, 0);
    var c2 = b.at('C', 56, 0);
    var dr = b.at('C', 112, 0, { label: '', skipValence: true });
    b.bond(dl, c1); b.bond(c1, c2); b.bond(c2, dr);
    b.h(c1, 270, 34); b.h(c1, 90, 34);
    b.h(c2, 270, 34);
    var cn = b.sub(c2, 'C', 90, 46);
    b.sub(cn, 'N', 90, 46, 3);
    reg('pan', '(C3H3N)n', b.polySpec([dl, dr]));
  })();

  // ブタジエンゴム —[C(H)₂—C(H)=C(H)—C(H)₂]ₙ—
  (function () {
    var b = new Builder();
    var dl = b.at('C', -58, 0, { label: '', skipValence: true });
    var c1 = b.at('C', 0, 0);
    var c2 = b.at('C', 54, 0);
    var c3 = b.at('C', 108, 0);
    var c4 = b.at('C', 162, 0);
    var dr = b.at('C', 218, 0, { label: '', skipValence: true });
    b.bond(dl, c1); b.bond(c1, c2); b.bond(c2, c3, 2); b.bond(c3, c4); b.bond(c4, dr);
    b.h(c1, 270, 34); b.h(c1, 90, 34);
    b.h(c2, 270, 34);
    b.h(c3, 90, 34);
    b.h(c4, 270, 34); b.h(c4, 90, 34);
    reg('br', '(C4H6)n', b.polySpec([dl, dr]));
  })();

  // クロロプレンゴム —[C(H)₂—C(Cl)=C(H)—C(H)₂]ₙ—
  (function () {
    var b = new Builder();
    var dl = b.at('C', -58, 0, { label: '', skipValence: true });
    var c1 = b.at('C', 0, 0);
    var c2 = b.at('C', 54, 0);
    var c3 = b.at('C', 108, 0);
    var c4 = b.at('C', 162, 0);
    var dr = b.at('C', 218, 0, { label: '', skipValence: true });
    b.bond(dl, c1); b.bond(c1, c2); b.bond(c2, c3, 2); b.bond(c3, c4); b.bond(c4, dr);
    b.bond(c2, b.at('Cl', 54, -44));
    b.h(c1, 270, 34); b.h(c1, 90, 34);
    b.h(c3, 90, 34);
    b.h(c4, 270, 34); b.h(c4, 90, 34);
    reg('chloroprene-rubber', '(C4H5Cl)n', b.polySpec([dl, dr]));
  })();

  // SBR（ブタジエン＋スチレン共重合）組成依存
  (function () {
    var b = new Builder();
    var dl = b.at('C', -58, 0, { label: '', skipValence: true });
    // ブタジエン単位
    var c1 = b.at('C', 0, 0);
    var c2 = b.at('C', 54, 0);
    var c3 = b.at('C', 108, 0);
    var c4 = b.at('C', 162, 0);
    // スチレン単位
    var c5 = b.at('C', 216, 0);
    var c6 = b.at('C', 270, 0);
    var dr = b.at('C', 324, 0, { label: '', skipValence: true });
    b.bond(dl, c1); b.bond(c1, c2); b.bond(c2, c3, 2); b.bond(c3, c4);
    b.bond(c4, c5); b.bond(c5, c6); b.bond(c6, dr);
    b.h(c1, 270, 34); b.h(c1, 90, 34);
    b.h(c2, 270, 34);
    b.h(c3, 90, 34);
    b.h(c4, 270, 34); b.h(c4, 90, 34);
    b.h(c5, 270, 34); b.h(c5, 90, 34);
    b.h(c6, 90, 34);
    var bz = benzeneRing(b, 270, -74, 44, -90);
    b.bond(c6, bz.C[0]);
    var i;
    for (i = 1; i < 6; i++) b.h(bz.C[i], -90 + i * 60 + 180, 30);
    reg('sbr', '組成依存', b.polySpec([dl, dr]));
  })();

  // IIR（イソブテン＋イソプレン共重合）組成依存
  (function () {
    var b = new Builder();
    var dl = b.at('C', -58, 0, { label: '', skipValence: true });
    var c1 = b.at('C', 0, 0);
    var c2 = b.at('C', 54, 0);
    var c3 = b.at('C', 108, 0);
    var c4 = b.at('C', 162, 0);
    var c5 = b.at('C', 216, 0);
    var c6 = b.at('C', 270, 0);
    var dr = b.at('C', 324, 0, { label: '', skipValence: true });
    b.bond(dl, c1); b.bond(c1, c2); b.bond(c2, c3); b.bond(c3, c4);
    b.bond(c4, c5, 2); b.bond(c5, c6); b.bond(c6, dr);
    b.h(c1, 270, 34); b.h(c1, 90, 34);
    var m1 = b.at('C', 54, -48); b.bond(c2, m1);
    b.h(m1, 210, 30); b.h(m1, 270, 30); b.h(m1, 330, 30);
    var m2 = b.at('C', 54, 48); b.bond(c2, m2);
    b.h(m2, 150, 30); b.h(m2, 90, 30); b.h(m2, 30, 30);
    b.h(c3, 270, 34); b.h(c3, 90, 34);
    b.h(c4, 90, 34);
    var m3 = b.at('C', 216, 48); b.bond(c5, m3);
    b.h(m3, 150, 30); b.h(m3, 90, 30); b.h(m3, 30, 30);
    b.h(c6, 270, 34); b.h(c6, 90, 34);
    reg('iir', '組成依存', b.polySpec([dl, dr]));
  })();

  // フェノール樹脂（フェノール環＋メチレン架橋）組成依存
  (function () {
    var b = new Builder();
    var bz = benzeneRing(b, 0, 0, 54, 0);
    var C = bz.C;
    // C1(0°) = OH、C2(60°) = CH₂→次単位、C3(120°) = H、C4(180°) = 前単位→ダミー
    b.oh(C[0], 0, 42, 32);
    var ch2 = b.sub(C[1], 'C', 60, 48);
    b.h(ch2, -80, 32); b.h(ch2, 80, 32);
    var dr = b.sub(ch2, 'C', 0, 48, 1, { label: '', skipValence: true });
    var dl = b.sub(C[3], 'C', 180, 48, 1, { label: '', skipValence: true });
    b.h(C[2], 120, 32);
    b.h(C[4], 220, 32);
    b.h(C[5], 300, 32);
    reg('phenol-resin', '組成依存', b.polySpec([dl, dr]));
  })();

  // 尿素樹脂（尿素＋メチレン架橋）組成依存
  (function () {
    var b = new Builder();
    var dl = b.at('C', -98, 0, { label: '', skipValence: true });
    var n1 = b.at('N', -44, 0);
    b.bond(dl, n1);
    b.h(n1, 270, 34);
    var c = b.at('C', 8, 0);
    b.bond(n1, c);
    b.bond(c, b.at('O', 8, -52), 2);
    var n2 = b.at('N', 60, 0);
    b.bond(c, n2);
    b.h(n2, 270, 34);
    var ch2 = b.at('C', 112, 0);
    b.bond(n2, ch2);
    b.h(ch2, 270, 34); b.h(ch2, 90, 34);
    var dr = b.at('C', 168, 0, { label: '', skipValence: true });
    b.bond(ch2, dr);
    reg('urea-resin', '組成依存', b.polySpec([dl, dr]));
  })();

  // メラミン樹脂（メラミン環＋メチレン架橋）組成依存
  (function () {
    var b = new Builder();
    var t = triazineRing(b, 0, 0, 54, -90);
    var C = t.C;
    // C(0°=-90°) 上の —N(H)—（前単位の CH₂へ）
    var n1 = b.sub(C[0], 'N', -90, 48);
    b.h(n1, 0, 32);
    var dl = b.sub(n1, 'C', -90, 46, 1, { label: '', skipValence: true });
    // C(120°=30°) 上の —NH₂
    var n2 = b.sub(C[1], 'N', 30, 48);
    b.h(n2, 90, 30); b.h(n2, -30, 30);
    // C(240°=150°) 上の —N(H)—CH₂—
    var n3 = b.sub(C[2], 'N', 150, 48);
    b.h(n3, 240, 32);
    var ch2 = b.sub(n3, 'C', 150, 46);
    b.h(ch2, 210, 30); b.h(ch2, 90, 30);
    var dr = b.sub(ch2, 'C', 150, 46, 1, { label: '', skipValence: true });
    reg('melamine-resin', '組成依存', b.polySpec([dl, dr]));
  })();

  return OUT;
});
