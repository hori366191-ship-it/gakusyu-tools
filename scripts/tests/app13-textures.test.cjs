const test = require('node:test');
const assert = require('node:assert/strict');
const { readdirSync, readFileSync } = require('node:fs');
const { join } = require('node:path');
const source = import('../../site/app13/texture-policy.mjs');
const root = join(__dirname, '../../site');

test('only visible, large planets are eligible for detailed maps', async () => {
  const { preferredMapSize: pick } = await source;
  assert.equal(pick('sun', .5, 3, false, 8192), 0);
  assert.equal(pick('earth', .01, 3, false, 8192), 0);
  assert.equal(pick('earth', .08, 3, false, 8192), 1024);
  assert.equal(pick('earth', .14, 3, false, 8192), 1024);
  assert.equal(pick('earth', .14, 2, false, 8192), 2048);
  assert.equal(pick('earth', .22, 3, false, 8192), 4096);
  assert.equal(pick('jupiter', .22, 3, false, 8192), 3600);
  assert.equal(pick('venus', .24, 3, false, 8192), 4096);
  assert.equal(pick('saturn', .17, 3, false, 8192), 1800);
  assert.equal(pick('uranus', .08, 3, false, 8192), 384);
  assert.equal(pick('neptune', .24, 3, false, 8192), 720);
});

test('coarse pointers, performance and GPU limits bound requested texture sizes', async () => {
  const { preferredMapSize: pick } = await source;
  assert.equal(pick('earth', .24, 3, true, 8192), 2048);
  assert.equal(pick('earth', .24, 3, false, 2048), 2048);
  assert.equal(pick('earth', .24, 3, false, 1024), 1024);
  assert.equal(pick('earth', .24, 3, false, 512), 0);
  assert.equal(pick('earth', .24, 0, true, 8192), 1024);
  assert.equal(pick('earth', .18, 1, true, 8192), 1024);
  assert.equal(pick('earth', .24, 1, true, 8192), 2048);
  assert.equal(pick('mercury', .28, 3, false, 8192), 4096);
  assert.equal(pick('mercury', .28, 3, true, 8192), 2048);
});

function webpInfo(data) {
  assert.equal(data.toString('ascii', 0, 4), 'RIFF');
  assert.equal(data.toString('ascii', 8, 12), 'WEBP');
  if (data.toString('ascii', 12, 16) === 'VP8X') {
    return [data.readUIntLE(24, 3) + 1, data.readUIntLE(27, 3) + 1, Boolean(data[20] & 0x10)];
  }
  if (data.toString('ascii', 12, 16) === 'VP8L') {
    assert.equal(data[20], 0x2f);
    const spec = data.readUInt32LE(21);
    return [(spec & 0x3fff) + 1, ((spec >>> 14) & 0x3fff) + 1, Boolean(spec & (1 << 28))];
  }
  assert.equal(data.toString('ascii', 12, 16), 'VP8 ');
  return [data.readUInt16LE(26) & 0x3fff, data.readUInt16LE(28) & 0x3fff, false];
}

test('all generated maps are local 2:1 assets with bounded download size and source credits', async () => {
  const { MAP_LEVELS } = await source;
  const masked = new Set(['saturn', 'uranus', 'neptune']);
  const credits = readFileSync(join(root, 'credits.html'), 'utf8');
  assert.equal(Object.keys(MAP_LEVELS).length, 8);
  for (const [planet, widths] of Object.entries(MAP_LEVELS)) {
    assert.match(credits, new RegExp(`id="solar-${planet}"`));
    for (const width of widths) {
      const data = readFileSync(join(root, 'app13', 'textures', `${planet}-${width}.webp`));
      assert.deepEqual(webpInfo(data), [width, width / 2, masked.has(planet)]);
      assert.ok(data.length < (width <= 1024 ? 150_000 : width <= 2048 ? 520_000 : 2_100_000), `${planet}-${width}`);
    }
  }
});

test('Venus documents Solar System Scope 4K cloud source and shader atmosphere', () => {
  const credits = readFileSync(join(root, 'credits.html'), 'utf8');
  const app = readFileSync(join(root, 'app13', 'app.mjs'), 'utf8');
  assert.match(credits, /id="solar-venus"[^\n]+Solar System Scope/);
  assert.match(app, /venus: '[^'\n]+Solar System Scope/);
});

test('each moon has a bounded 2K WebP map, normal map, and transparent source note', async () => {
  const { MOONS } = await import('../../site/app13/moons.mjs');
  const { MOON_MAPS } = await import('../../site/app13/moon-maps.mjs');
  assert.equal(Object.keys(MOON_MAPS).length, 21);
  for (const { id } of MOONS) {
    const { href, note, aiEnhanced } = MOON_MAPS[id];
    assert.match(href, /^https:\/\//);
    assert.equal(note.includes('Gemini Nano Banana 3'), Boolean(aiEnhanced), id);
    const data = readFileSync(join(root, 'app13', 'textures', 'moons', `${id}.webp`));
    assert.deepEqual(webpInfo(data), [2048, 1024, false], id);
    assert.ok(data.length < 1_000_000, `${id} too large: ${data.length}`);
    const normalData = readFileSync(join(root, 'app13', 'textures', 'moons', `${id}-normal.webp`));
    const [nw, nh, na] = webpInfo(normalData);
    assert.ok(nw >= 1024 && nh === nw / 2 && !na, `${id}-normal`);
    assert.ok(normalData.length < 700_000, `${id}-normal too large: ${normalData.length}`);
  }
  assert.match(MOON_MAPS.nereid.note, /全体が画像生成AI/);
  assert.match(readFileSync(join(root, 'credits.html'), 'utf8'), /id="solar-moons"/);
});

test('small bodies have 2:1 WebP albedo and normal maps', () => {
  const specs = [
    ['ceres', 2048],
    ['pluto', 2048],
    ['halley', 1024],
  ];
  for (const [id, width] of specs) {
    const color = readFileSync(join(root, 'app13', 'textures', 'small-bodies', `${id}.webp`));
    assert.deepEqual(webpInfo(color), [width, width / 2, false], id);
    assert.ok(color.length < 1_000_000, id);
    const norm = readFileSync(join(root, 'app13', 'textures', 'small-bodies', `${id}-normal.webp`));
    const [nw, nh, na] = webpInfo(norm);
    assert.ok(nw >= 1024 && nh === nw / 2 && !na, `${id}-normal`);
  }
});

test('mixed moon maps have one compact binary coverage image matching the base map size', async () => {
  const { MOON_MAPS } = await import('../../site/app13/moon-maps.mjs');
  const dir = join(root, 'app13', 'textures', 'moons');
  const names = Object.entries(MOON_MAPS).filter(([id, map]) => {
    assert.equal(Boolean(map.coverageMap), map.partial && id !== 'nereid', id);
    return map.coverageMap;
  }).map(([id]) => `${id}-coverage.png`).sort();
  assert.equal(names.length, 10);
  assert.deepEqual(readdirSync(dir).filter(name => name.endsWith('-coverage.png')).sort(), names);
  for (const name of names) {
    const png = readFileSync(join(dir, name));
    assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    assert.equal(png.toString('ascii', 12, 16), 'IHDR');
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1024, 512]);
    assert.deepEqual([png[24], png[25]], [1, 0]); // 1-bit grayscale
    assert.ok(png.length < 10_000, name);
  }
});
