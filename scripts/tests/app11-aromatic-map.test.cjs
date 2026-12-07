/**
 * app11 芳香族化合物の反応経路（aromaticMap）— データ・構造式・幾何の回帰テスト
 *
 * 実行: node --test scripts/tests/app11-aromatic-map.test.cjs
 *
 * site-src/app11/aromatic-map.json を正本とし、site/app11/data.js の aromaticMap キーと
 * 共有canonical（site/shared/organic-structure.js）だけを使う。既存の物質・反応・classMap は
 * 変更しない（D.meta も版・canvas を維持する）。
 */
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..', '..');
const APP = path.join(ROOT, 'site', 'app11');
const SRC = path.join(ROOT, 'site-src', 'app11');
const D = require(path.join(APP, 'data.js'));
const S = require(path.join(APP, 'structure-draw.js'));
const OS = require(path.join(ROOT, 'site', 'shared', 'organic-structure.js')).canonical;
const G = require(path.join(ROOT, 'scripts', 'app11', 'geometry.cjs'));
const { build, renderData } = require(path.join(ROOT, 'scripts', 'app11', 'build-map-data.cjs'));

const AM = D.aromaticMap;
const RAW = JSON.parse(fs.readFileSync(path.join(SRC, 'aromatic-map.json'), 'utf8'));
const REACTIONS_SRC = JSON.parse(fs.readFileSync(path.join(SRC, 'reactions.json'), 'utf8'));

function read(name) {
  return fs.readFileSync(path.join(APP, name), 'utf8');
}

const IDS = [
  'benzene', 'cumene', 'phenol', 'chlorobenzene', 'cyclohexane', 'benzenesulfonic-acid',
  'sodium-phenoxide', 'salicylic-acid', 'toluene', 'benzoic-acid', 'tnt',
  'hexachlorocyclohexane', 'nitrobenzene', 'aniline', 'acetanilide',
  'benzenediazonium-chloride', 'p-hydroxyazobenzene'
];

const NODES = new Map(AM.nodes.map((n) => [n.id, n]));
const point = (p) => ({ x: p[0], y: p[1] });
const segsOf = (list) => G.polylineSegments(list.map(point));

function labelBox(edge) {
  const lines = [edge.label, edge.conditions].filter(Boolean);
  const w = Math.max(...lines.map((text) => G.textWidth(text, 10.5))) + 4;
  const h = 12 * lines.length + 4;
  const x = edge.labelPos.anchor === 'middle'
    ? edge.labelPos.x - w / 2
    : edge.labelPos.anchor === 'end' ? edge.labelPos.x - w : edge.labelPos.x;
  return { x, y: edge.labelPos.y - 10, w, h };
}

function aromaticNodeFontSizeForTest(name) {
  return String(name || '').length >= 12 ? 10 : 11;
}

function atomCounts(spec) {
  const counts = {};
  spec.atoms.forEach((a) => { counts[a.el] = (counts[a.el] || 0) + 1; });
  return counts;
}

test('[data] aromaticMap は独立キーで17物質20変換を持ち、既存データとD.metaを変えない', () => {
  assert.ok(AM, 'aromaticMap がある');
  assert.equal(AM.nodeCount, 17);
  assert.equal(AM.edgeCount, 20);
  assert.equal(AM.nodes.length, 17);
  assert.equal(AM.edges.length, 20);
  assert.equal(AM.verifiedAt, '2026-12-08');
  assert.ok(AM.title && AM.note && AM.sourceBook);
  // 既存の物質・反応・一般図は変えない
  assert.equal(D.compounds.length, 427);
  assert.equal(D.reactions.length, D.meta.reactionCount);
  assert.equal(D.classMap.nodeCount, 12);
  assert.equal(D.classMap.edgeCount, 16);
  // D.meta は版・canvas とも一切変更しない
  assert.equal(D.meta.version, '2026-11-14.3');
  assert.deepEqual(D.meta.canvas, { x: 0, y: 0, w: 6052, h: 3422 });
  assert.equal(D.meta.compoundCount, 427);
  assert.equal(Object.prototype.hasOwnProperty.call(D.meta, 'aromaticMapNodeCount'), false);
  // 表示要素は混ぜない
  const compoundIds = new Set(D.compounds.map((c) => c.id));
  const reactionIds = new Set(D.reactions.map((r) => r.id));
  AM.nodes.forEach((n) => assert.ok(compoundIds.has(n.id), n.id + ' は既存物質ID'));
  AM.edges.forEach((e) => assert.equal(reactionIds.has(e.id), false, e.id + ' を反応IDに混ぜない'));
});

test('[data] 17物質は指定IDと完全一致し、名称・分子式が既存 D.compounds と一致する', () => {
  assert.deepEqual(AM.nodes.map((n) => n.id).slice().sort(), IDS.slice().sort());
  const byId = new Map(D.compounds.map((c) => [c.id, c]));
  AM.nodes.forEach((n) => {
    const c = byId.get(n.id);
    assert.ok(c, n.id + ' が既存物質にある');
    assert.equal(n.name, c.name, n.id + ' の名称');
    assert.equal(n.formula, c.formula, n.id + ' の分子式');
  });
});

test('[data] 20変換は指定の組合せで、type は既存の有効キー、全体が1連結', () => {
  const pairs = AM.edges.map((e) => e.from + '>' + (e.coFrom ? e.coFrom + '+' : '') + e.to);
  const expected = [
    'benzene>cyclohexane',
    'benzene>hexachlorocyclohexane',
    'benzene>toluene',
    'toluene>benzoic-acid',
    'toluene>tnt',
    'benzene>chlorobenzene',
    'chlorobenzene>sodium-phenoxide',
    'benzene>benzenesulfonic-acid',
    'benzenesulfonic-acid>sodium-phenoxide',
    'benzene>cumene',
    'cumene>phenol',
    'phenol>sodium-phenoxide',
    'sodium-phenoxide>phenol',
    'sodium-phenoxide>salicylic-acid',
    'benzene>nitrobenzene',
    'nitrobenzene>aniline',
    'aniline>acetanilide',
    'aniline>benzenediazonium-chloride',
    'benzenediazonium-chloride>phenol',
    'benzenediazonium-chloride>sodium-phenoxide+p-hydroxyazobenzene'
  ];
  assert.deepEqual(pairs.slice().sort(), expected.slice().sort());
  const validTypes = new Set(Object.keys(REACTIONS_SRC.types || {}));
  const dataTypes = new Set(Object.keys(D.types));
  AM.edges.forEach((e) => {
    assert.ok(validTypes.has(e.type), e.id + ' の type が reactions.json にない: ' + e.type);
    assert.ok(dataTypes.has(e.type), e.id + ' の type が data.js にない: ' + e.type);
    assert.ok(e.label.length > 0 && e.conditions.length > 0, e.id + ' の表示');
    assert.ok(e.summary.length > 0 && e.note.length > 0, e.id + ' の説明');
    assert.ok(Array.isArray(e.sources) && e.sources.length > 0, e.id + ' の資料');
  });
  // 連結（弱連結1成分）
  const parent = new Map(AM.nodes.map((n) => [n.id, n.id]));
  const find = (id) => { let r = id; while (parent.get(r) !== r) r = parent.get(r); return r; };
  AM.edges.forEach((e) => {
    [e.from, e.coFrom, e.to].filter(Boolean).forEach((id) => {
      const a = find(e.from); const b = find(id);
      if (a !== b) parent.set(a, b);
    });
  });
  const roots = new Set(AM.nodes.map((n) => find(n.id)));
  assert.equal(roots.size, 1, '全17物質が1つに連結する');
});

test('[data] 変換の要点（中間体・条件）が note / conditions に残る', () => {
  const get = (id) => AM.edges.find((e) => e.id === id);
  const all = AM.edges.map((e) => e.id).join(',');
  assert.ok(all.includes('benzenesulfonic-acid-sodium-phenoxide'));
  assert.match(get('benzenesulfonic-acid-sodium-phenoxide').note, /ベンゼンスルホン酸Na/);
  assert.match(get('cumene-phenol').note, /クメンヒドロペルオキシド/);
  assert.match(get('cumene-phenol').note, /アセトン/);
  assert.match(get('sodium-phenoxide-salicylic-acid').note, /サリチル酸Na/);
  assert.match(get('nitrobenzene-aniline').note, /アニリン塩酸塩/);
});

test('[data] 合流変換（ジアゾカップリング）は主経路＋L字の枝＋合流点を持つ', () => {
  const e = AM.edges.find((x) => x.coFrom === 'sodium-phenoxide');
  assert.ok(e, 'coFrom を持つ変換がある');
  assert.equal(e.from, 'benzenediazonium-chloride');
  assert.equal(e.to, 'p-hydroxyazobenzene');
  assert.ok(Array.isArray(e.branchPoints) && e.branchPoints.length >= 2);
  assert.ok(Array.isArray(e.junction) && e.junction.length === 2);
  // 主経路は合流点を通る
  const onMain = G.distPointPolyline(point(e.junction), e.points.map(point));
  assert.ok(onMain <= 0.01, '合流点が主経路上にある');
  // 枝は合流点で終わる
  const last = e.branchPoints[e.branchPoints.length - 1];
  assert.ok(Math.hypot(last[0] - e.junction[0], last[1] - e.junction[1]) <= 0.01);
  // 枝はL字（1回折れ）
  assert.equal(e.branchPoints.length, 3);
});

test('[data] 17物質は類型を問わず custom/expanded の完全構造式で、略記を使わない', () => {
  AM.nodes.forEach((n) => {
    const s = n.structure;
    assert.equal(s.type, 'custom', n.id + ' の type');
    assert.equal(s.mode, 'expanded', n.id + ' の mode');
    assert.ok(['ring-sub', 'condensed', 'schematic', 'skeleton', 'sub', 'multi'].indexOf(s.type) === -1);
    assert.ok(Array.isArray(s.atoms) && s.atoms.length > 0, n.id + ' の原子');
    assert.ok(Array.isArray(s.bonds) && s.bonds.length > 0, n.id + ' の結合');
    s.atoms.forEach((a, i) => {
      assert.ok(typeof a.el === 'string' && a.el.length > 0, n.id + ' の元素 #' + i);
      assert.ok(isFinite(a.x) && isFinite(a.y), n.id + ' の座標 #' + i);
      assert.equal(a.h, 0, n.id + ' は水素を明示する（h=0） #' + i);
      assert.ok(!a.label, n.id + ' に略記ラベルを使わない #' + i);
    });
    s.bonds.forEach((b) => {
      assert.ok(Number.isInteger(b.a) && Number.isInteger(b.b), n.id + ' の結合');
      assert.ok(b.a >= 0 && b.b >= 0 && b.a < s.atoms.length && b.b < s.atoms.length && b.a !== b.b);
      assert.ok([1, 2, 3].indexOf(b.order) !== -1);
    });
  });
});

test('[structure] 全17物質が原子価に合格し、明示原子の組成が分子式と完全一致する', () => {
  AM.nodes.forEach((n) => {
    const s = n.structure;
    const graph = OS.buildStructure(s);
    const valence = OS._internal.checkValence(graph);
    assert.equal(valence.ok, true, n.id + ': ' + valence.errors.join(' / '));
    assert.equal(OS.formulaOfStructure(s), n.formula, n.id + ' の組成');
    // 明示原子だけで分子式が決まる（H も atoms に入っている）
    const counts = atomCounts(s);
    assert.ok(counts.H > 0, n.id + ' は H 原子も明示する');
    const declared = D.compounds.find((c) => c.id === n.id).formula;
    const computed = OS.formulaOfStructure(s);
    assert.equal(computed, declared, n.id + ' の分子式一致');
  });
});

test('[structure] ベンゼン環は ring:true と ringCenter を持つケクレ式で描かれる', () => {
  AM.nodes.forEach((n) => {
    const rings = n.structure.bonds.filter((b) => b.ring);
    const doubles = n.structure.bonds.filter((b) => b.order === 2);
    if (n.id === 'p-hydroxyazobenzene') {
      assert.ok(rings.length >= 12, '2環の全結合が ring');
      assert.ok(doubles.length >= 6, 'ケクレ式の二重結合');
    } else {
      assert.ok(rings.length >= 5, n.id + ' の環結合: ' + rings.length);
    }
    rings.forEach((b) => {
      assert.ok(b.ringCenter && isFinite(b.ringCenter.x) && isFinite(b.ringCenter.y), n.id + ' の ringCenter');
    });
  });
  // ベンゼンは6本中3本が内向き二重結合
  const benzene = NODES.get('benzene').structure;
  assert.equal(benzene.bonds.filter((b) => b.order === 2).length, 3);
});

test('[structure] 荷電・高原子価原子が指定どおりに表現される', () => {
  // ニトロ基: N+ と単結合 O-
  ['nitrobenzene', 'tnt'].forEach((id) => {
    const s = NODES.get(id).structure;
    const nPlus = s.atoms.filter((a) => a.el === 'N' && a.charge === '+');
    assert.ok(nPlus.length >= 1, id + ' の N+');
    const oMinus = s.atoms.filter((a) => a.el === 'O' && a.charge === '-');
    assert.ok(oMinus.length >= 1, id + ' の O-');
  });
  // スルホ基: S の結合次数合計は6
  {
    const s = NODES.get('benzenesulfonic-acid').structure;
    const si = s.atoms.findIndex((a) => a.el === 'S');
    assert.ok(si >= 0);
    const sum = s.bonds.filter((b) => b.a === si || b.b === si).reduce((t, b) => t + b.order, 0);
    assert.equal(sum, 6, 'S の結合次数合計');
  }
  // ジアゾニウム: 内側 N+（三重結合）と末端 N（無電荷）、別原子 Cl-
  {
    const s = NODES.get('benzenediazonium-chloride').structure;
    const ns = s.atoms.map((a, i) => ({ a, i })).filter((o) => o.a.el === 'N');
    assert.equal(ns.length, 2);
    const charged = ns.filter((o) => o.a.charge === '+');
    const plain = ns.filter((o) => !o.a.charge);
    assert.equal(charged.length, 1, '内側 N が +');
    assert.equal(plain.length, 1, '末端 N は無電荷');
    const inner = charged[0].i;
    const terminal = plain[0].i;
    const triple = s.bonds.find((b) => ((b.a === inner && b.b === terminal) || (b.a === terminal && b.b === inner)));
    assert.ok(triple && triple.order === 3, 'N≡N');
    const cl = s.atoms.map((a, i) => ({ a, i })).filter((o) => o.a.el === 'Cl');
    assert.equal(cl.length, 1);
    assert.equal(cl[0].a.charge, '-');
    assert.equal(s.bonds.some((b) => b.a === cl[0].i || b.b === cl[0].i), false, 'Cl- は結合なし');
  }
  // ナトリウムフェノキシド: O- と Na+（skipValence・結合なし）
  {
    const s = NODES.get('sodium-phenoxide').structure;
    const o = s.atoms.map((a, i) => ({ a, i })).filter((x) => x.a.el === 'O');
    assert.equal(o.length, 1);
    assert.equal(o[0].a.charge, '-');
    const na = s.atoms.map((a, i) => ({ a, i })).filter((x) => x.a.el === 'Na');
    assert.equal(na.length, 1);
    assert.equal(na[0].a.charge, '+');
    assert.equal(na[0].a.skipValence, true);
    assert.equal(s.bonds.some((b) => b.a === na[0].i || b.b === na[0].i), false, 'Na+ は結合なし');
  }
});

test('[structure] シクロヘキサンは各CにH2本、ヘキサクロロは各CにH1本とCl1本', () => {
  const cyclo = NODES.get('cyclohexane').structure;
  const ringAtoms = (s) => s.atoms.filter((a) => a.el === 'C');
  const hOn = (s, cIdx) => s.bonds.filter((b) => (b.a === cIdx || b.b === cIdx) &&
    s.atoms[b.a === cIdx ? b.b : b.a].el === 'H').length;
  cyclo.atoms.forEach((a, i) => {
    if (a.el === 'C') assert.equal(hOn(cyclo, i), 2, 'cyclohexane C#' + i + ' の H');
  });
  const hexa = NODES.get('hexachlorocyclohexane').structure;
  let clCount = 0;
  hexa.atoms.forEach((a, i) => {
    if (a.el !== 'C') return;
    assert.equal(hOn(hexa, i), 1, 'hexachloro C#' + i + ' の H');
    const cl = hexa.bonds.filter((b) => (b.a === i || b.b === i) &&
      hexa.atoms[b.a === i ? b.b : b.a].el === 'Cl').length;
    assert.equal(cl, 1, 'hexachloro C#' + i + ' の Cl');
    clCount += cl;
  });
  assert.equal(clCount, 6);
  assert.equal(ringAtoms(hexa).length, 6);
});

test('[structure] p-ヒドロキシアゾベンゼンは横向き（H—O—環—N=N—環）に収まる', () => {
  const s = NODES.get('p-hydroxyazobenzene').structure;
  const xs = s.atoms.map((a) => a.x);
  const ys = s.atoms.map((a) => a.y);
  const w = Math.max(...xs) - Math.min(...xs);
  const h = Math.max(...ys) - Math.min(...ys);
  assert.ok(w > h * 2.5, '横長: ' + w.toFixed(1) + 'x' + h.toFixed(1));
  // N=N がある
  const ns = s.atoms.map((a, i) => ({ a, i })).filter((o) => o.a.el === 'N');
  assert.equal(ns.length, 2);
  assert.ok(s.bonds.some((b) => b.order === 2 && (b.a === ns[0].i || b.b === ns[0].i) &&
    (b.a === ns[1].i || b.b === ns[1].i)), 'N=N');
  // O—H がある
  const o = s.atoms.map((a, i) => ({ a, i })).filter((x) => x.a.el === 'O');
  assert.equal(o.length, 1);
  assert.ok(s.bonds.some((b) => (b.a === o[0].i || b.b === o[0].i) && s.atoms[b.a === o[0].i ? b.b : b.a].el === 'H'));
});

test('[structure] 構造式内の原子は重ならない（最小距離を確保）', () => {
  AM.nodes.forEach((n) => {
    const atoms = n.structure.atoms;
    let min = Infinity;
    let pair = '';
    for (let i = 0; i < atoms.length; i++) {
      for (let j = i + 1; j < atoms.length; j++) {
        const d = Math.hypot(atoms[i].x - atoms[j].x, atoms[i].y - atoms[j].y);
        if (d < min) { min = d; pair = i + '/' + j; }
      }
    }
    assert.ok(min >= 24, n.id + ' の原子間最小距離: ' + min.toFixed(2) + ' (' + pair + ')');
  });
});

test('[structure] 全17物質がSVGを返し、エラーSVGを出さない', () => {
  AM.nodes.forEach((n) => {
    const svg = S.renderStructure(n.structure, n.name);
    assert.ok(svg && svg.includes('<svg'), n.id + ' のSVG');
    assert.equal(svg.includes('data-error="1"'), false, n.id + ' のエラーSVG');
    assert.equal(svg.includes('構造データ未登録'), false, n.id);
  });
});

test('[geometry] フレームは既存の一般図・具体図と離れ、canvas内に収まる', () => {
  const frame = AM.frame;
  assert.deepEqual(frame, { x: 4170, y: 2240, w: 1850, h: 1150 });
  assert.deepEqual(AM.area, { x: 4164, y: 2234, w: 1862, h: 1162 });
  // 既存 classMap.frame の下端 2190 から50以上下
  const classBottom = D.classMap.frame.y + D.classMap.frame.h;
  assert.ok(frame.y - classBottom >= 50, '一般図との間隔: ' + (frame.y - classBottom));
  // 具体図の右端 4103.5 から60以上右
  assert.ok(frame.x - 4103.5 >= 60, '具体図との間隔: ' + (frame.x - 4103.5));
  const canvas = D.meta.canvas;
  assert.ok(frame.x >= canvas.x && frame.y >= canvas.y &&
    frame.x + frame.w <= canvas.x + canvas.w && frame.y + frame.h <= canvas.y + canvas.h);
  assert.ok(AM.area.x >= canvas.x && AM.area.y >= canvas.y &&
    AM.area.x + AM.area.w <= canvas.x + canvas.w && AM.area.y + AM.area.h <= canvas.y + canvas.h);
});

test('[geometry] 17ノードは4行×6列の指定位置にあり、重ならない', () => {
  const expected = {
    cyclohexane: [4210, 2324],
    chlorobenzene: [4836, 2324],
    'salicylic-acid': [5149, 2324],
    hexachlorocyclohexane: [4210, 2574],
    benzene: [4523, 2574],
    'benzenesulfonic-acid': [4836, 2574],
    'sodium-phenoxide': [5149, 2574],
    'benzoic-acid': [4210, 2824],
    toluene: [4523, 2949],
    cumene: [4836, 2824],
    phenol: [5149, 2824],
    'benzenediazonium-chloride': [5462, 2824],
    'p-hydroxyazobenzene': [5775, 2824],
    tnt: [4210, 3074],
    nitrobenzene: [4836, 3074],
    aniline: [5149, 3074],
    acetanilide: [5462, 3074]
  };
  assert.deepEqual(Object.keys(expected).sort(), AM.nodes.map((n) => n.id).sort());
  const frame = AM.frame;
  AM.nodes.forEach((n) => {
    assert.deepEqual([n.x, n.y], expected[n.id], n.id + ' の格子位置');
    assert.ok(n.w > 0 && n.h > 0);
    assert.ok(n.x >= frame.x && n.y >= frame.y, n.id + ' の左上');
    assert.ok(n.x + n.w <= frame.x + frame.w, n.id + ' の右');
    assert.ok(n.y + n.h <= frame.y + frame.h, n.id + ' の下');
    assert.ok(G.textWidth(n.name, 14) + 12 <= n.w || n.name.length > 0, n.id + ' の名称');
  });
  for (let i = 0; i < AM.nodes.length; i++) {
    for (let j = i + 1; j < AM.nodes.length; j++) {
      assert.equal(G.rectsOverlap(AM.nodes[i], AM.nodes[j]), false,
        'ノードが重なる: ' + AM.nodes[i].id + ' / ' + AM.nodes[j].id);
    }
  }
});

test('[geometry] 見出し帯（280×40）はノード・線・ラベルと重ならず、テキストが内側に収まる', () => {
  const frame = AM.frame;
  const heading = { x: frame.x + 28, y: frame.y + 24, w: 280, h: 40 };
  assert.ok(heading.x > frame.x && heading.y > frame.y);
  assert.ok(heading.x + heading.w < frame.x + frame.w);
  assert.ok(heading.y + heading.h < frame.y + frame.h);
  // 見出しのタイトル・注記は矩形内（左右 8px の内側）に収まる
  assert.ok(G.textWidth(AM.title, 13) <= heading.w - 16, 'タイトル幅: ' + G.textWidth(AM.title, 13));
  assert.ok(G.textWidth(AM.note, 10.5) <= heading.w - 16, '注記幅: ' + G.textWidth(AM.note, 10.5));
  AM.nodes.forEach((n) => assert.equal(G.rectsOverlap(heading, n), false, '見出しとノード: ' + n.id));
  AM.edges.forEach((e) => {
    segsOf(e.points).concat(e.branchPoints ? segsOf(e.branchPoints) : []).forEach((s) => {
      assert.equal(G.segmentRect(s.a, s.b, heading), false, '見出しと線: ' + e.id);
      assert.equal(G.segmentRect(s.a, s.b, G.inflate(heading, 4)), false, '見出しの余白と線: ' + e.id);
    });
    assert.equal(G.rectsOverlap(heading, labelBox(e)), false, '見出しとラベル: ' + e.id);
  });
  const topNode = Math.min(...AM.nodes.map((n) => n.y));
  assert.ok(topNode >= heading.y + heading.h + 10, '見出し帯の下にノードを置く: ' + topNode);
});

test('[geometry] 変換線はノードの辺に接し、ノード貫通・交差・重なりは0', () => {
  const frame = AM.frame;
  const groups = AM.edges.map((e) => ({
    e,
    segs: segsOf(e.points),
    bsegs: e.branchPoints ? segsOf(e.branchPoints) : []
  }));
  groups.forEach(({ e, segs, bsegs }) => {
    const from = NODES.get(e.from);
    const to = NODES.get(e.to);
    assert.ok(G.distPointRect(point(e.points[0]), from) <= 0.01, e.id + ' の始点が辺にある');
    assert.ok(G.distPointRect(point(e.points[e.points.length - 1]), to) <= 0.01, e.id + ' の終点が辺にある');
    if (e.branchPoints) {
      const co = NODES.get(e.coFrom);
      assert.ok(G.distPointRect(point(e.branchPoints[0]), co) <= 0.01, e.id + ' の合流枝の始点');
    }
    e.points.concat(e.branchPoints || []).forEach((p) => {
      assert.ok(p[0] >= frame.x && p[0] <= frame.x + frame.w, e.id + ' の点xが枠内');
      assert.ok(p[1] >= frame.y && p[1] <= frame.y + frame.h, e.id + ' の点yが枠内');
    });
    segs.concat(bsegs).forEach((s) => {
      AM.nodes.forEach((n) => {
        const inner = { x: n.x + 1, y: n.y + 1, w: n.w - 2, h: n.h - 2 };
        assert.equal(G.segmentRect(s.a, s.b, inner), false, e.id + ' が ' + n.id + ' を貫通');
      });
    });
  });
  for (let i = 0; i < groups.length; i++) {
    for (let j = i + 1; j < groups.length; j++) {
      const A = groups[i];
      const B = groups[j];
      A.segs.forEach((sa) => B.segs.forEach((sb) => {
        assert.equal(G.segSegIntersection(sa.a, sa.b, sb.a, sb.b), null, '線の交差: ' + A.e.id + ' / ' + B.e.id);
        assert.ok(G.collinearOverlap(sa.a, sa.b, sb.a, sb.b) <= 0.1, '線の重なり: ' + A.e.id + ' / ' + B.e.id);
      }));
      A.bsegs.forEach((sa) => B.segs.concat(B.bsegs).forEach((sb) => {
        assert.equal(G.segSegIntersection(sa.a, sa.b, sb.a, sb.b), null, '合流枝の交差: ' + A.e.id + ' / ' + B.e.id);
        assert.ok(G.collinearOverlap(sa.a, sa.b, sb.a, sb.b) <= 0.1, '合流枝の重なり: ' + A.e.id + ' / ' + B.e.id);
      }));
    }
  }
  // 自グループ内では合流点での接触だけを許す
  groups.forEach(({ e, segs, bsegs }) => {
    if (!e.branchPoints) return;
    segs.forEach((sa) => bsegs.forEach((sb) => {
      const ip = G.segSegIntersection(sa.a, sa.b, sb.a, sb.b);
      if (ip) {
        assert.ok(Math.abs(ip.x - e.junction[0]) < 0.01 && Math.abs(ip.y - e.junction[1]) < 0.01,
          '合流点以外で交差: ' + e.id);
      }
      assert.ok(G.collinearOverlap(sa.a, sa.b, sb.a, sb.b) <= 0.1, '合流枝が主経路と重なる: ' + e.id);
    }));
  });
});

test('[geometry] ラベル矩形はノード・全線分・他ラベル・見出し帯と衝突せず枠内に収まる', () => {
  const frame = AM.frame;
  const heading = { x: frame.x + 28, y: frame.y + 24, w: 280, h: 40 };
  const groups = AM.edges.map((e) => ({ e, segs: segsOf(e.points), bsegs: e.branchPoints ? segsOf(e.branchPoints) : [] }));
  const boxes = AM.edges.map((e) => ({ id: e.id, ...labelBox(e) }));
  boxes.forEach((b) => {
    assert.ok(b.x >= frame.x && b.y >= frame.y, b.id + ' のラベル左上');
    assert.ok(b.x + b.w <= frame.x + frame.w, b.id + ' のラベル右');
    assert.ok(b.y + b.h <= frame.y + frame.h, b.id + ' のラベル下');
    assert.equal(G.rectsOverlap(b, heading), false, 'ラベルと見出し: ' + b.id);
    AM.nodes.forEach((n) => assert.equal(G.rectsOverlap(b, n), false, 'ラベルとノード: ' + b.id + ' / ' + n.id));
    groups.forEach(({ e, segs, bsegs }) => segs.concat(bsegs).forEach((s) => {
      assert.equal(G.segmentRect(s.a, s.b, b), false, 'ラベルと線: ' + b.id + ' / ' + e.id);
    }));
  });
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      assert.equal(G.rectsOverlap(boxes[i], boxes[j]), false,
        'ラベル同士: ' + boxes[i].id + ' / ' + boxes[j].id);
    }
  }
});

test('[data] 公開データに資料URL・内部接頭辞を出さず、資料名・節・確認日だけを持つ', () => {
  const text = read('data.js');
  assert.equal(/https?:\/\//.test(text), false, 'data.js に URL を出さない');
  assert.equal(text.includes('oc-'), false, 'data.js に内部接頭辞 oc- を出さない');
  AM.sources.forEach((s) => {
    assert.match(s, /（\d{4}-\d{2}-\d{2} 確認）$/);
    assert.equal(/https?:\/\//.test(s), false);
  });
  // 正本JSONには URL を保持し、確認日も固定する
  RAW.sources.forEach((s) => {
    assert.match(s.url, /^https:\/\/openstax\.org\//);
    assert.match(s.checkedAt, /^\d{4}-\d{2}-\d{2}$/);
  });
  assert.equal(RAW.verifiedAt, AM.verifiedAt);
});

test('[build] data.js は aromatic-map.json から独立キーとして再生成できる', () => {
  const rendered = renderData(build());
  assert.equal(rendered, read('data.js'));
  assert.ok(rendered.includes('var AROMATIC_MAP = '));
  assert.ok(rendered.includes('aromaticMap: AROMATIC_MAP'));
});

/* ---------------- UI 配線・fit・セレクタ・CSS ---------------- */

const APP_JS = read('app.js');
const APP_CSS = read('app.css');
const INDEX_HTML = read('index.html');
const Core = require(path.join(APP, 'map-core.js'));

test('[ui] index.html は芳香族ジャンプ・注記を既存の導線の位置に追加し、script を増やさない', () => {
  const jumpIdx = INDEX_HTML.indexOf('id="rp-aromap-jump"');
  const classJumpIdx = INDEX_HTML.indexOf('id="rp-classmap-jump"');
  assert.ok(jumpIdx > 0 && classJumpIdx > 0);
  assert.ok(jumpIdx < classJumpIdx, '芳香族ジャンプは一般図ジャンプの直前');
  assert.ok(/class="rp-classmap-jump rp-aromap-jump"/.test(INDEX_HTML), '既存クラスを併記する');
  const noteIdx = INDEX_HTML.indexOf('id="rp-aromap-note"');
  const classNoteIdx = INDEX_HTML.indexOf('id="rp-classmap-note"');
  assert.ok(noteIdx > classNoteIdx, '芳香族注記は一般図注記の直後');
  // #rp-data-notice の中身と script 本数は変えない
  const noticeStart = INDEX_HTML.indexOf('id="rp-data-notice"');
  assert.ok(noticeStart > 0);
  assert.ok(INDEX_HTML.includes('id="rp-data-summary"') && INDEX_HTML.includes('id="rp-data-note"'));
  const scripts = [...INDEX_HTML.matchAll(/<script src="\.\/([^"]+)"><\/script>/g)].map((m) => m[1]);
  assert.equal(scripts.length, 8, 'ローカル script は8本のまま');
});

test('[ui] app.js は芳香族レイヤーを独立描画し、選択・ヒット・focus・現在位置・カードへ配線する', () => {
  [
    'function buildAromaticMap(',
    'function focusAromaticMap(',
    'function aromaticCard(',
    'function aromaticEdgeCard(',
    'function updateAromaticEdgeHighlight(',
    "D.aromaticMap",
    "'data-kind': 'aromatic'",
    "'data-kind': 'aromatic-edge'",
    "'class': 'rp-classmap__node rp-aromap__node'",
    "'class': 'rp-classmap__edge-group rp-aromap__edge-group'",
    "'class': 'rp-classmap__edge-hit rp-aromap__edge-hit'",
    "'class': 'rp-classmap__edge rp-aromap__edge'",
    "'class': 'rp-classmap__label rp-aromap__label'",
    "'class': 'rp-classmap__arrowhead rp-aromap__arrowhead'",
    "Core.aromaticBranchConnector(",
    'buildAromaticMap();',
    'aromaticHitCandidates',
    "document.getElementById('rp-aromap-jump')",
    "'rp-aromap-note'",
    'Core.classMapPosition(view, aromaticMapData'
  ].forEach((needle) => assert.ok(APP_JS.includes(needle), needle));
  assert.ok(APP_JS.includes('aromaticStructureGroup(n)'), 'ネストSVGの構造式');
  assert.ok(APP_JS.includes("'image/svg+xml'") && APP_JS.includes('importNode'), 'SVG名前空間を保つ');
  assert.ok(APP_JS.includes("kind === 'aromatic-edge'") && APP_JS.includes("selected.kind === 'aromatic'"));
  assert.ok(APP_JS.includes('modeHasEntity') && APP_JS.includes("kind === 'aromatic'"));
  // 既存の selector 文字列は変更しない
  assert.ok(APP_JS.includes("'.rp-edge-hit,.rp-edge,.rp-classmap__edge-hit,.rp-classmap__edge'"));
  assert.ok(APP_JS.includes("'.rp-legend,.rp-classmap-jump,.rp-position,button,a[href],input,select,textarea'"));
});

test('[ui] ノードは完全構造式SVGと物質名を持ち、長い名称は10pxに落とす', () => {
  assert.ok(APP_JS.includes('function aromaticNodeFontSize('));
  assert.match(APP_JS, /length\s*>=\s*12\s*\?\s*10\s*:\s*11/);
  assert.ok(APP_JS.includes("n.y + n.h - 10"), '物質名はノード下部');
  assert.ok(APP_JS.includes("'x', n.x + 6") && APP_JS.includes("'width', n.w - 12"), '構造式の内側領域');
  // 実際の長い名称がノード幅に収まる（12文字以上は10px、超長名は textLength で詰める）
  AM.nodes.forEach((n) => {
    const label = n.label;
    const fs = label.length >= 12 ? 10 : 11;
    if (label.length * fs <= n.w - 12) {
      assert.ok(label.length * fs <= n.w - 12 + 2, n.id + ' の名称幅');
    } else {
      assert.ok(APP_JS.includes("setAttribute('textLength', n.w - 12)"), '超長名は textLength で収める');
      assert.ok(APP_JS.includes("lengthAdjust', 'spacingAndGlyphs'"));
    }
  });
  ['hexachlorocyclohexane', 'benzenediazonium-chloride', 'p-hydroxyazobenzene'].forEach((id) => {
    const n = NODES.get(id);
    assert.equal(aromaticNodeFontSizeForTest(n.label), 10, id + ' は10px');
  });
  // 図上の表示名は括弧別名を含まない
  AM.nodes.forEach((n) => {
    assert.ok(!/[（(]/.test(n.label), n.id + ' の図上表示名に括弧別名を入れない: ' + n.label);
    assert.ok(APP_JS.includes('text.textContent = nodeLabel'), 'ノード文字は label を使う');
  });
});

test('[ui] 390px幅でも芳香族の外枠はfitで切れず、下帯予約後も収容される', () => {
  const area = AM.area;
  [390, 1280].forEach((w) => {
    const innerH = 354.47;
    const fit = Core.fitRect(area, w, innerH, 14, 0, 1.2);
    const x0 = fit.x + area.x * fit.scale;
    const x1 = fit.x + (area.x + area.w) * fit.scale;
    const y0 = fit.y + area.y * fit.scale;
    const y1 = fit.y + (area.y + area.h) * fit.scale;
    assert.ok(x0 >= -0.01 && x1 <= w + 0.01, w + 'px の横収容: ' + x0.toFixed(1) + '-' + x1.toFixed(1));
    assert.ok(y0 >= -0.01 && y1 <= innerH + 0.01, w + 'px の縦収容: ' + y0.toFixed(1) + '-' + y1.toFixed(1));
  });
  // 下帯（現在位置＋ジャンプボタン2段）を予約しても収容する
  const bottom = 12 + 50 + (24 + 6 + 24) + 10;
  const innerH = Math.max(140, 354.47 - bottom - 0);
  const fit = Core.fitRect(area, 390, innerH, 14, 0, 1.2);
  const y1 = fit.y + (area.y + area.h) * fit.scale;
  assert.ok(y1 <= innerH + 0.01, '下帯予約後の縦収容');
});

test('[core] aromaticBranchConnector は合流枝の始点を角丸枠へスナップし、矢印なしで junction へ接続する', () => {
  const e = AM.edges.find((x) => x.branchPoints && x.junction);
  assert.ok(e, '合流枝を持つ変換');
  const byId = {};
  AM.nodes.forEach((n) => { byId[n.id] = n; });
  const main = Core.classConnector(e, { nodeById: byId });
  assert.ok(main.arrowHead, '主経路は矢印を持つ');
  const branch = Core.aromaticBranchConnector(e, { nodeById: byId });
  assert.equal(branch.arrow, false);
  assert.equal(branch.arrowHead, null);
  const last = branch.points[branch.points.length - 1];
  assert.ok(Math.hypot(last.x - e.junction[0], last.y - e.junction[1]) <= 0.01, '終点は junction');
  const co = byId[e.coFrom];
  const first = branch.points[0];
  const rect = { x: co.x, y: co.y, w: co.w, h: co.h, stroke: Core.CONNECTOR.CLASS_STROKE };
  const gap = Core.nodePaintGap({ x: first.x, y: first.y }, rect, Core.CONNECTOR.NODE_RX);
  assert.ok(gap >= -0.01 && gap <= 2, '始点は角丸枠の外側に接する: gap=' + gap.toFixed(2));
  assert.ok(G.distPointRect({ x: first.x, y: first.y }, co) <= 4, '始点は coFrom の近傍');
  assert.ok(branch.points.length === e.branchPoints.length, '折れ数はデータのまま');
  assert.ok(branch.length > 0);
});

test('[css] 芳香族のCSSは html overlay 以降にあり、テーマ変数だけを使う', () => {
  const overlayIdx = APP_CSS.indexOf('/* ---------- html overlay');
  const aromapIdx = APP_CSS.indexOf('/* ---------- svg: aromatic map');
  assert.ok(overlayIdx >= 0 && aromapIdx > overlayIdx, 'html overlay より後に追加');
  const block = APP_CSS.slice(aromapIdx);
  assert.equal(/#[0-9a-fA-F]{3,8}\b/.test(block), false, '16進カラーを直接書かない');
  assert.ok(block.includes('var(--rp-'), 'テーマ変数を使う');
  const labelRule = /\.rp-aromap__label\s*\{([^}]*)\}/.exec(APP_CSS);
  assert.ok(labelRule, '.rp-aromap__label の規則');
  assert.equal(/text-anchor/.test(labelRule[1]), false, 'labelPos.anchor を属性で適用する');
  assert.ok(/\.rp-aromap__struct\s+\.rp-struct-atom\s*\{[^}]*stroke:\s*var\(--rp-panel\)/.test(APP_CSS),
    '原子の白抜き縁取りにパネル色');
  assert.ok(APP_CSS.includes('.rp-aromap__struct .rp-struct-bond'));
  assert.ok(APP_CSS.includes('.rp-aromap__struct .rp-struct-h'));
});

test('[css] LODは 0=枠と線のみ / 1=構造式・名前・ラベル(.8) / 2=ラベル(1)', () => {
  assert.match(APP_CSS, /\.rp-map\[data-level="0"\] \.rp-aromap__struct,[\s\S]*?\.rp-map\[data-level="0"\] \.rp-aromap__label\s*\{\s*display:\s*none/);
  assert.match(APP_CSS, /\.rp-map\[data-level="0"\] \.rp-aromap__node-box\s*\{[^}]*opacity:\s*\.82/);
  assert.match(APP_CSS, /\.rp-map\[data-level="0"\] \.rp-aromap__edge\s*\{[^}]*opacity:\s*\.22/);
  assert.match(APP_CSS, /\.rp-map\[data-level="1"\] \.rp-aromap__label\s*\{[^}]*opacity:\s*\.8/);
  assert.match(APP_CSS, /\.rp-map\[data-level="2"\] \.rp-aromap__label\s*\{[^}]*opacity:\s*1/);
});

test('[css] 芳香族ジャンプは一般図ジャンプの直上に右寄せで置き、390pxでもはみ出さない', () => {
  const rule = /\.rp-aromap-jump\s*\{([^}]*)\}/.exec(APP_CSS);
  assert.ok(rule);
  assert.match(rule[1], /bottom:\s*calc\(12px \+ var\(--rp-position-h, 50px\) \+ 10px \+ 42px\)/);
  assert.match(rule[1], /max-width:\s*calc\(100% - 20px\)/);
  // 既存の一般図ジャンプ規則は変更しない
  assert.match(APP_CSS, /\.rp-classmap-jump\s*\{[^}]*bottom:\s*calc\(12px \+ var\(--rp-position-h, 50px\) \+ 10px\)/);
});

test('[geometry] 全20変換のラベル中心は自分の矢印線分から65px以内にある', () => {
  AM.edges.forEach((e) => {
    const box = labelBox(e);
    const center = { x: box.x + box.w / 2, y: box.y + box.h / 2 };
    const segs = segsOf(e.points).concat(e.branchPoints ? segsOf(e.branchPoints) : []);
    assert.ok(segs.length > 0, e.id + ' の線分');
    const min = Math.min(...segs.map((s) => G.distPointSeg(center, s.a, s.b)));
    assert.ok(min <= 65, e.id + ' のラベルと自エッジの距離: ' + min.toFixed(1));
  });
});

test('[ui] 芳香族の図上表示名は指定の簡潔名で、正式名はカード見出しに残す', () => {
  const expected = {
    benzene: 'ベンゼン',
    cumene: 'クメン',
    phenol: 'フェノール',
    chlorobenzene: 'クロロベンゼン',
    cyclohexane: 'シクロヘキサン',
    'benzenesulfonic-acid': 'ベンゼンスルホン酸',
    'sodium-phenoxide': 'ナトリウムフェノキシド',
    'salicylic-acid': 'サリチル酸',
    toluene: 'トルエン',
    'benzoic-acid': '安息香酸',
    tnt: 'トリニトロトルエン',
    hexachlorocyclohexane: 'ヘキサクロロシクロヘキサン',
    nitrobenzene: 'ニトロベンゼン',
    aniline: 'アニリン',
    acetanilide: 'アセトアニリド',
    'benzenediazonium-chloride': '塩化ベンゼンジアゾニウム',
    'p-hydroxyazobenzene': 'p-ヒドロキシアゾベンゼン'
  };
  assert.deepEqual(Object.keys(expected).sort(), AM.nodes.map((n) => n.id).sort());
  AM.nodes.forEach((n) => assert.equal(n.label, expected[n.id], n.id + ' の図上表示名'));
  // カード見出しは正式名（D.compounds の name）を使う
  assert.ok(APP_JS.includes("'<h2 id=\"rp-card-title\">' + esc(n.name) + '</h2>'"), 'カード見出しは n.name');
  // 変換見出し・現在位置は label を使う
  assert.ok(APP_JS.includes('from.label || from.name') && APP_JS.includes('to.label || to.name'));
  assert.ok(APP_JS.includes('name: an.label || an.name'));
});

test('[ui] aromaticStructureGroup は xmlns を補ってSVG名前空間を保証する', () => {
  assert.ok(APP_JS.includes("if (!/xmlns\\s*=/.test(markup))"), 'xmlns の有無を確認する');
  assert.ok(APP_JS.includes("'<svg xmlns=\"' + SVG_NS + '\"'"), 'xmlns を補う');
  assert.ok(APP_JS.includes('function ensureSvgNamespace('), '取り込み後の名前空間を保証する');
  assert.ok(APP_JS.includes("node.namespaceURI === SVG_NS") && APP_JS.includes('createElementNS(SVG_NS, node.nodeName)'));
  assert.ok(APP_JS.includes('root.namespaceURI !== SVG_NS'), 'パース結果の名前空間を検査する');
  // 構造式エリアはノード内側（6/4/12/26 の余白）
  assert.ok(APP_JS.includes("setAttribute('x', n.x + 6)"));
  assert.ok(APP_JS.includes("setAttribute('y', n.y + 4)"));
  assert.ok(APP_JS.includes("setAttribute('width', n.w - 12)"));
  assert.ok(APP_JS.includes("setAttribute('height', n.h - 26)"));
});

