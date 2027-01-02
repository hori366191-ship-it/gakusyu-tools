'use strict';

/**
 * BDD 受け入れテスト: app17 v2 Phase 2 工程1
 * - 古文字SVGの白背景・白透かし黒潰れバグ解消（殺・将および全1026字）
 * - engine.js の Stage 0 (origin) geo を固定 194x194 ではなく実インクBBox基準へ改善
 * - Aランク（中心ズレ・極端な大小ズレ）の安全な一括座標整合（過度な非等比歪み禁止）
 *
 * Red -> Green 検証用（親エージェント管理・サブエージェント改変禁止）
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const { execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '../../..');
const APP_DIR = path.join(ROOT, 'site', 'app17');
const AUDIT_SCRIPT = path.join(ROOT, 'scripts', 'app17', 'audit-origin-stage1.cjs');

function createFakeDocument() {
  class FakeElement {
    constructor(tagName) {
      this.tagName = tagName;
      this.attributes = Object.create(null);
      this.children = [];
      this.parentNode = null;
      this._innerHTML = '';
      this.style = {};
    }
    setAttribute(name, value) { this.attributes[name] = String(value); }
    getAttribute(name) { return Object.prototype.hasOwnProperty.call(this.attributes, name) ? this.attributes[name] : null; }
    removeAttribute(name) { delete this.attributes[name]; }
    appendChild(child) { child.parentNode = this; this.children.push(child); return child; }
    get innerHTML() { return this._innerHTML; }
    set innerHTML(v) { this._innerHTML = String(v); }
    get firstChild() { return this.children[0] || null; }
    removeChild(child) {
      const idx = this.children.indexOf(child);
      if (idx >= 0) { this.children.splice(idx, 1); child.parentNode = null; }
      return child;
    }
    querySelectorAll() { return []; }
  }
  return {
    createElementNS(ns, tag) { return new FakeElement(tag); },
    createElement(tag) { return new FakeElement(tag); },
  };
}

function loadV2InVm() {
  const indexHtml = fs.readFileSync(path.join(APP_DIR, 'index.html'), 'utf8');
  const scriptRegex = /<script\s+src="\.\/((?:data\/[^"]+|kanji-data|morph|v2\/[^"]+)\.js)"><\/script>/g;
  const matched = [];
  let m;
  while ((m = scriptRegex.exec(indexHtml)) !== null) matched.push(m[1]);
  const doc = createFakeDocument();
  const ctx = {
    window: {}, document: doc, console,
    Math, Number, String, Array, Object, JSON, Set, Map, RegExp, parseFloat, parseInt, isNaN, isFinite,
  };
  ctx.globalThis = ctx;
  ctx.self = ctx.window;
  vm.createContext(ctx);
  for (const rel of matched) {
    vm.runInContext(fs.readFileSync(path.join(APP_DIR, rel), 'utf8'), ctx, { filename: rel });
  }
  return { win: ctx.window, doc };
}

test('古文字SVGの白背景・白透かしによる黒潰れが解消されている（殺・将・全1026字）', () => {
  const { win } = loadV2InVm();
  const glyphs = win.APP17_V2_ANCIENT_GLYPHS;

  // 殺（甲骨文）: 白背景全面パス（-0.5,-0.5〜127.5,127.5）が除去され、本来の文字インク範囲（x≈29..96）になっていること
  const korosu = glyphs['殺'];
  assert.ok(korosu && korosu.markup, '殺の古文字データが存在すること');
  assert.ok(!/M\s*-0\.5\s*,\s*-0\.5/i.test(korosu.markup), '殺の甲骨文から白背景全面パスが除去されていること');
  assert.ok(korosu.inkBox, '殺に inkBox があること');
  // 元の全面ベタ塗りだと inkBox.w ≈ 128, inkBox.h ≈ 128（x≈-0.5）になる。除去後は x >= 20 かつ w <= 90 程度
  assert.ok(korosu.inkBox.x >= 15 && korosu.inkBox.w <= 95, `殺の inkBox が背景ベタ塗りではないこと: ${JSON.stringify(korosu.inkBox)}`);

  // 将（小篆）: 右下隅の白透かし由来パス（m377.9 391.2 / m396.5 388.5）が除去されていること
  const sho = glyphs['将'];
  assert.ok(sho, '将の古文字データが存在すること');
  const shoMarkups = [sho.markup, ...(sho.eras || []).map((e) => e.markup)].filter(Boolean).join('\n');
  assert.ok(!/m377\.9\s+391\.2/i.test(shoMarkups), '将の小篆から右下白透かしパスが除去されていること');
  assert.ok(!/m396\.5\s+388\.5/i.test(shoMarkups), '将の小篆から右下白透かしパス2が除去されていること');
});

test('engine.js の Stage 0 (origin) ジオメトリ計測が固定 194x194 ではなく実インクBBoxを反映する', () => {
  const { win } = loadV2InVm();
  const V2 = win.APP17_V2;
  assert.ok(V2 && V2._internal, 'APP17_V2._internal が存在すること');
  assert.equal(typeof V2._internal.measureOriginGeo, 'function', 'V2._internal.measureOriginGeo(entry) が実装されていること');

  // 「一」は横長の細い算木なので、実インクBBoxの高さは 194 より明確に小さい（< 110）はず
  const entryIchi = win.APP17_V2_ENTRIES.find((e) => e.char === '一');
  assert.ok(entryIchi, '一のv2エントリが存在すること');
  const geoIchi = V2._internal.measureOriginGeo(entryIchi);
  assert.ok(geoIchi && Number.isFinite(geoIchi.cx) && Number.isFinite(geoIchi.cy), '一の origin geo が数値で返ること');
  assert.ok(geoIchi.h < 110, `一の origin geo.h が固定194ではなく実インク高さ(<110)であること: ${geoIchi.h}`);
  assert.ok(geoIchi.w > 100 && geoIchi.w < 190, `一の origin geo.w が実インク幅であること: ${geoIchi.w}`);
});

test('Aランク一括整合により中心ズレ・極端な大小ズレが解消され、過度な歪みや枠外はみ出しがない', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'app17-phase2-s2-'));
  const jsonOut = path.join(tmpDir, 'audit.json');
  try {
    execFileSync(process.execPath, [AUDIT_SCRIPT, '--json-out', jsonOut], {
      cwd: ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    const data = JSON.parse(fs.readFileSync(jsonOut, 'utf8'));
    const byChar = new Map(data.records.map((r) => [r.char, r]));

    // 全1026字で枠外はみ出し (>4px) は 0 件
    const oobChars = data.records.filter((r) => !r.metrics.missingOrigin && r.metrics.outOfBounds0 > 4);
    assert.equal(oobChars.length, 0, `枠外はみ出し(>4px)は0件であること: ${oobChars.map((r) => r.char).join(',')}`);

    // 中心ズレ代表字（小1・小2：原形イラストあり学年）がすべて 10px 未満に収まっていること
    for (const ch of ['下', '知', '谷', '直', '語', '町']) {
      const rec = byChar.get(ch);
      assert.ok(rec, `${ch} のレコードがあること`);
      assert.ok(rec.metrics.centerDist < 10, `${ch} の中心ズレが <10px であること（実測: ${rec.metrics.centerDist}）`);
    }

    // 絵が小さすぎた代表字（野・鳴・店・町）のスケール差と IoU が改善していること
    for (const ch of ['野', '鳴', '店', '町']) {
      const rec = byChar.get(ch);
      assert.ok(rec, `${ch} のレコードがあること`);
      assert.ok(rec.metrics.widthRatio <= 1.38 && rec.metrics.heightRatio <= 1.38,
        `${ch} のサイズ比が <=1.38 に改善していること（実測 w=${rec.metrics.widthRatio}, h=${rec.metrics.heightRatio}）`);
      assert.ok(rec.metrics.bboxIoU >= 0.55,
        `${ch} の bboxIoU が >=0.55 に改善していること（実測: ${rec.metrics.bboxIoU}）`);
    }

    // 自動整合ラッパー data-origin-fit に過度な非等比歪み（1.20倍超）が無いこと
    const { win } = loadV2InVm();
    for (const entry of win.APP17_V2_ENTRIES) {
      if (typeof entry.illustrationSvg !== 'string') continue;
      const m = entry.illustrationSvg.match(/data-origin-fit="1"[^>]*transform="[^"]*scale\(\s*([0-9.]+)\s*[,\s]\s*([0-9.]+)\s*\)/);
      if (m) {
        const sx = parseFloat(m[1]);
        const sy = parseFloat(m[2]);
        const ratio = Math.max(sx / sy, sy / sx);
        assert.ok(ratio <= 1.201, `${entry.char} の自動整合スケール非等比が 1.20 倍以内であること（sx=${sx}, sy=${sy}, ratio=${ratio.toFixed(3)}）`);
      }
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
