'use strict';

/**
 * site/app13 の天体内部構造データと角度計算のオフライン回帰テスト。
 * Three.js に依存しない純粋モジュールだけを対象にする。
 * 実行: node --test scripts/tests/app13-*.test.cjs
 */

const test = require('node:test');
const assert = require('node:assert/strict');

const EXPECTED_IDS = [
  'sun', 'mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn',
  'uranus', 'neptune', 'moon', 'io', 'europa', 'ganymede', 'enceladus', 'titan',
];
const UNSUPPORTED_IDS = ['phobos', 'deimos', 'triton', 'unknown'];
const LAYER_FIELDS = [
  'id', 'name', 'state', 'realOuter', 'visualOuter', 'depthText',
  'tempText', 'composition', 'color', 'accentColor', 'glow', 'text',
];
const COLOR = /^#[0-9a-f]{6}$/i;
const TOKEN = /\{\{([a-zA-Z][\w-]*)\}\}/g;

let mod;

async function load() {
  if (!mod) {
    mod = {
      data: await import('../../site/app13/interior-data.mjs'),
      glossary: await import('../../site/app13/glossary.mjs'),
    };
  }
  return mod;
}

test('15天体すべてを登録し、非対応天体は false を返す', async () => {
  const { data } = await load();
  assert.deepEqual([...data.INTERIOR_IDS].sort(), [...EXPECTED_IDS].sort());
  assert.equal(Object.keys(data.INTERIORS).length, 15);
  assert.ok(Object.isFrozen(data.INTERIORS), 'INTERIORS は凍結されている必要があります');
  for (const id of EXPECTED_IDS) {
    assert.equal(data.hasInterior(id), true, `${id} が見つかりません`);
    assert.equal(data.interiorFor(id).id, id, `${id} の id が一致しません`);
  }
  for (const id of UNSUPPORTED_IDS) {
    assert.equal(data.hasInterior(id), false, `${id} は非対応のはずです`);
    assert.equal(data.interiorFor(id), undefined);
  }
});

test('各天体と各層の必須フィールドがそろっている', async () => {
  const { data } = await load();
  for (const id of EXPECTED_IDS) {
    const body = data.INTERIORS[id];
    assert.equal(typeof body.summary, 'string', `${id}.summary`);
    assert.ok(body.summary.length > 0, `${id}.summary が空です`);
    assert.equal(typeof body.note, 'string', `${id}.note`);
    assert.ok(body.note.length > 0, `${id}.note が空です`);
    assert.ok(Array.isArray(body.sources), `${id}.sources が配列ではありません`);
    assert.ok(body.sources.length >= 1, `${id}.sources が空です`);
    for (const src of body.sources) {
      assert.equal(typeof src.label, 'string', `${id} の source.label`);
      assert.match(src.href, /^https:\/\//, `${id} の source.href が URL ではありません`);
    }
    assert.ok(Array.isArray(body.layers), `${id}.layers が配列ではありません`);
    assert.ok(body.layers.length >= 2 && body.layers.length <= 6, `${id} の層数が 2〜6 の範囲外です`);
    for (const layer of body.layers) {
      for (const field of LAYER_FIELDS) {
        assert.ok(field in layer, `${id} の層 ${layer.id || '?'} に ${field} がありません`);
      }
      assert.equal(typeof layer.name, 'string');
      assert.ok(layer.name.length > 0, `${id} の層名が空です`);
      assert.equal(typeof layer.text, 'string');
      assert.ok(layer.text.length > 0, `${id} の層テキストが空です`);
      assert.ok(Number.isFinite(layer.realOuter), `${id}.${layer.id}.realOuter`);
      assert.ok(layer.realOuter > 0 && layer.realOuter <= 1, `${id}.${layer.id}.realOuter が 0..1 の範囲外です`);
    }
  }
});

test('visualOuter は狭義単調増加で、最外層は 1.0、各層の表示厚は 0.035 以上', async () => {
  const { data } = await load();
  const MIN_THICKNESS = 0.035;
  for (const id of EXPECTED_IDS) {
    const layers = data.INTERIORS[id].layers;
    let prev = 0;
    layers.forEach((layer, i) => {
      assert.ok(
        layer.visualOuter > prev,
        `${id} の層 ${i} visualOuter が単調増加していません (${layer.visualOuter} <= ${prev})`,
      );
      const thickness = layer.visualOuter - prev;
      assert.ok(
        thickness >= MIN_THICKNESS - 1e-9,
        `${id} の層 ${i} の表示厚 ${thickness} が最小 ${MIN_THICKNESS} 未満です`,
      );
      prev = layer.visualOuter;
    });
    assert.equal(layers[layers.length - 1].visualOuter, 1, `${id} の最外層が 1.0 ではありません`);
  }
});

test('color / accentColor は #rrggbb 形式、glow は 0..1', async () => {  const { data } = await load();
  for (const id of EXPECTED_IDS) {
    for (const layer of data.INTERIORS[id].layers) {
      assert.match(layer.color, COLOR, `${id}.${layer.id}.color=${layer.color}`);
      assert.match(layer.accentColor, COLOR, `${id}.${layer.id}.accentColor=${layer.accentColor}`);
      assert.ok(Number.isFinite(layer.glow), `${id}.${layer.id}.glow が数値ではありません`);
      assert.ok(layer.glow >= 0 && layer.glow <= 1, `${id}.${layer.id}.glow=${layer.glow} が 0..1 の範囲外です`);
    }
  }
});

test('INTERIOR_MATERIALS は凍結され、全層が有効な material を持つ', async () => {
  const { data } = await load();
  assert.ok(Array.isArray(data.INTERIOR_MATERIALS), 'INTERIOR_MATERIALS が配列ではありません');
  assert.ok(Object.isFrozen(data.INTERIOR_MATERIALS), 'INTERIOR_MATERIALS は凍結されている必要があります');
  assert.ok(data.INTERIOR_MATERIALS.length >= 9, 'INTERIOR_MATERIALS が少なすぎます');
  for (const id of EXPECTED_IDS) {
    for (const layer of data.INTERIORS[id].layers) {
      assert.equal(typeof layer.material, 'string', `${id}.${layer.id}.material が文字列ではありません`);
      assert.ok(
        data.INTERIOR_MATERIALS.includes(layer.material),
        `${id}.${layer.id}.material=${layer.material} は INTERIOR_MATERIALS にありません`,
      );
    }
  }
});

test('{{key}} トークンはすべて glossary.mjs に定義済み', async () => {
  const { data, glossary } = await load();
  for (const id of EXPECTED_IDS) {
    const body = data.INTERIORS[id];
    const texts = [body.summary, body.note];
    for (const layer of body.layers) {
      texts.push(layer.text, layer.composition, layer.state);
    }
    for (const text of texts) {
      for (const match of text.matchAll(TOKEN)) {
        assert.ok(glossary.GLOSSARY[match[1]], `${id} の未定義トークン: {{${match[1]}}}`);
      }
    }
  }
});

test('{{key}} の直前に用語本体の日本語があり、助詞や句読点で終わっていない', async () => {
  const { data } = await load();
  // 直前に来てはいけない文字（助詞・句読点・空白・記号）。
  const banned = /[はがのにでをへとやも、。，．,.:：;；・「」『』（）()\s]/;
  for (const id of EXPECTED_IDS) {
    const body = data.INTERIORS[id];
    const texts = [body.summary, body.note];
    for (const layer of body.layers) {
      texts.push(layer.text, layer.composition, layer.state);
    }
    for (const text of texts) {
      for (const match of text.matchAll(TOKEN)) {
        const before = text.slice(0, match.index);
        const prev = before.slice(-1);
        assert.ok(prev, `${id}: ${match[0]} の直前に語がありません`);
        assert.ok(
          !banned.test(prev),
          `${id}: 「${before.slice(-8)}${match[0]}」の直前に用語本体がありません`,
        );
      }
    }
  }
});

test('CUT_HALF_ANGLE は片側 45 度', async () => {
  const { data } = await load();
  assert.equal(data.CUT_HALF_ANGLE, Math.PI / 4);
});

test('wrapAngle は (-π, π] に正規化する', async () => {
  const { wrapAngle } = (await load()).data;
  assert.equal(wrapAngle(0), 0);
  assert.equal(wrapAngle(Math.PI), Math.PI);
  // -π は範囲下端を含めないため π に丸める
  assert.equal(wrapAngle(-Math.PI), Math.PI);
  assert.ok(Math.abs(wrapAngle((3 * Math.PI) / 2) - -Math.PI / 2) < 1e-12);
  assert.ok(Math.abs(wrapAngle((-3 * Math.PI) / 2) - Math.PI / 2) < 1e-12);
  assert.ok(Math.abs(wrapAngle(Math.PI + 0.1) - (-Math.PI + 0.1)) < 1e-12);
  assert.ok(Math.abs(wrapAngle(-Math.PI - 0.1) - (Math.PI - 0.1)) < 1e-12);
  assert.ok(Math.abs(wrapAngle(Math.PI * 4) - 0) < 1e-12);

  // 広い入力範囲で値域を確認する
  for (let x = -20; x <= 20; x += 0.37) {
    const w = wrapAngle(x);
    assert.ok(w > -Math.PI && w <= Math.PI, `wrapAngle(${x})=${w} が範囲外です`);
    assert.ok(Math.abs(Math.sin(w) - Math.sin(x)) < 1e-9, `wrapAngle(${x}) の正弦が変わりました`);
    assert.ok(Math.abs(Math.cos(w) - Math.cos(x)) < 1e-9, `wrapAngle(${x}) の余弦が変わりました`);
  }
});

test('computeCutYaw は axial 空間の (x, z) から方位角を返す', async () => {
  const { computeCutYaw } = (await load()).data;
  assert.equal(computeCutYaw(0, 0), 0, '原点は 0 を返す必要があります');
  assert.equal(computeCutYaw(1, 0), 0);
  assert.ok(Math.abs(computeCutYaw(0, 1) - Math.PI / 2) < 1e-12);
  assert.ok(Math.abs(computeCutYaw(-1, 0) - Math.PI) < 1e-12);
  assert.ok(Math.abs(computeCutYaw(0, -1) - -Math.PI / 2) < 1e-12);
  // atan2(z, x) と一致すること
  for (const [x, z] of [[0.3, 0.7], [-0.4, 0.2], [-0.1, -0.9], [2, -3]]) {
    assert.ok(Math.abs(computeCutYaw(x, z) - Math.atan2(z, x)) < 1e-12);
  }
});

test('isInCutWedge はくさびの内側だけを true にする（±π またぎ含む）', async () => {
  const { isInCutWedge } = (await load()).data;
  const half = Math.PI / 4;

  assert.equal(isInCutWedge(0, 0, half), true);
  assert.equal(isInCutWedge(0.1, 0, half), true);
  assert.equal(isInCutWedge(-0.1, 0, half), true);
  // 境界ちょうどは内側に含めない
  assert.equal(isInCutWedge(half, 0, half), false);
  assert.equal(isInCutWedge(-half, 0, half), false);
  assert.equal(isInCutWedge(half + 1e-9, 0, half), false);

  // cutYaw が π 付近、azimuth が -π 付近でも連続に判定できる
  assert.equal(isInCutWedge(Math.PI - 0.1, -Math.PI + 0.1, 0.5), true);
  assert.equal(isInCutWedge(-Math.PI + 0.1, Math.PI - 0.1, 0.5), true);
  assert.equal(isInCutWedge(-Math.PI + 0.6, Math.PI - 0.6, 0.2), false);

  // halfAngle が 0 以下なら常に false
  assert.equal(isInCutWedge(0, 0, 0), false);
  assert.equal(isInCutWedge(0, 0, -0.1), false);
});

test('layerIndexAtRadius は半径から層を選び、範囲外はクランプする', async () => {
  const { layerIndexAtRadius } = (await load()).data;

  const layers = [
    { visualOuter: 0.25 },
    { visualOuter: 0.6 },
    { visualOuter: 1 },
  ];
  assert.equal(layerIndexAtRadius(layers, 0), 0);
  assert.equal(layerIndexAtRadius(layers, 0.24), 0);
  // 境界は次の層に属する
  assert.equal(layerIndexAtRadius(layers, 0.25), 1);
  assert.equal(layerIndexAtRadius(layers, 0.59), 1);
  assert.equal(layerIndexAtRadius(layers, 0.6), 2);
  assert.equal(layerIndexAtRadius(layers, 1), 2);
  // 範囲外はクランプ
  assert.equal(layerIndexAtRadius(layers, -1), 0);
  assert.equal(layerIndexAtRadius(layers, 5), 2);

  // 空配列や非配列は -1
  assert.equal(layerIndexAtRadius([], 0.5), -1);
  assert.equal(layerIndexAtRadius(null, 0.5), -1);

  // 実データでも各層の中央で正しい層が選べる
  const { INTERIORS } = (await load()).data;
  for (const body of Object.values(INTERIORS)) {
    const ls = body.layers;
    let prev = 0;
    ls.forEach((layer, i) => {
      const mid = (prev + layer.visualOuter) / 2;
      assert.equal(layerIndexAtRadius(ls, mid), i, `${body.id} の層 ${i} 中央`);
      prev = layer.visualOuter;
    });
  }
});

// 新旧モジュール混在キャッシュ対策。HTML から辿るモジュールグラフ全体が
// 同一の ?v= で取得されることを固定する。
const fs = require('node:fs');
const path = require('node:path');

const APP_DIR = path.join(__dirname, '..', '..', 'site', 'app13');
const VERSION_QUERY = 'v=20261206-interplanetary';
const RELATIVE_SPEC = /(['"])(\.\/[A-Za-z0-9._-]+\.mjs)(\?[^'"]*)?\1/g;

test('すべての相対 import に同一の ?v= が付いている', () => {
  const files = fs.readdirSync(APP_DIR).filter(name => name.endsWith('.mjs'));
  const seen = [];
  for (const file of files) {
    const text = fs.readFileSync(path.join(APP_DIR, file), 'utf8');
    for (const match of text.matchAll(RELATIVE_SPEC)) {
      seen.push({ file, spec: match[2], query: match[3] || '' });
    }
  }
  assert.ok(seen.length >= 30, `相対 import が少なすぎます (${seen.length})`);
  for (const { file, spec, query } of seen) {
    assert.equal(query, `?${VERSION_QUERY}`, `${file} の import ${spec} に ?${VERSION_QUERY} がありません`);
  }
  const queries = new Set(seen.map(entry => entry.query));
  assert.deepEqual([...queries], [`?${VERSION_QUERY}`], 'モジュールグラフ内で ?v= が揃っていません');
});

test('index.html は css と app.mjs を同一バージョンで読み込む', () => {
  const html = fs.readFileSync(path.join(APP_DIR, 'index.html'), 'utf8');
  assert.match(html, /href="\.\/app\.css\?v=20261206-interplanetary"/);
  assert.match(html, /src="\.\/app\.mjs\?v=20261206-interplanetary"/);
});
