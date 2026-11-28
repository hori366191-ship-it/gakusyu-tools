'use strict';

/**
 * site/app13 の気温カードのオフライン回帰テスト。
 * 実行: node --test scripts/tests/app13-readings.test.cjs
 */

const test = require('node:test');
const assert = require('node:assert/strict');

const plain = text => text.replace(/\{\{[a-zA-Z][\w-]*\}\}/g, '');
const TEMPERATURE = /^(?:約)?-?[\d,]+ ℃$/u;

test('planets show temperature cards between the orbit radius and the periods', async () => {
  const { BODIES, BODY_TEMPERATURES, readingsFor } = await import('../../site/app13/bodies.mjs');
  for (const body of BODIES.filter(entry => entry.a)) {
    assert.ok(BODY_TEMPERATURES[body.id], `${body.id} に気温データがありません`);
    const values = readingsFor(body);
    const labels = values.map(([label]) => plain(label));
    assert.equal(labels[0], '平均半径', body.id);
    assert.equal(labels[1], '軌道長半径', body.id);
    assert.equal(labels.at(-2), '公転周期', body.id);
    assert.equal(labels.at(-1), '自転周期（恒星基準）', body.id);
    const temperatures = values.slice(2, -2);
    assert.ok(temperatures.length >= 1, body.id);
    for (const [label, value] of temperatures) {
      assert.match(plain(label), /気温/, body.id);
      assert.match(value, TEMPERATURE, `${body.id} ${value}`);
    }
  }
});

test('the Sun keeps its photosphere temperature and gains no temperature card', async () => {
  const { BODIES, BODY_TEMPERATURES, readingsFor } = await import('../../site/app13/bodies.mjs');
  const sun = BODIES.find(body => body.id === 'sun');
  assert.equal(BODY_TEMPERATURES.sun, undefined);
  const values = readingsFor(sun);
  assert.equal(values.length, 3);
  const photosphere = values.find(([label]) => plain(label).includes('表面温度（光球）'));
  assert.ok(photosphere);
  assert.match(photosphere[1], /5,500 ℃/);
  assert.ok(values.every(([, value]) => !/^約?-?[\d,]+ ℃$/u.test(value) || photosphere[1] === value));
});

test('planet temperatures are ordered correctly, use ℃ and cite an https source', async () => {
  const { BODY_TEMPERATURES } = await import('../../site/app13/bodies.mjs');
  for (const [id, { href, items }] of Object.entries(BODY_TEMPERATURES)) {
    assert.match(href, /^https:\/\//, id);
    assert.ok(items.length >= 1, id);
    for (const { label, value } of items) {
      assert.ok(label, id);
      assert.ok(Number.isFinite(value), `${id} の気温が数値ではありません`);
    }
    if (items.length === 2) {
      assert.ok(items[0].value > items[1].value, `${id} の最高気温が最低気温以下です`);
      assert.match(items[0].label, /最高/, id);
      assert.match(items[1].label, /最低/, id);
    }
  }
});

test('giant planets use the atmosphere label and Earth is marked as a record', async () => {
  const { readingsFor } = await import('../../site/app13/bodies.mjs');
  const { BODIES } = await import('../../site/app13/bodies.mjs');
  const labelsFor = id => readingsFor(BODIES.find(body => body.id === id)).map(([label]) => plain(label));
  for (const id of ['jupiter', 'saturn', 'uranus', 'neptune']) {
    assert.ok(labelsFor(id).includes('大気の気温'), `${id} のラベルが大気の気温ではありません`);
  }
  const earth = labelsFor('earth');
  assert.ok(earth.some(label => /最高気温（地表・記録）/.test(label)), '地球の最高気温に記録の明示がありません');
  assert.ok(earth.some(label => /最低気温（地表・記録）/.test(label)), '地球の最低気温に記録の明示がありません');
});

test('satellite temperature cards only exist for moons with a NASA source', async () => {
  const { MOONS } = await import('../../site/app13/moons.mjs');
  const expected = { moon: 2, enceladus: 1, triton: 1 };
  for (const body of MOONS) {
    const temperatures = body.temperatures;
    assert.equal(temperatures?.items.length ?? 0, expected[body.id] ?? 0, body.id);
    if (!temperatures) continue;
    assert.match(temperatures.href, /^https:\/\/science\.nasa\.gov\//, body.id);
    if (temperatures.items.length === 2) {
      assert.ok(temperatures.items[0].value > temperatures.items[1].value, body.id);
    }
  }
});
