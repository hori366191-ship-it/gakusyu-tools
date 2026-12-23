'use strict';

/**
 * BDD 受け入れテスト: app17 v2 形声文字の案A（色保持墨メタボール）本番一本化・
 * 速度/ホールド調整（遷移 2400ms / 両端 2000ms / 中間 1800ms）・?tune=1 パラメータ調整パネル
 *
 * Red -> Green 検証用（親エージェント管理・サブエージェント改変禁止）
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '../../..');
const APP_DIR = path.join(ROOT, 'site', 'app17');

const IDENTITY_MTX = '1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0';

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

function findOne(root, pred) {
  let found = null;
  walkNodes(root, (n) => {
    if (!found && pred(n)) found = n;
  });
  return found;
}

function findAll(root, pred) {
  const out = [];
  walkNodes(root, (n) => {
    if (pred(n)) out.push(n);
  });
  return out;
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

function getFilterIdFromAttr(filterAttr) {
  if (!filterAttr) return null;
  const m = /^url\(#([^)]+)\)$/.exec(String(filterAttr).trim());
  return m ? m[1] : null;
}

function getFilterNode(svg, filterId) {
  return findOne(svg, (n) => n.tagName === 'filter' && n.getAttribute('id') === filterId);
}

function normalizeWs(s) {
  return String(s || '').trim().replace(/\s+/g, ' ');
}

function progressAt(plan, k, u) {
  const s0 = plan.stops[k];
  const s1 = plan.stops[k + 1];
  return s0 + (s1 - s0) * u;
}

function getVisibleCellIndices(group) {
  if (!group) return [];
  return findAll(group, (n) => n.getAttribute('data-cell') !== null)
    .filter((n) => parseFloat(n.getAttribute('opacity') || '0') > 0)
    .map((n) => Number(n.getAttribute('data-cell')));
}

test('Scenario: 案A（色保持の親ラッパー墨メタボール）が本番既定として動作し、既存赤青区間と静止時は不変', () => {
  const { win, doc } = loadV2InVm();
  const engine = win.APP17V2Engine;
  const v1ByChar = Object.fromEntries(win.KANJI_ORIGIN_DATA.items.map((it) => [it.char, it]));

  const cases = [
    { char: '姉', crossK: 0, sampleU: 0.36, label: '原形→赤青古文字' },
    { char: '星', crossK: 1, sampleU: 0.50, label: '墨古文字→赤青漢字' },
    { char: '校', crossK: 1, sampleU: 0.50, label: '赤青古文字→墨古文字' },
    { char: '校', crossK: 2, sampleU: 0.50, label: '墨古文字→赤青漢字' }
  ];

  for (const tc of cases) {
    const entry = engine.getV2Entry(tc.char);
    const plan = engine.buildStagePlan(entry);
    const svg = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const renderer = engine.createStageRenderer(svg, entry, v1ByChar[tc.char]);

    const mergeGroup = findOne(svg, (n) => n.getAttribute('data-layer') === 'phono-merge');
    const inkGroup = findOne(svg, (n) => n.getAttribute('data-entity') === 'ink');
    const redGroup = findOne(svg, (n) => n.getAttribute('data-entity') === 'semantic');
    const blueGroup = findOne(svg, (n) => n.getAttribute('data-entity') === 'phonetic');

    assert.ok(mergeGroup, `「${tc.char}」に親ラッパー data-layer="phono-merge" が存在すること`);

    // 中間フレーム: 案A（mergeGroup に filter、ink 行列は恒等、両側同時表示）
    renderer.draw(progressAt(plan, tc.crossK, tc.sampleU));
    const filterId = getFilterIdFromAttr(mergeGroup.getAttribute('filter'));
    assert.ok(filterId, `「${tc.char}」${tc.label} の中間フレームで mergeGroup に filter が適用されること`);
    assert.equal(redGroup.getAttribute('filter'), null, `「${tc.char}」redGroup に重複 filter が付かないこと`);
    assert.equal(blueGroup.getAttribute('filter'), null, `「${tc.char}」blueGroup に重複 filter が付かないこと`);

    const filterEl = getFilterNode(svg, filterId);
    const inkedEl = findOne(filterEl, (n) => n.tagName === 'feColorMatrix' && n.getAttribute('result') === 'inked');
    assert.equal(
      normalizeWs(inkedEl && inkedEl.getAttribute('values')),
      normalizeWs(IDENTITY_MTX),
      `「${tc.char}」${tc.label} は案A（色保持・恒等行列）であること`
    );

    const visible = new Set([
      ...getVisibleCellIndices(inkGroup),
      ...getVisibleCellIndices(redGroup),
      ...getVisibleCellIndices(blueGroup)
    ]);
    assert.ok(
      visible.has(tc.crossK) && visible.has(tc.crossK + 1),
      `「${tc.char}」${tc.label} の中間フレームで From(${tc.crossK}) と To(${tc.crossK + 1}) が同時表示されること`
    );

    // 端点（静止時）は無フィルター
    for (const endIdx of [0, plan.N - 1]) {
      renderer.draw(plan.stops[endIdx]);
      assert.equal(mergeGroup.getAttribute('filter'), null, `「${tc.char}」静止時(${endIdx})は mergeGroup 無フィルター`);
      assert.equal(inkGroup.getAttribute('filter'), null, `「${tc.char}」静止時(${endIdx})は inkGroup 無フィルター`);
      assert.equal(redGroup.getAttribute('filter'), null, `「${tc.char}」静止時(${endIdx})は redGroup 無フィルター`);
      assert.equal(blueGroup.getAttribute('filter'), null, `「${tc.char}」静止時(${endIdx})は blueGroup 無フィルター`);
    }
  }

  // 既存の赤青→赤青区間（姉: 小篆→漢字）は独立メタボールを維持
  const aneEntry = engine.getV2Entry('姉');
  const anePlan = engine.buildStagePlan(aneEntry);
  const aneSvg = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const aneRenderer = engine.createStageRenderer(aneSvg, aneEntry, v1ByChar['姉']);
  aneRenderer.draw(progressAt(anePlan, anePlan.N - 2, 0.5));
  const aneMerge = findOne(aneSvg, (n) => n.getAttribute('data-layer') === 'phono-merge');
  const aneRed = findOne(aneSvg, (n) => n.getAttribute('data-entity') === 'semantic');
  const aneBlue = findOne(aneSvg, (n) => n.getAttribute('data-entity') === 'phonetic');
  assert.equal(aneMerge.getAttribute('filter'), null, '「姉」赤青→赤青区間では mergeGroup 無フィルター');
  assert.ok(getFilterIdFromAttr(aneRed.getAttribute('filter')), '「姉」赤青→赤青区間では redGroup 独立フィルター');
  assert.ok(getFilterIdFromAttr(aneBlue.getAttribute('filter')), '「姉」赤青→赤青区間では blueGroup 独立フィルター');
});

test('Scenario: 既定タイミング（速度半分・ホールド2倍）と濃密プリセット値が本番既定になっている', () => {
  const { win } = loadV2InVm();
  const engine = win.APP17V2Engine;

  assert.equal(typeof engine.getInkTuneConfig, 'function', 'getInkTuneConfig が公開されていること');
  assert.equal(typeof engine.setInkTuneConfig, 'function', 'setInkTuneConfig が公開されていること');
  assert.equal(typeof engine.resetInkTuneConfig, 'function', 'resetInkTuneConfig が公開されていること');

  const cfg = engine.getInkTuneConfig();
  assert.equal(cfg.transMs, 2400, '既定 transMs が 2400ms（従来の2倍時間＝速度半分）であること');
  assert.equal(cfg.endHoldMs, 2000, '既定 endHoldMs が 2000ms（従来の2倍）であること');
  assert.equal(cfg.midHoldMs, 1800, '既定 midHoldMs が 1800ms（従来の2倍）であること');
  assert.equal(cfg.easing, 'sine', '既定 easing が sine であること');

  // 濃密プリセット採用値
  assert.equal(cfg.gooDisp, 26, '既定 gooDisp が濃密値 26 であること');
  assert.equal(cfg.gooBlur, 6.4, '既定 gooBlur が濃密値 6.4 であること');
  assert.equal(cfg.gooGain, 34, '既定 gooGain が濃密値 34 であること');
  assert.equal(cfg.gooBias, -12.5, '既定 gooBias が濃密値 -12.5 であること');
  assert.equal(cfg.goo0Disp, 16, '既定 goo0Disp が濃密値 16 であること');
  assert.equal(cfg.goo0Blur, 3, '既定 goo0Blur が濃密値 3 であること');
  assert.equal(cfg.goo0Gain, 38, '既定 goo0Gain が濃密値 38 であること');
  assert.equal(cfg.goo0Bias, -14.5, '既定 goo0Bias が濃密値 -14.5 であること');
  assert.equal(cfg.noiseFreq, 0.014, '既定 noiseFreq が濃密値 0.014 であること');
  assert.equal(cfg.noiseOctaves, 3, '既定 noiseOctaves が濃密値 3 であること');
  assert.equal(cfg.wavePower, 0.85, '既定 wavePower が濃密値 0.85 であること');
  assert.equal(cfg.overlapSpan, 0.44, '既定 overlapSpan が濃密値 0.44 であること');
  assert.equal(cfg.pullPos, 0.5, '既定 pullPos が濃密値 0.5 であること');
  assert.equal(cfg.pullScale, 0.46, '既定 pullScale が濃密値 0.46 であること');
  assert.equal(cfg.lineArtEnd, 0.32, '既定 lineArtEnd が濃密値 0.32 であること');
  assert.equal(cfg.lineArtMaxWidth, 4.2, '既定 lineArtMaxWidth が濃密値 4.2 であること');
  assert.equal(cfg.inkMixEnd, 0.34, '既定 inkMixEnd が濃密値 0.34 であること');

  // 3段階の1往復: 2000 + 2400 + 1800 + 2400 + 2000 + 2400 + 1800 + 2400 = 17200ms
  const cyc3 = engine.cycleForStageCount(3);
  assert.equal(cyc3.total, 17200, '3段階の1往復合計が 17200ms であること');
});

test('Scenario: setInkTuneConfig で時間・墨フィルターパラメータが即時反映され、resetInkTuneConfig で濃密既定へ戻る', () => {
  const { win, doc } = loadV2InVm();
  const engine = win.APP17V2Engine;
  const v1ByChar = Object.fromEntries(win.KANJI_ORIGIN_DATA.items.map((it) => [it.char, it]));

  // 1. 時間変更が cycleForStageCount に即時反映
  engine.setInkTuneConfig({ transMs: 1000, endHoldMs: 500, midHoldMs: 500 });
  assert.equal(engine.cycleForStageCount(3).total, 6000, '時間変更後の3段階合計が 6000ms になること');

  // 2. 墨フィルターゲージ変更が描画中の SVG フィルター属性に即時反映
  const entry = engine.getV2Entry('星');
  const plan = engine.buildStagePlan(entry);
  const svg = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const renderer = engine.createStageRenderer(svg, entry, v1ByChar['星']);

  engine.setInkTuneConfig({ gooDisp: 32, gooBlur: 8.4, gooGain: 38, gooBias: -14, noiseOctaves: 4 });
  renderer.draw(progressAt(plan, 1, 0.5)); // u=0.5 なので sin(pi*0.5)=1

  const mergeGroup = findOne(svg, (n) => n.getAttribute('data-layer') === 'phono-merge');
  const filterId = getFilterIdFromAttr(mergeGroup.getAttribute('filter'));
  assert.ok(filterId, '星の中間フレームで mergeFilter が適用されること');
  const filterEl = getFilterNode(svg, filterId);
  const dispEl = findOne(filterEl, (n) => n.tagName === 'feDisplacementMap');
  const blurEl = findOne(filterEl, (n) => n.tagName === 'feGaussianBlur');
  const turbEl = findOne(filterEl, (n) => n.tagName === 'feTurbulence');

  assert.equal(parseFloat(dispEl.getAttribute('scale')), 32, 'feDisplacementMap scale に gooDisp=32 が反映されること');
  assert.equal(parseFloat(blurEl.getAttribute('stdDeviation')), 8.4, 'feGaussianBlur stdDeviation に gooBlur=8.4 が反映されること');
  assert.equal(parseInt(turbEl.getAttribute('numOctaves'), 10), 4, 'feTurbulence numOctaves に 4 が反映されること');

  // 3. リセットで新既定（濃密採用値）へ復元
  engine.resetInkTuneConfig();
  assert.equal(engine.getInkTuneConfig().transMs, 2400, 'reset 後に transMs=2400 へ戻ること');
  assert.equal(engine.getInkTuneConfig().gooDisp, 26, 'reset 後に濃密既定 gooDisp=26 へ戻ること');
  assert.equal(engine.getInkTuneConfig().gooBlur, 6.4, 'reset 後に濃密既定 gooBlur=6.4 へ戻ること');
  assert.equal(engine.getInkTuneConfig().noiseOctaves, 3, 'reset 後に濃密既定 noiseOctaves=3 へ戻ること');
  assert.equal(engine.cycleForStageCount(3).total, 17200, 'reset 後に 3段階合計が 17200ms へ戻ること');
});

test('Scenario: 旧比較スイッチは撤去され、?tune=1 用の隠し調整パネルが実装されている', () => {
  const html = fs.readFileSync(path.join(APP_DIR, 'index.html'), 'utf8');
  const appJs = fs.readFileSync(path.join(APP_DIR, 'app.js'), 'utf8');

  assert.doesNotMatch(html, /id="phonoMorphSwitch"/, 'index.html から旧比較スイッチ #phonoMorphSwitch が撤去されていること');
  assert.match(html, /id="inkTunePanel"[^>]*hidden|hidden[^>]*id="inkTunePanel"/, 'index.html に既定 hidden の調整パネル #inkTunePanel が存在すること');
  assert.match(html, /id="inkTuneCopyBtn"/, 'index.html に設定コピーボタン #inkTuneCopyBtn が存在すること');
  assert.match(html, /id="inkTuneResetBtn"/, 'index.html に初期値リセットボタン #inkTuneResetBtn が存在すること');
  assert.match(appJs, /setInkTuneConfig/, 'app.js が APP17V2Engine.setInkTuneConfig を呼び出していること');
  assert.match(appJs, /tune/, 'app.js が ?tune=1 クエリ判定を持っていること');
});
