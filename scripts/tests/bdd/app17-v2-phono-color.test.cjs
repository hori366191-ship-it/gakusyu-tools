'use strict';

/**
 * BDD 受け入れテスト: app17 v2 形声文字の赤（意味）・青（音）色分け
 *
 * Red -> Green 検証用（親エージェント管理・サブエージェント改変禁止）
 * - 統一全体経路（plan.isPhono === false）の形声文字（mode === 'phono'）で、
 *   現代漢字は全形声 100% 意符=赤・音符=青で描画されること
 * - 非形声文字（pictograph / ideograph、例: 山・森・送）は従来どおり単一墨色で描画されること
 * - 古文字（composite 時代）は各パーツの役割に応じて意符=赤・音符=青で描画されること
 * - 古文字（単一 SVG 時代）は colorSplit が定義されている字のみ赤・青で分離描画され、
 *   境界が融合して未定義の字は無理に分割せず墨色（#3a332c）で安全に描画されること
 * - 小1・小2の形声文字において、composite および綺麗に分割可能な単一SVG古文字が色分けされていること
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '../../..');
const APP_DIR = path.join(ROOT, 'site', 'app17');

// Node 上で createStageRenderer を検証するための最小モック SVG DOM
function createMockDom() {
  class MockNode {
    constructor(tagName) {
      this.tagName = tagName;
      this.attributes = Object.create(null);
      this.children = [];
      this.parentNode = null;
      this.style = Object.create(null);
      this._innerHTML = '';
      this.textContent = '';
    }
    setAttribute(k, v) {
      this.attributes[String(k)] = String(v);
    }
    getAttribute(k) {
      return Object.prototype.hasOwnProperty.call(this.attributes, k) ? this.attributes[k] : null;
    }
    removeAttribute(k) {
      delete this.attributes[k];
    }
    appendChild(child) {
      child.parentNode = this;
      this.children.push(child);
      return child;
    }
    removeChild(child) {
      const idx = this.children.indexOf(child);
      if (idx >= 0) this.children.splice(idx, 1);
      child.parentNode = null;
      return child;
    }
    querySelectorAll() {
      return [];
    }
    cloneNode(deep) {
      const copy = new MockNode(this.tagName);
      Object.assign(copy.attributes, this.attributes);
      Object.assign(copy.style, this.style);
      copy._innerHTML = this._innerHTML;
      copy.textContent = this.textContent;
      if (deep) {
        for (const ch of this.children) copy.appendChild(ch.cloneNode(true));
      }
      return copy;
    }
    set innerHTML(val) {
      this._innerHTML = String(val);
    }
    get innerHTML() {
      return this._innerHTML;
    }
  }
  return {
    document: {
      createElementNS(_ns, tag) {
        return new MockNode(tag);
      },
      createElement(tag) {
        return new MockNode(tag);
      }
    }
  };
}

function walkNodes(node, fn) {
  fn(node);
  for (const ch of node.children || []) {
    walkNodes(ch, fn);
  }
}

function collectColors(root) {
  const colors = new Set();
  const entities = new Set();
  walkNodes(root, (n) => {
    const entity = n.getAttribute('data-entity');
    if (entity) entities.add(entity);
    for (const attr of ['stroke', 'fill', 'color']) {
      const v = n.getAttribute(attr);
      if (v && /^#[0-9a-f]{3,6}$/i.test(v)) colors.add(v.toLowerCase());
    }
    if (n.style && typeof n.style.color === 'string' && n.style.color) {
      colors.add(n.style.color.toLowerCase());
    }
    if (typeof n._innerHTML === 'string' && n._innerHTML) {
      const ms = n._innerHTML.match(/#[0-9a-f]{6}/gi) || [];
      for (const m of ms) colors.add(m.toLowerCase());
    }
  });
  return { colors, entities };
}

function loadV2InVm() {
  const indexHtml = fs.readFileSync(path.join(APP_DIR, 'index.html'), 'utf8');
  const scriptRegex = /<script\s+src="\.\/((?:data\/[^"]+|kanji-data|morph|v2\/[^"]+)\.js)"><\/script>/g;
  const matched = [];
  let m;
  while ((m = scriptRegex.exec(indexHtml)) !== null) {
    matched.push(m[1]);
  }
  const dom = createMockDom();
  const ctx = {
    window: {
      matchMedia: () => ({ matches: false })
    },
    document: dom.document,
    console,
    Math,
    Number,
    String,
    Array,
    Object,
    JSON,
    Set,
    Map,
    RegExp,
    parseFloat,
    parseInt,
    isNaN,
    isFinite
  };
  ctx.globalThis = ctx;
  ctx.self = ctx.window;
  vm.createContext(ctx);
  for (const rel of matched) {
    const code = fs.readFileSync(path.join(APP_DIR, rel), 'utf8');
    vm.runInContext(code, ctx, { filename: rel });
  }
  return { win: ctx.window, doc: dom.document };
}

test('Scenario: 統一経路の形声文字は isPhonoColor=true となり、現代漢字と composite 古文字が赤・青で色分け描画される', () => {
  const { win, doc } = loadV2InVm();
  const engine = win.APP17V2Engine;
  const v1Items = win.KANJI_ORIGIN_DATA.items;
  const v1ByChar = Object.fromEntries(v1Items.map((it) => [it.char, it]));

  assert.equal(
    typeof engine.resolvePhonoPartRole,
    'function',
    'APP17V2Engine.resolvePhonoPartRole が公開されていること'
  );

  // 代表的な形声文字（小1・小2: composite あり・なし混合）
  const phonoSamples = ['花', '草', '町', '姉', '晴', '野', '海', '池', '遠', '語'];
  for (const ch of phonoSamples) {
    const entry = engine.getV2Entry(ch);
    assert.ok(entry, `「${ch}」の v2 エントリが存在すること`);
    assert.equal(entry.mode, 'phono', `「${ch}」は mode: "phono" であること`);
    const plan = engine.buildStagePlan(entry);
    assert.equal(plan.isPhono, false, `「${ch}」は統一全体経路（isPhono=false）であること`);
    assert.equal(plan.isPhonoColor, true, `「${ch}」は形声赤青色分け（isPhonoColor=true）であること`);

    const svg = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const renderer = engine.createStageRenderer(svg, entry, v1ByChar[ch]);
    renderer.draw(1.0); // 現代漢字ステージ

    const { colors, entities } = collectColors(svg);
    assert.ok(
      entities.has('semantic') && entities.has('phonetic'),
      `「${ch}」の描画ツリーに semantic と phonetic の両レイヤーが存在すること`
    );
    assert.ok(
      colors.has('#b83a2b') || colors.has('#c4452b'),
      `「${ch}」の現代漢字に意符の赤色が含まれること (実測: ${[...colors].join(', ')})`
    );
    assert.ok(
      colors.has('#285987') || colors.has('#2b6496'),
      `「${ch}」の現代漢字に音符の青色が含まれること (実測: ${[...colors].join(', ')})`
    );
  }

  // composite 古文字（花・草・町・姉・晴・野・数・理）は全パーツが semantic / phonetic に解決されること
  for (const ch of ['花', '草', '町', '姉', '晴', '野', '数', '理']) {
    const entry = engine.getV2Entry(ch);
    const plan = engine.buildStagePlan(entry);
    const compStage = plan.items.find((it) => it.kind === 'ancient' && it.glyph && it.glyph.compositeParts);
    assert.ok(compStage, `「${ch}」に composite 古文字ステージがあること`);
    assert.equal(
      compStage.colorMode,
      'composite',
      `「${ch}」の composite 古文字ステージが colorMode="composite" であること`
    );
    const roles = compStage.glyph.compositeParts.map((p) => engine.resolvePhonoPartRole(ch, p));
    assert.ok(
      roles.includes('semantic') && roles.includes('phonetic'),
      `「${ch}」の composite 古文字パーツが赤(semantic)と青(phonetic)の両方に解決されること (実測: ${roles.join(', ')})`
    );
  }
});

test('Scenario: 非形声文字（象形・指事・会意）は単一墨色のまま維持され、赤・青が混入しない', () => {
  const { win, doc } = loadV2InVm();
  const engine = win.APP17V2Engine;
  const v1ByChar = Object.fromEntries(win.KANJI_ORIGIN_DATA.items.map((it) => [it.char, it]));

  // 注: 「体」は主流学説（旧字「體」＝骨＋豊）に基づき形声文字へ刷新済みのため、非形声（会意）の代表として「休」を検証する
  for (const ch of ['山', '木', '森', '林', '魚', '鳥', '休']) {
    const entry = engine.getV2Entry(ch);
    assert.ok(entry, `「${ch}」の v2 エントリが存在すること`);
    const plan = engine.buildStagePlan(entry);
    assert.equal(Boolean(plan.isPhonoColor), false, `非形声「${ch}」は isPhonoColor が falsy であること`);

    const svg = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const renderer = engine.createStageRenderer(svg, entry, v1ByChar[ch]);
    renderer.draw(1.0);
    const { entities } = collectColors(svg);
    assert.ok(
      !entities.has('semantic') && !entities.has('phonetic'),
      `非形声「${ch}」に semantic/phonetic レイヤーが作られないこと`
    );
  }
});

test('Scenario: 単一 SVG 古文字は phono-splits 定義がある字で colorMode="split" となり赤・青分離され、未定義字は ink で安全に描画される', () => {
  const { win, doc } = loadV2InVm();
  const engine = win.APP17V2Engine;
  const v1ByChar = Object.fromEntries(win.KANJI_ORIGIN_DATA.items.map((it) => [it.char, it]));
  const splits = win.APP17_V2_PHONO_SPLITS;

  assert.ok(splits && typeof splits === 'object', 'window.APP17_V2_PHONO_SPLITS が読み込まれていること');

  // 小1・小2の単一SVG形声のうち、左右・上下等に綺麗に分離可能な字が一定数以上登録されていること
  const g12Phono = win.KANJI_ORIGIN_DATA.items.filter(
    (it) => (it.grade === 1 || it.grade === 2) && it.category === '形声'
  );
  let splitCount = 0;
  let compositeCount = 0;
  let inkFallbackCount = 0;

  for (const it of g12Phono) {
    const entry = engine.getV2Entry(it.char);
    if (!entry) continue;
    const plan = engine.buildStagePlan(entry);
    for (const st of plan.items) {
      if (st.kind !== 'ancient') continue;
      assert.ok(
        st.colorMode === 'composite' || st.colorMode === 'split' || st.colorMode === 'ink',
        `「${it.char}」(${st.label}) の colorMode が composite/split/ink のいずれかであること (実測: ${st.colorMode})`
      );
      if (st.colorMode === 'composite') compositeCount++;
      else if (st.colorMode === 'split') splitCount++;
      else inkFallbackCount++;
    }
  }

  assert.ok(compositeCount >= 15, `小1・小2の形声で composite 色分けステージが 15 件以上あること (実測: ${compositeCount})`);
  assert.ok(splitCount >= 30, `小1・小2の形声で単一SVG色分け（colorMode="split"）ステージが 30 件以上あること (実測: ${splitCount})`);

  // colorMode="split" の代表字を古文字ステージで描画し、赤・青両方が含まれることを確認
  const splitTarget = g12Phono.find((it) => {
    const e = engine.getV2Entry(it.char);
    if (!e) return false;
    const p = engine.buildStagePlan(e);
    return p.items.some((st) => st.kind === 'ancient' && st.colorMode === 'split');
  });
  assert.ok(splitTarget, '小1・小2に colorMode="split" の形声文字が存在すること');
  const splitEntry = engine.getV2Entry(splitTarget.char);
  const splitPlan = engine.buildStagePlan(splitEntry);
  const splitIdx = splitPlan.items.findIndex((st) => st.kind === 'ancient' && st.colorMode === 'split');
  const splitProgress = splitIdx / (splitPlan.items.length - 1);

  const svg = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const renderer = engine.createStageRenderer(svg, splitEntry, v1ByChar[splitTarget.char]);
  renderer.draw(splitProgress);
  const { colors } = collectColors(svg);
  assert.ok(
    (colors.has('#b83a2b') || colors.has('#c4452b')) && (colors.has('#285987') || colors.has('#2b6496')),
    `単一SVG分割の「${splitTarget.char}」の古文字ステージに赤・青の両方が含まれること`
  );
});
