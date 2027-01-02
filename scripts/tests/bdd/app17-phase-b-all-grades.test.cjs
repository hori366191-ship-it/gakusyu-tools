'use strict';

/**
 * BDD 受け入れテスト: app17 形声「音＝Stage 1 青色古文字そのまま（完全一律 A）」本番統合
 * ＆ Phase B 小 3〜小 6（786 字 → 全 1,026 字）イラスト廃止・古文字アニメーション一気通貫展開
 *
 * Red -> Green 検証用（親エージェント管理・サブエージェント改変禁止）
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const { checkV2 } = require('../../app17/check-v2.cjs');
const { checkEtymologyQuality } = require('../../app17/check-etymology-quality.cjs');

const ROOT = path.resolve(__dirname, '../../..');
const APP_DIR = path.join(ROOT, 'site', 'app17');

function createMockCanvas() {
  const ctx2d = {
    save() {},
    restore() {},
    scale() {},
    translate() {},
    rotate() {},
    transform() {},
    setTransform() {},
    clearRect() {},
    fillRect() {},
    strokeRect() {},
    beginPath() {},
    closePath() {},
    moveTo() {},
    lineTo() {},
    bezierCurveTo() {},
    quadraticCurveTo() {},
    arc() {},
    ellipse() {},
    rect() {},
    fill() {},
    stroke() {},
    clip() {},
    drawImage() {},
    createLinearGradient() { return { addColorStop() {} }; },
    createRadialGradient() { return { addColorStop() {} }; },
    createPattern() { return {}; },
    getImageData(_x, _y, w, h) {
      return { width: w, height: h, data: new Uint8ClampedArray(Math.max(4, w * h * 4)) };
    },
    putImageData() {},
    createImageData(w, h) {
      return { width: w, height: h, data: new Uint8ClampedArray(Math.max(4, w * h * 4)) };
    },
    setLineDash() {},
    measureText() { return { width: 10 }; },
    fillText() {},
    strokeText() {},
  };
  return {
    width: 512,
    height: 512,
    style: {},
    getContext(type) {
      if (type === '2d') return ctx2d;
      return null;
    },
    toDataURL() {
      return 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
    },
  };
}

function createFakeDocument() {
  class FakeElement {
    constructor(tagName) {
      this.tagName = String(tagName || '').toLowerCase();
      this.attributes = Object.create(null);
      this.children = [];
      this.parentNode = null;
      this.style = {};
      this._innerHTML = '';
      this.textContent = '';
    }
    setAttribute(name, value) { this.attributes[name] = String(value); }
    setAttributeNS(_ns, name, value) { this.attributes[name] = String(value); }
    getAttribute(name) {
      return Object.prototype.hasOwnProperty.call(this.attributes, name) ? this.attributes[name] : null;
    }
    hasAttribute(name) { return Object.prototype.hasOwnProperty.call(this.attributes, name); }
    removeAttribute(name) { delete this.attributes[name]; }
    appendChild(child) {
      if (child) {
        child.parentNode = this;
        this.children.push(child);
      }
      return child;
    }
    insertBefore(child, ref) {
      if (!child) return child;
      child.parentNode = this;
      const idx = this.children.indexOf(ref);
      if (idx >= 0) this.children.splice(idx, 0, child);
      else this.children.push(child);
      return child;
    }
    removeChild(child) {
      const idx = this.children.indexOf(child);
      if (idx >= 0) {
        this.children.splice(idx, 1);
        child.parentNode = null;
      }
      return child;
    }
    get firstChild() { return this.children[0] || null; }
    get innerHTML() { return this._innerHTML; }
    set innerHTML(v) { this._innerHTML = String(v); }
    querySelectorAll() { return []; }
  }
  return {
    createElementNS(_ns, tag) { return new FakeElement(tag); },
    createElement(tag) {
      if (String(tag).toLowerCase() === 'canvas') return createMockCanvas();
      return new FakeElement(tag);
    },
  };
}

function findAll(node, pred, out = []) {
  if (!node) return out;
  if (pred(node)) out.push(node);
  if (Array.isArray(node.children)) {
    for (const c of node.children) findAll(c, pred, out);
  }
  return out;
}

function hasAncestorWithFilter(node) {
  let cur = node;
  while (cur) {
    const f = cur.getAttribute && cur.getAttribute('filter');
    if (f && f.length > 0) return true;
    cur = cur.parentNode;
  }
  return false;
}

function isEffectivelyVisible(node) {
  let cur = node;
  while (cur) {
    const op = cur.getAttribute && cur.getAttribute('opacity');
    if (op !== null && op !== undefined && Number(op) <= 0.05) return false;
    if (cur.style && cur.style.display === 'none') return false;
    cur = cur.parentNode;
  }
  return true;
}

function loadFullApp17Vm() {
  const indexHtml = fs.readFileSync(path.join(APP_DIR, 'index.html'), 'utf8');
  const scriptRegex = /<script\s+src="\.\/([^"]+\.js)"><\/script>/g;
  const doc = createFakeDocument();
  const ctx = {
    window: {},
    document: doc,
    console,
    Math,
    Number,
    String,
    Boolean,
    Array,
    Object,
    JSON,
    Set,
    Map,
    WeakMap,
    RegExp,
    Error,
    TypeError,
    parseFloat,
    parseInt,
    isNaN,
    isFinite,
    Uint8Array,
    Int32Array,
    Float32Array,
    Float64Array,
    Uint8ClampedArray,
    localStorage: {
      getItem() { return null; },
      setItem() {},
      removeItem() {},
    },
  };
  ctx.globalThis = ctx;
  ctx.self = ctx.window;
  ctx.window.document = doc;
  ctx.window.localStorage = ctx.localStorage;
  vm.createContext(ctx);
  let m;
  while ((m = scriptRegex.exec(indexHtml)) !== null) {
    const rel = m[1];
    if (rel === 'app.js') continue;
    const abs = path.join(APP_DIR, rel);
    if (fs.existsSync(abs)) {
      vm.runInContext(fs.readFileSync(abs, 'utf8'), ctx, { filename: rel });
    }
  }
  return { win: ctx.window, doc };
}

test('Scenario 1: 小1(7字)＋小2(46字)＝全53字の形声Stage0が「意味＝イラスト＋音＝Stage1青古文字そのまま（非フィルタ固定）」で本番描画される', () => {
  const { win, doc } = loadFullApp17Vm();
  const engine = win.APP17V2Engine;
  const itemsByChar = new Map(win.KANJI_ORIGIN_DATA.items.map((it) => [it.char, it]));

  const g1BlueChars = ['草', '花', '空', '字', '校', '町', '村'];
  const g1g2Items = win.KANJI_ORIGIN_DATA.items.filter((it) => it.grade === 1 || it.grade === 2);

  const coloredPhonoChars = [];
  for (const it of g1g2Items) {
    const entry = engine.getV2Entry(it.char);
    const plan = engine.buildStagePlan(entry);
    assert.equal(plan.items[0].kind, 'origin', `小${it.grade}「${it.char}」の先頭ステージは origin であること`);
    const s1 = plan.items[1];
    if (plan.isPhonoColor && s1 && (s1.colorMode === 'split' || s1.colorMode === 'composite')) {
      coloredPhonoChars.push(it.char);
    }
  }

  assert.equal(coloredPhonoChars.length, 53, `小1・小2のStage1青色音部分あり形声文字が53字（7+46）であること (actual=${coloredPhonoChars.length})`);
  for (const c of g1BlueChars) {
    assert.ok(coloredPhonoChars.includes(c), `小1「${c}」が対象53字に含まれていること`);
  }

  // 全53字について p=0 (Stage 0) と p=stops[1]*0.5 (Stage 0->1 中間遷移) の DOM 状態を検証
  for (const ch of coloredPhonoChars) {
    const entry = engine.getV2Entry(ch);
    const plan = engine.buildStagePlan(entry);
    const svg = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const renderer = engine.createStageRenderer(svg, entry, itemsByChar.get(ch));

    // (1) Stage 0 端点 (p = 0)
    renderer.draw(0);
    const originCell = findAll(svg, (n) => n.getAttribute('data-stage') === '0')[0];
    assert.ok(originCell, `「${ch}」に data-stage="0" セルが存在すること`);
    const originPartGroups = findAll(originCell, (n) => n.hasAttribute && n.hasAttribute('data-phono-role'));
    const roles = originPartGroups.map((n) => n.getAttribute('data-phono-role'));
    assert.ok(!roles.includes('phonetic'), `「${ch}」の Stage 0 に音部分イラスト(data-phono-role="phonetic")が描画されていないこと`);

    // Stage 1 青古文字セルが p=0 でも可視かつフィルタ無しで表示されていること
    const blueStage1Cells = findAll(
      svg,
      (n) => n.getAttribute('data-stage') === '1' && n.parentNode && /phonetic|blue/i.test(n.parentNode.getAttribute('data-entity') || n.parentNode.getAttribute('data-layer') || '')
    );
    assert.ok(blueStage1Cells.length >= 1, `「${ch}」に Stage 1 青古文字セルが存在すること`);
    assert.ok(
      blueStage1Cells.some((cell) => isEffectivelyVisible(cell) && !hasAncestorWithFilter(cell)),
      `「${ch}」の Stage 0 (p=0) で Stage 1 青古文字セルが可視かつメタボールフィルタ外でそのまま配置されていること`
    );

    // (2) Stage 0 -> Stage 1 中間 (u = 0.5) でも青古文字セルがメタボールフィルタで歪まないこと
    renderer.draw(plan.stops[1] * 0.5);
    assert.ok(
      blueStage1Cells.some((cell) => isEffectivelyVisible(cell) && !hasAncestorWithFilter(cell)),
      `「${ch}」の Stage 0->1 遷移中 (u=0.5) も Stage 1 青古文字セルが可視かつメタボールフィルタ外で固定維持されていること`
    );
  }
});

test('Scenario 2: 小3〜小6（全786字）でStage0原形イラストが廃止・軽量化され、2〜3段階古文字⇔現代漢字モーフィングとcheckV2全1026字が完全通過する', () => {
  const { win, doc } = loadFullApp17Vm();
  const engine = win.APP17V2Engine;
  const itemsByChar = new Map(win.KANJI_ORIGIN_DATA.items.map((it) => [it.char, it]));

  // 1. N=2 往復サイクルがクランプされず正常に 1 -> 0 -> 1 で動作すること
  const cyc2 = engine.cycleForStageCount(2);
  const cyc3 = engine.cycleForStageCount(3);
  assert.ok(cyc2.total > 0 && cyc2.total < cyc3.total, `2段階の往復周期(${cyc2.total}ms)が3段階(${cyc3.total}ms)より短い固有周期であること`);
  assert.ok(Math.abs(engine.sampleCycle(0, 2) - 1) < 0.01, '2段階の開始は現代漢字(p≈1)であること');
  assert.ok(Math.abs(engine.sampleCycle(cyc2.total / 2, 2) - 0) < 0.01, '2段階の折り返しは最古古文字(p≈0)であること');
  assert.ok(Math.abs(engine.sampleCycle(cyc2.total, 2) - 1) < 0.01, '2段階の終端は現代漢字(p≈1)であること');

  // 2. 小3〜小6（786字）すべてで Stage 0 が省略され、軽量化・レンダリングが成立すること
  const g3to6 = win.KANJI_ORIGIN_DATA.items.filter((it) => it.grade >= 3 && it.grade <= 6);
  assert.equal(g3to6.length, 786, '小3〜小6の総字数が786字（200+202+193+191）であること');

  for (const it of g3to6) {
    const entry = engine.getV2Entry(it.char);
    assert.ok(entry, `小${it.grade}「${it.char}」の v2 エントリが存在すること`);
    assert.equal(entry.illustrationSvg, undefined, `小${it.grade}「${it.char}」から旧 illustrationSvg が撤去されていること`);
    assert.equal(entry.illustrationParts, undefined, `小${it.grade}「${it.char}」から旧 illustrationParts が撤去されていること`);

    const plan = engine.buildStagePlan(entry);
    assert.ok(plan.items.length >= 2 && plan.items.length <= 4, `「${it.char}」の段階数が 2〜4 段階であること (actual=${plan.items.length})`);
    assert.notEqual(plan.items[0].kind, 'origin', `小${it.grade}「${it.char}」に Stage 0 (origin) が含まれないこと`);
    assert.equal(plan.items[0].kind, 'ancient', `小${it.grade}「${it.char}」の先頭ステージ(p=0)が古文字(ancient)であること`);
    assert.equal(plan.items[plan.items.length - 1].kind, 'kanji', `小${it.grade}「${it.char}」の最終ステージ(p=1)が現代漢字(kanji)であること`);
  }

  // 代表字（単色2段「集」、形声赤青3段「湖」、小6複合「警」）で実際に draw(0) / draw(0.5) / draw(1) が例外なく動作すること
  for (const ch of ['集', '寒', '湖', '暗', '温', '戦', '営', '警']) {
    const entry = engine.getV2Entry(ch);
    const svg = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const renderer = engine.createStageRenderer(svg, entry, itemsByChar.get(ch));
    renderer.draw(0);
    renderer.draw(0.5);
    renderer.draw(1);
  }

  // 3. checkV2 が全 1,026 字（小1〜小6）で完全通過すること
  const v2Res = checkV2({
    allowLegacyPhono: false,
    requireGrade: '1,2,3,4,5,6',
  });
  assert.equal(
    v2Res.ok,
    true,
    `全学年 checkV2 に失敗しました:\n${(v2Res.errors || []).slice(0, 30).join('\n')}`
  );
  assert.equal(v2Res.entryCount, 1026, 'v2 登録総数が 1,026 字であること');
});

test('Scenario 3: PUBLISHED_GRADES全6学年解放・小3以降の画風切替ボタン非表示制御・ポータル1026字表記が整っている', () => {
  const appJs = fs.readFileSync(path.join(APP_DIR, 'app.js'), 'utf8');
  const portalHtml = fs.readFileSync(path.join(ROOT, 'site', 'index.html'), 'utf8');

  // PUBLISHED_GRADES に 1〜6 がすべて含まれ、かつ未公開学年用の「準備中」分岐コードも維持されていること
  const pubMatch = appJs.match(/PUBLISHED_GRADES\s*=\s*\[([^\]]+)\]/);
  assert.ok(pubMatch, 'app.js に PUBLISHED_GRADES 配列定義が存在すること');
  const pubGrades = pubMatch[1].split(',').map((s) => Number(s.trim())).filter(Number.isFinite);
  assert.deepEqual(pubGrades, [1, 2, 3, 4, 5, 6], 'PUBLISHED_GRADES が [1, 2, 3, 4, 5, 6] であること');
  assert.ok(appJs.includes('準備中'), '既存契約互換のため未公開学年用の「準備中」分岐コードが保持されていること');

  // 画風ボタン（headerStyleBtn / dialogStyleBtn）に学年判定による表示切替があること
  assert.match(
    appJs,
    /dialogStyleBtn[\s\S]{0,400}grade\s*<=\s*2|grade\s*<=\s*2[\s\S]{0,400}dialogStyleBtn|hasStyleForGrade|supportsArtStyle/,
    'app.js に画風切替ボタンを小1・小2のみに表示する制御が実装されていること'
  );

  // ポータルの app17 説明文が「順次公開予定」「240字」のままではなく全学年・1,026字対応に更新されていること
  assert.doesNotMatch(portalHtml, /240字（3〜6年は順次公開予定）/, 'site/index.html に旧「240字（3〜6年は順次公開予定）」が残っていないこと');
  assert.match(portalHtml, /1[,\s]?026字|小学1〜6年/, 'site/index.html の app17 説明が小学1〜6年（1,026字）対応に更新されていること');
});

test('Scenario 4: 小1〜小6全1026字が自動品質ゲート0件を通過し、歴史ジャンプ・赤青分割・小6補足(originNotes)が100%完備されている', () => {
  for (const grade of [1, 2, 3, 4, 5, 6]) {
    const rep = checkEtymologyQuality({ grade });
    assert.equal(
      rep.summary.totalIssues,
      0,
      `小${grade} の字源品質チェッカーで指摘が残っています (${rep.summary.totalIssues} 件):\n` +
        JSON.stringify(rep, null, 2).slice(0, 2500)
    );
  }

  const { win } = loadFullApp17Vm();
  const engine = win.APP17V2Engine;
  const notes = (win.KANJI_ORIGIN_DATA && win.KANJI_ORIGIN_DATA.originNotes) || {};
  const splits = win.APP17_V2_PHONO_SPLITS || {};
  const jumps = win.APP17_V2_HISTORY_JUMPS || {};
  const glyphs = win.APP17_V2_ANCIENT_GLYPHS || {};

  // 1. 小3〜小6全786字すべてに originNotes が完備されていること（小6の未登録126字を含む全件）
  const missingNotes = [];
  for (const it of win.KANJI_ORIGIN_DATA.items) {
    if (it.grade < 3 || it.grade > 6) continue;
    const n = notes[it.char];
    if (!n || !Array.isArray(n.sections) || n.sections.length === 0) {
      missingNotes.push(`G${it.grade}:${it.char}`);
    }
  }
  assert.deepEqual(missingNotes, [], `小3〜小6で originNotes 未整備の漢字があります (${missingNotes.length} 字): ${missingNotes.slice(0, 30).join(', ')}`);

  // 2. G5「営」「術」の compositeRoles 設定、G5旧字9字の originalForm、G3「練」の金へん誤記解消
  assert.ok(Array.isArray(splits.compositeRoles['営']) && splits.compositeRoles['営'].length === 2, 'G5「営」の compositeRoles が設定されていること');
  assert.ok(Array.isArray(splits.compositeRoles['術']) && splits.compositeRoles['術'].length === 3, 'G5「術」の compositeRoles が設定されていること');

  const renGlyph = glyphs['練'];
  const renOrigForms = [renGlyph && renGlyph.originalForm, ...((renGlyph && renGlyph.eras) || []).map((e) => e.originalForm)].filter(Boolean);
  assert.ok(!renOrigForms.includes('鍊'), 'G3「練」（糸へん）に金へん「鍊」（錬の旧字）の誤った originalForm が付いていないこと');

  for (const [ch, expectedOrig] of [
    ['価', '價'], ['鉱', '鑛'], ['営', '營'], ['団', '團'], ['応', '應'],
    ['桜', '櫻'], ['条', '條'], ['状', '狀'], ['経', '經'],
  ]) {
    const g = glyphs[ch];
    const forms = [g && g.originalForm, ...((g && g.eras) || []).map((e) => e.originalForm)].filter(Boolean);
    assert.ok(forms.includes(expectedOrig), `G5「${ch}」に旧字 originalForm="${expectedOrig}" が設定されていること`);
  }

  // 3. history-jumps.js の全登録エントリが各字の実際の buildStagePlan 区間インデックス範囲内に収まっていること
  const itemsByChar = new Map(win.KANJI_ORIGIN_DATA.items.map((it) => [it.char, it]));
  let g3to6JumpCount = 0;
  for (const [ch, j] of Object.entries(jumps)) {
    const entry = engine.getV2Entry(ch);
    assert.ok(entry, `history-jumps 登録字「${ch}」の v2 エントリが存在すること`);
    const plan = engine.buildStagePlan(entry);
    const v1 = itemsByChar.get(ch);
    if (v1 && v1.grade >= 3) g3to6JumpCount++;
    assert.ok(
      Number.isInteger(j.from) && Number.isInteger(j.to) && j.from >= 0 && j.from < j.to && j.to < plan.items.length,
      `history-jumps「${ch}」(G${v1 && v1.grade}) の区間 [${j.from} -> ${j.to}] がステージ数 ${plan.items.length} の範囲内であること`
    );
  }
  assert.ok(g3to6JumpCount >= 85, `小3〜小6の歴史ジャンプが旧字・別字交代を含め85字以上整備されていること (actual=${g3to6JumpCount})`);
});
