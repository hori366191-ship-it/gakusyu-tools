'use strict';

/**
 * site/app13 の用語整理（言い換え）と用語解説データのオフライン回帰テスト。
 * 実行: node --test scripts/tests/app13-glossary.test.cjs
 */

const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

const APP = join(__dirname, '..', '..', 'site', 'app13');
const read = name => readFileSync(join(APP, name), 'utf8');
const TOKEN = /\{\{([a-zA-Z][\w-]*)\}\}/g;
const DISPLAY_FILES = ['bodies.mjs', 'observations.mjs', 'moon-observations.mjs', 'moon-maps.mjs', 'interior-data.mjs', 'app.mjs', 'index.html'];
// app.mjs は {{key}} を分解する正規表現そのものを持つため、{{ の残留確認から外す。
const TOKEN_FREE_FILES = DISPLAY_FILES.filter(name => name !== 'app.mjs');

test('every term token resolves and every glossary entry is used', async () => {
  const { GLOSSARY } = await import('../../site/app13/glossary.mjs');
  const tokens = new Set();
  for (const name of DISPLAY_FILES) {
    const text = read(name);
    for (const match of text.matchAll(TOKEN)) tokens.add(match[1]);
    for (const match of text.matchAll(/data-term="([a-zA-Z][\w-]*)"/g)) tokens.add(match[1]);
  }
  for (const key of tokens) assert.ok(GLOSSARY[key], `未定義の用語キー: ${key}`);
  for (const key of Object.keys(GLOSSARY)) assert.ok(tokens.has(key), `どこでも使われていない用語: ${key}`);
});

test('each glossary entry has a term and a short explanation', async () => {
  const { GLOSSARY } = await import('../../site/app13/glossary.mjs');
  assert.ok(Object.keys(GLOSSARY).length >= 32);
  for (const [key, entry] of Object.entries(GLOSSARY)) {
    assert.ok(entry.term, `${key} に term がありません`);
    assert.ok(entry.text, `${key} に text がありません`);
    assert.ok(!entry.text.includes('{{'), `${key} の説明に用語トークンが入っています`);
    assert.ok(entry.text.length <= 140, `${key} の説明が長すぎます`);
    if (entry.href) assert.match(entry.href, /^https:\/\//, key);
  }
});

test('glossary explanations avoid the word 焦点', async () => {
  const { GLOSSARY } = await import('../../site/app13/glossary.mjs');
  for (const [key, entry] of Object.entries(GLOSSARY)) {
    assert.ok(!entry.text.includes('焦点'), `${key} の説明に「焦点」が残っています`);
  }
});

test('no term tokens or replaced wording remain in the displayed strings', () => {
  const banned = [
    '岩石惑星', '天王星型惑星', '恒星自転周期', '親惑星', '逆行',
    '太陽日', '実密度', '粘り気', '流路', '位相', '画像モザイク', 'モザイク',
    '全球地図', 'カッシーニISS',
  ];
  for (const name of DISPLAY_FILES) {
    const text = read(name);
    for (const word of banned) assert.ok(!text.includes(word), `${name} に「${word}」が残っています`);
    if (TOKEN_FREE_FILES.includes(name)) {
      assert.ok(!text.replace(TOKEN, '').includes('{{'), `${name} に未処理の {{ が残っています`);
    }
  }
});
