'use strict';

/**
 * scripts/tests/app21-world-data.test.cjs
 *
 * app21 世界 6 州・全 197 カ国・地域の WBD1 バイナリバンドル（world_boards_b64.json）
 * および日本語図鑑カルテ（world_cards.json）のバイナリ整合・幾何不変条件・
 * 5 樹種彩色・コース編成・図鑑スキーマをオフラインで厳格検証するテスト。
 */

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');

const REPO_ROOT = path.resolve(__dirname, '..', '..');
const DATA_DIR = path.join(REPO_ROOT, 'site-src', 'app21', 'data');
const BOARDS_B64_PATH = path.join(DATA_DIR, 'world_boards_b64.json');
const WORLD_CARDS_PATH = path.join(DATA_DIR, 'world_cards.json');

const WBD1_MAGIC = 0x31444257; // "WBD1" LE
const EXPECTED_BOARDS = [
  { boardId: 'asia', boardNum: 1, pieceCount: 48, numSubcourses: 3, insets: 2 },
  { boardId: 'europe', boardNum: 2, pieceCount: 46, numSubcourses: 3, insets: 6 },
  { boardId: 'africa', boardNum: 3, pieceCount: 54, numSubcourses: 3, insets: 0 },
  { boardId: 'north_america', boardNum: 4, pieceCount: 23, numSubcourses: 2, insets: 7 },
  { boardId: 'south_america', boardNum: 5, pieceCount: 12, numSubcourses: 1, insets: 0 },
  { boardId: 'oceania', boardNum: 6, pieceCount: 14, numSubcourses: 1, insets: 0 },
];

const EXPECTED_COURSES = [
  { id: 'w_asia_east_se', boardId: 'asia', wasmCourseId: 0, count: 17 },
  { id: 'w_asia_south_central', boardId: 'asia', wasmCourseId: 1, count: 13 },
  { id: 'w_asia_west', boardId: 'asia', wasmCourseId: 2, count: 18 },
  { id: 'w_asia_all', boardId: 'asia', wasmCourseId: 6, count: 48 },
  { id: 'w_eur_west_north', boardId: 'europe', wasmCourseId: 0, count: 16 },
  { id: 'w_eur_south', boardId: 'europe', wasmCourseId: 1, count: 18 },
  { id: 'w_eur_east', boardId: 'europe', wasmCourseId: 2, count: 12 },
  { id: 'w_eur_all', boardId: 'europe', wasmCourseId: 6, count: 46 },
  { id: 'w_afr_north_west', boardId: 'africa', wasmCourseId: 0, count: 22 },
  { id: 'w_afr_central_east', boardId: 'africa', wasmCourseId: 1, count: 18 },
  { id: 'w_afr_south_indian', boardId: 'africa', wasmCourseId: 2, count: 14 },
  { id: 'w_afr_all', boardId: 'africa', wasmCourseId: 6, count: 54 },
  { id: 'w_nam_mainland', boardId: 'north_america', wasmCourseId: 0, count: 10 },
  { id: 'w_nam_caribbean', boardId: 'north_america', wasmCourseId: 1, count: 13 },
  { id: 'w_nam_all', boardId: 'north_america', wasmCourseId: 6, count: 23 },
  { id: 'w_sam_all', boardId: 'south_america', wasmCourseId: 6, count: 12 },
  { id: 'w_oce_all', boardId: 'oceania', wasmCourseId: 6, count: 14 },
];

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

/**
 * WBD1 バイナリを仕様（docs/app21/world-map-plan.md 3.1）通り厳密デコードする
 */
function parseWbd1(buf) {
  assert.ok(buf.length >= 96, `WBD1 ヘッダ長不足: ${buf.length}`);
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);

  const header = {
    magic: dv.getUint32(0, true),
    boardNum: dv.getUint32(4, true),
    numPieces: dv.getUint32(8, true),
    numSubcourses: dv.getUint32(12, true),
    numVerts: dv.getUint32(16, true),
    numTriIndices: dv.getUint32(20, true),
    numRings: dv.getUint32(24, true),
    numRingVerts: dv.getUint32(28, true),
    numBgVerts: dv.getUint32(32, true),
    numBgTriIndices: dv.getUint32(36, true),
    numBgRings: dv.getUint32(40, true),
    numBgRingVerts: dv.getUint32(44, true),
    numInsets: dv.getUint32(48, true),
    heightmapSize: dv.getUint32(52, true),
    boardMinX: dv.getFloat32(56, true),
    boardMinZ: dv.getFloat32(60, true),
    boardMaxX: dv.getFloat32(64, true),
    boardMaxZ: dv.getFloat32(68, true),
    sdfMinX: dv.getFloat32(72, true),
    sdfMinZ: dv.getFloat32(76, true),
    sdfSpan: dv.getFloat32(80, true),
    compassX: dv.getFloat32(84, true),
    compassZ: dv.getFloat32(88, true),
    flags: dv.getUint32(92, true),
  };

  let off = 96;
  const pieces = [];
  for (let i = 0; i < header.numPieces; i++) {
    pieces.push({
      code: i + 1,
      regionId: dv.getUint32(off + 0, true),
      subcourseId: dv.getUint32(off + 4, true),
      woodId: dv.getUint32(off + 8, true),
      pieceKind: dv.getUint32(off + 12, true),
      centerX: dv.getFloat32(off + 16, true),
      centerZ: dv.getFloat32(off + 20, true),
      minX: dv.getFloat32(off + 24, true),
      minZ: dv.getFloat32(off + 28, true),
      maxX: dv.getFloat32(off + 32, true),
      maxZ: dv.getFloat32(off + 36, true),
      trayScale: dv.getFloat32(off + 40, true),
      area: dv.getFloat32(off + 44, true),
      triStart: dv.getUint32(off + 48, true),
      triCount: dv.getUint32(off + 52, true),
      ringFirst: dv.getUint32(off + 56, true),
      ringCount: dv.getUint32(off + 60, true),
      adjLo: dv.getUint32(off + 64, true),
      adjHi: dv.getUint32(off + 68, true),
    });
    off += 72;
  }

  const readF32 = (n) => {
    const out = new Float32Array(n);
    for (let i = 0; i < n; i++) out[i] = dv.getFloat32(off + i * 4, true);
    off += n * 4;
    return out;
  };
  const readU32 = (n) => {
    const out = new Uint32Array(n);
    for (let i = 0; i < n; i++) out[i] = dv.getUint32(off + i * 4, true);
    off += n * 4;
    return out;
  };

  const vertX = readF32(header.numVerts);
  const vertZ = readF32(header.numVerts);
  const vertH = readF32(header.numVerts);
  const triIndices = readU32(header.numTriIndices);
  const ringStart = readU32(header.numRings);
  const ringLen = readU32(header.numRings);
  const ringVerts = readU32(header.numRingVerts);

  const bgVertX = readF32(header.numBgVerts);
  const bgVertZ = readF32(header.numBgVerts);
  const bgTriIndices = readU32(header.numBgTriIndices);
  const bgRingStart = readU32(header.numBgRings);
  const bgRingLen = readU32(header.numBgRings);
  const bgRingVerts = readU32(header.numBgRingVerts);

  const insets = [];
  for (let i = 0; i < header.numInsets; i++) {
    insets.push({
      minX: dv.getFloat32(off + 0, true),
      minZ: dv.getFloat32(off + 4, true),
      maxX: dv.getFloat32(off + 8, true),
      maxZ: dv.getFloat32(off + 12, true),
      pinX: dv.getFloat32(off + 16, true),
      pinZ: dv.getFloat32(off + 20, true),
    });
    off += 24;
  }

  const hmBytes = header.heightmapSize * header.heightmapSize;
  const heightmap = buf.subarray(off, off + hmBytes);
  off += hmBytes;

  return {
    header,
    pieces,
    vertX,
    vertZ,
    vertH,
    triIndices,
    ringStart,
    ringLen,
    ringVerts,
    bgVertX,
    bgVertZ,
    bgTriIndices,
    bgRingStart,
    bgRingLen,
    bgRingVerts,
    insets,
    heightmap,
    parsedBytes: off,
  };
}

function decodeNeighborsFromMask(adjLo, adjHi, numPieces) {
  const out = [];
  for (let idx = 0; idx < numPieces; idx++) {
    const bit = idx < 32 ? ((adjLo >>> idx) & 1) : ((adjHi >>> (idx - 32)) & 1);
    if (bit) out.push(idx + 1);
  }
  return out;
}

const boardsBundle = readJson(BOARDS_B64_PATH);
const worldCards = readJson(WORLD_CARDS_PATH);
const decodedBoards = {};
for (const exp of EXPECTED_BOARDS) {
  const b64 = boardsBundle.boards[exp.boardId];
  assert.ok(typeof b64 === 'string' && b64.length > 0, `ボード欠落: ${exp.boardId}`);
  const raw = zlib.gunzipSync(Buffer.from(b64, 'base64'));
  decodedBoards[exp.boardId] = { raw, parsed: parseWbd1(raw) };
}

test('1. world_boards_b64.json の構造・6 州完備・サイズ予算チェック', () => {
  assert.equal(boardsBundle.schema_version, 1);
  assert.equal(boardsBundle.encoding, 'gzip+base64');
  assert.deepEqual(
    Object.keys(boardsBundle.boards),
    EXPECTED_BOARDS.map((b) => b.boardId),
  );
  const stat = fs.statSync(BOARDS_B64_PATH);
  assert.ok(
    stat.size >= 800 * 1024 && stat.size <= 1700 * 1024,
    `Phase 6 高精細バンドルサイズ範囲外: ${stat.size} bytes`,
  );
});

test('2. 全 6 州 WBD1 バイナリのヘッダ Magic・バイト長・512×512 標高・高精細頂点下限・合計 197 カ国整合', () => {
  let totalPieces = 0;
  let totalVerts = 0;
  for (const exp of EXPECTED_BOARDS) {
    const { raw, parsed } = decodedBoards[exp.boardId];
    const h = parsed.header;
    assert.equal(h.magic, WBD1_MAGIC, `${exp.boardId}: magic 不一致`);
    assert.equal(h.boardNum, exp.boardNum, `${exp.boardId}: board_num 不一致`);
    assert.equal(h.numPieces, exp.pieceCount, `${exp.boardId}: num_pieces 不一致`);
    assert.ok(h.numPieces >= 1 && h.numPieces <= 64, `${exp.boardId}: num_pieces 上限超過`);
    assert.equal(h.numSubcourses, exp.numSubcourses, `${exp.boardId}: num_subcourses 不一致`);
    assert.equal(h.numInsets, exp.insets, `${exp.boardId}: num_insets 不一致`);
    assert.equal(h.heightmapSize, 512, `${exp.boardId}: heightmap_size は 512 必須`);
    assert.equal(h.numTriIndices % 3, 0, `${exp.boardId}: num_tri_indices は 3 の倍数`);
    assert.equal(h.numBgTriIndices % 3, 0, `${exp.boardId}: num_bg_tri_indices は 3 の倍数`);
    assert.ok(h.numVerts <= 65536, `${exp.boardId}: num_verts 上限超過: ${h.numVerts}`);
    assert.ok(h.numTriIndices <= 262144, `${exp.boardId}: num_tri_indices 上限超過: ${h.numTriIndices}`);
    assert.ok(h.numRings <= 4096, `${exp.boardId}: num_rings 上限超過: ${h.numRings}`);
    assert.ok(h.numRingVerts <= 98304, `${exp.boardId}: num_ring_verts 上限超過: ${h.numRingVerts}`);
    assert.equal(parsed.parsedBytes, raw.length, `${exp.boardId}: WBD1 バイト長が 1 バイトもズレてはならない`);
    assert.ok(raw.length < 4194304, `${exp.boardId}: WASM 4MiB バッファ超過: ${raw.length}`);

    // 座標・ハイトマップ検証
    for (const v of [
      h.boardMinX, h.boardMinZ, h.boardMaxX, h.boardMaxZ,
      h.sdfMinX, h.sdfMinZ, h.sdfSpan, h.compassX, h.compassZ,
    ]) {
      assert.ok(Number.isFinite(v), `${exp.boardId}: 非有限ヘッダ座標`);
    }
    assert.ok(h.boardMaxX > h.boardMinX && h.boardMaxZ > h.boardMinZ);
    assert.ok(h.sdfSpan > 10.0);
    assert.equal(parsed.heightmap.length, 262144, `${exp.boardId}: 512×512 ハイトマップ長不一致`);
    let hmMin = 255;
    let hmMax = 0;
    for (let i = 0; i < parsed.heightmap.length; i++) {
      const v = parsed.heightmap[i];
      if (v < hmMin) hmMin = v;
      if (v > hmMax) hmMax = v;
    }
    assert.ok(hmMax >= 200 && hmMax > hmMin, `${exp.boardId}: ハイトマップ起伏不足 (${hmMin}..${hmMax})`);
    totalPieces += h.numPieces;
    totalVerts += h.numVerts;
  }
  assert.equal(totalPieces, 197, '6 州合計ピース数は厳密に 197 であること');
  assert.ok(totalVerts >= 40000, `6 州合計頂点数が Phase 6 下限（40,000）未満: ${totalVerts}`);
});

test('3. 全 197 カ国の幾何不変条件（面積正・裏返り法線ゼロ・インデックス範囲・5樹種彩色・インセット非重複）', () => {
  for (const exp of EXPECTED_BOARDS) {
    const { parsed } = decodedBoards[exp.boardId];
    const { header: h, pieces, vertX, vertZ, vertH, triIndices, ringStart, ringLen, ringVerts } = parsed;

    for (let i = 0; i < h.numVerts; i++) {
      assert.ok(Number.isFinite(vertX[i]) && Number.isFinite(vertZ[i]), `${exp.boardId}: 非有限頂点`);
      assert.ok(Number.isFinite(vertH[i]) && vertH[i] >= 0.0 && vertH[i] <= 1.0, `${exp.boardId}: 標高範囲外`);
    }

    for (const p of pieces) {
      assert.ok(p.woodId >= 0 && p.woodId <= 4, `${exp.boardId}#${p.code}: wood_id 範囲外`);
      assert.ok(p.pieceKind === 0 || p.pieceKind === 1 || p.pieceKind === 2);
      assert.ok(p.subcourseId < h.numSubcourses, `${exp.boardId}#${p.code}: subcourse_id 範囲外`);
      assert.ok(p.triCount >= 1, `${exp.boardId}#${p.code}: tri_count >= 1 必須`);
      assert.ok(p.ringCount >= 1, `${exp.boardId}#${p.code}: ring_count >= 1 必須`);
      assert.equal(p.triStart % 3, 0, `${exp.boardId}#${p.code}: tri_start は 3 の倍数`);
      assert.ok(p.triStart + p.triCount * 3 <= h.numTriIndices);
      assert.ok(p.ringFirst + p.ringCount <= h.numRings);
      assert.ok(Number.isFinite(p.centerX) && Number.isFinite(p.centerZ));
      assert.ok(Number.isFinite(p.trayScale) && p.trayScale > 0.05 && p.trayScale < 15.0,
        `${exp.boardId}#${p.code}: 異常な tray_scale=${p.trayScale}`);
      assert.ok(Number.isFinite(p.area) && p.area > 0.0);
      assert.ok(p.maxX > p.minX && p.maxZ > p.minZ);

      // 三角形巻き順（上面 +Y 向き: det2d < 0、build_japan_3d_data.py と完全同一）
      for (let t = 0; t < p.triCount; t++) {
        const base = p.triStart + t * 3;
        const i0 = triIndices[base];
        const i1 = triIndices[base + 1];
        const i2 = triIndices[base + 2];
        assert.ok(i0 < h.numVerts && i1 < h.numVerts && i2 < h.numVerts);
        const det =
          (vertX[i1] - vertX[i0]) * (vertZ[i2] - vertZ[i0]) -
          (vertZ[i1] - vertZ[i0]) * (vertX[i2] - vertX[i0]);
        assert.ok(det < -1e-10, `${exp.boardId}#${p.code}: 裏返りまたは退化三角形 det=${det}`);
      }

      // 外周リング巻き順（signed_area < 0）
      for (let r = 0; r < p.ringCount; r++) {
        const ri = p.ringFirst + r;
        const rs = ringStart[ri];
        const rl = ringLen[ri];
        assert.ok(rl >= 3 && rs + rl <= h.numRingVerts);
        let sa = 0;
        for (let k = 0; k < rl; k++) {
          const va = ringVerts[rs + k];
          const vb = ringVerts[rs + ((k + 1) % rl)];
          assert.ok(va < h.numVerts && vb < h.numVerts);
          sa += vertX[va] * vertZ[vb] - vertX[vb] * vertZ[va];
        }
        assert.ok(sa < -1e-7, `${exp.boardId}#${p.code} ring#${r}: 外周リング巻き順不正 sa=${sa}`);
      }

      // 隣接 5 樹種衝突ゼロ ＆ 隣接ビットマスク対称性検証
      const nbs = decodeNeighborsFromMask(p.adjLo, p.adjHi, h.numPieces);
      for (const nbCode of nbs) {
        assert.notEqual(nbCode, p.code, '自己隣接禁止');
        const nb = pieces[nbCode - 1];
        assert.notEqual(
          nb.woodId,
          p.woodId,
          `${exp.boardId}: 隣接ピース ${p.code} と ${nbCode} の woodId が衝突 (${p.woodId})`,
        );
        const revNbs = decodeNeighborsFromMask(nb.adjLo, nb.adjHi, h.numPieces);
        assert.ok(revNbs.includes(p.code), `${exp.boardId}: 隣接ビットマスク非対称 ${p.code}<->${nbCode}`);
      }
    }

    // 外周ガイド彫刻大陸（bg_*）の三角形インデックス・法線向き検証
    for (let i = 0; i < h.numBgVerts; i++) {
      assert.ok(Number.isFinite(parsed.bgVertX[i]) && Number.isFinite(parsed.bgVertZ[i]));
    }
    for (let base = 0; base < h.numBgTriIndices; base += 3) {
      const i0 = parsed.bgTriIndices[base];
      const i1 = parsed.bgTriIndices[base + 1];
      const i2 = parsed.bgTriIndices[base + 2];
      assert.ok(i0 < h.numBgVerts && i1 < h.numBgVerts && i2 < h.numBgVerts);
      const det =
        (parsed.bgVertX[i1] - parsed.bgVertX[i0]) * (parsed.bgVertZ[i2] - parsed.bgVertZ[i0]) -
        (parsed.bgVertZ[i1] - parsed.bgVertZ[i0]) * (parsed.bgVertX[i2] - parsed.bgVertX[i0]);
      assert.ok(det < -1e-10, `${exp.boardId}: ガイド大陸裏返り三角形 det=${det}`);
    }

    // 真鍮インセット枠同士の非重複検証
    for (let i = 0; i < parsed.insets.length; i++) {
      const a = parsed.insets[i];
      assert.ok(a.maxX > a.minX && a.maxZ > a.minZ);
      assert.ok(Number.isFinite(a.pinX) && Number.isFinite(a.pinZ));
      for (let j = i + 1; j < parsed.insets.length; j++) {
        const b = parsed.insets[j];
        const separated = a.maxX <= b.minX || b.maxX <= a.minX || a.maxZ <= b.minZ || b.maxZ <= a.minZ;
        assert.ok(separated, `${exp.boardId}: インセット枠 ${i} と ${j} が重複`);
      }
    }
  }
});

test('4. world_cards.json のコース編成・197 カ国網羅・WBD1 同期・日本語カルテ品質・国旗絵文字禁止', () => {
  assert.equal(worldCards.schema_version, 1);
  assert.equal(worldCards.boards.length, 6);
  assert.equal(worldCards.countries.length, 197);

  // Unicode 国旗絵文字（Regional Indicator U+1F1E6..U+1F1FF / タグ国旗 U+1F3F4）禁止
  const rawText = fs.readFileSync(WORLD_CARDS_PATH, 'utf8');
  assert.equal(/[\u{1F1E6}-\u{1F1FF}\u{1F3F4}]/u.test(rawText), false, 'Unicode 国旗絵文字が混入しています');

  // ISO 重複ゼロ ＆ 必須特殊地域・統合ルール確認
  const byIso = new Map();
  for (const c of worldCards.countries) {
    assert.equal(byIso.has(c.iso), false, `ISO 重複: ${c.iso}`);
    byIso.set(c.iso, c);
  }
  for (const mustHave of ['VAT', 'PSE', 'XKX', 'TWN', 'CYP', 'SOM', 'RUS', 'GEO', 'ARM', 'AZE', 'JPN', 'ZAF', 'LSO']) {
    assert.ok(byIso.has(mustHave), `必須国/地域が欠落: ${mustHave}`);
  }
  assert.equal(byIso.has('CYN'), false, '北キプロス(CYN)はキプロス(CYP)に統合すること');
  assert.equal(byIso.has('CNM'), false, 'キプロス緩衝地帯(CNM)はキプロス(CYP)に統合すること');
  assert.equal(byIso.has('ESB'), false, 'デケリア基地(ESB)はキプロス(CYP)に統合すること');
  assert.equal(byIso.has('WSB'), false, 'アクロティリ基地(WSB)はキプロス(CYP)に統合すること');
  assert.equal(byIso.has('KAB'), false, 'バイコヌール(KAB)はカザフスタン(KAZ)に統合すること');
  assert.equal(byIso.has('SOL'), false, 'ソマリランド(SOL)はソマリア(SOM)に統合すること');
  assert.equal(byIso.get('RUS').boardId, 'europe');
  assert.equal(byIso.get('CYP').boardId, 'europe');
  // キプロス（CYP+CYN+CNM+ESB+WSB）が隙間なく 1 枚のピースへ融合されていること
  const cypPiece = decodedBoards.europe.parsed.pieces[byIso.get('CYP').code - 1];
  assert.equal(cypPiece.ringCount, 1, `キプロス島が単一リングへ融合されていません: ringCount=${cypPiece.ringCount}`);
  for (const cauc of ['GEO', 'ARM', 'AZE']) {
    assert.equal(byIso.get(cauc).boardId, 'asia');
  }

  // 全固定コース整合検証
  assert.equal(worldCards.courses.length, EXPECTED_COURSES.length);
  for (const expCourse of EXPECTED_COURSES) {
    const actual = worldCards.courses.find((co) => co.id === expCourse.id);
    assert.ok(actual, `コース欠落: ${expCourse.id}`);
    assert.equal(actual.boardId, expCourse.boardId);
    assert.equal(actual.wasmCourseId, expCourse.wasmCourseId);
    assert.equal(actual.count, expCourse.count);

    const matchedCountries = worldCards.countries.filter((c) => {
      if (c.boardId !== expCourse.boardId) return false;
      return expCourse.wasmCourseId === 6 ? true : c.subcourseId === expCourse.wasmCourseId;
    });
    assert.equal(matchedCountries.length, expCourse.count, `コース ${expCourse.id} の実国数不一致`);
  }

  // 各ボード内での code 連番・WBD1 同期・必須フィールド非空チェック
  for (const exp of EXPECTED_BOARDS) {
    const bc = worldCards.countries.filter((c) => c.boardId === exp.boardId);
    assert.equal(bc.length, exp.pieceCount);
    const { parsed } = decodedBoards[exp.boardId];

    for (let i = 0; i < bc.length; i++) {
      const c = bc[i];
      const p = parsed.pieces[i];
      assert.equal(c.code, i + 1, `${exp.boardId}: code 連番不一致`);
      assert.equal(c.boardNum, exp.boardNum);
      assert.equal(c.subcourseId, p.subcourseId, `${c.iso}: subcourseId が WBD1 と不一致`);
      assert.equal(c.woodId, p.woodId, `${c.iso}: woodId が WBD1 と不一致`);
      assert.equal(c.pieceKind, p.pieceKind, `${c.iso}: pieceKind が WBD1 と不一致`);
      assert.deepEqual(
        c.neighbors,
        decodeNeighborsFromMask(p.adjLo, p.adjHi, parsed.header.numPieces),
        `${c.iso}: neighbors が WBD1 隣接マスクと不一致`,
      );

      for (const field of ['name', 'shortName', 'kana', 'capital', 'capitalKana', 'continentName', 'regionName', 'reverseHint']) {
        assert.ok(typeof c[field] === 'string' && c[field].trim().length > 0, `${c.iso}.${field} が空`);
      }
      assert.equal(typeof c.capitalDiffers, 'boolean');
      assert.ok(Array.isArray(c.terrainTags) && c.terrainTags.length >= 2 && c.terrainTags.length <= 4,
        `${c.iso}: terrainTags 件数異常`);
      assert.ok(Array.isArray(c.featureTags) && c.featureTags.length >= 2 && c.featureTags.length <= 4,
        `${c.iso}: featureTags 件数異常`);
      assert.ok(c.reverseHint.startsWith('首都:'), `${c.iso}: reverseHint 書式不一致: ${c.reverseHint}`);
    }
  }
});

// ---------------- Phase 5 幾何不変条件ヘルパー ----------------

function insetAnchorPoint(ins) {
  const cx = 0.5 * (ins.minX + ins.maxX);
  const cz = 0.5 * (ins.minZ + ins.maxZ);
  const hxOuter = 0.5 * (ins.maxX - ins.minX) + 0.028;
  const hzOuter = 0.5 * (ins.maxZ - ins.minZ) + 0.028;
  const dx = ins.pinX - cx;
  const dz = ins.pinZ - cz;
  const t = Math.min(hxOuter / Math.max(Math.abs(dx), 1e-6), hzOuter / Math.max(Math.abs(dz), 1e-6));
  return [cx + dx * t, cz + dz * t];
}

function segsIntersectInclusive(a, b, c, d, eps = 1e-9) {
  if (Math.max(a[0], b[0]) < Math.min(c[0], d[0]) - eps || Math.max(c[0], d[0]) < Math.min(a[0], b[0]) - eps) {
    return false;
  }
  if (Math.max(a[1], b[1]) < Math.min(c[1], d[1]) - eps || Math.max(c[1], d[1]) < Math.min(a[1], b[1]) - eps) {
    return false;
  }
  const orient = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
  const o1 = orient(a, b, c);
  const o2 = orient(a, b, d);
  const o3 = orient(c, d, a);
  const o4 = orient(c, d, b);
  if (((o1 >= -eps && o2 <= eps) || (o1 <= eps && o2 >= -eps)) &&
      ((o3 >= -eps && o4 <= eps) || (o3 <= eps && o4 >= -eps))) {
    if (Math.abs(o1) > eps || Math.abs(o2) > eps || Math.abs(o3) > eps || Math.abs(o4) > eps) {
      return true;
    }
    if (Math.abs(b[0] - a[0]) >= Math.abs(b[1] - a[1])) {
      return Math.min(Math.max(a[0], b[0]), Math.max(c[0], d[0])) >= Math.max(Math.min(a[0], b[0]), Math.min(c[0], d[0])) - eps;
    }
    return Math.min(Math.max(a[1], b[1]), Math.max(c[1], d[1])) >= Math.max(Math.min(a[1], b[1]), Math.min(c[1], d[1])) - eps;
  }
  return false;
}

function segIntersectsExpandedRect(a, b, ins, pad) {
  const x0 = ins.minX - pad;
  const z0 = ins.minZ - pad;
  const x1 = ins.maxX + pad;
  const z1 = ins.maxZ + pad;
  if ((a[0] >= x0 && a[0] <= x1 && a[1] >= z0 && a[1] <= z1) ||
      (b[0] >= x0 && b[0] <= x1 && b[1] >= z0 && b[1] <= z1)) {
    return true;
  }
  const edges = [
    [[x0, z0], [x1, z0]],
    [[x1, z0], [x1, z1]],
    [[x1, z1], [x0, z1]],
    [[x0, z1], [x0, z0]],
  ];
  return edges.some(([e0, e1]) => segsIntersectInclusive(a, b, e0, e1));
}

function pointInRing2d(px, pz, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, zi] = ring[i];
    const [xj, zj] = ring[j];
    if ((zi > pz) !== (zj > pz)) {
      const xInt = ((xj - xi) * (pz - zi)) / (zj - zi) + xi;
      if (px < xInt) inside = !inside;
    }
  }
  return inside;
}

function minDistToRingEdges(px, pz, ring) {
  let best = Infinity;
  for (let i = 0; i < ring.length; i++) {
    const [ax, az] = ring[i];
    const [bx, bz] = ring[(i + 1) % ring.length];
    const dx = bx - ax;
    const dz = bz - az;
    const l2 = dx * dx + dz * dz;
    const t = l2 <= 1e-18 ? 0 : Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / l2));
    const d = Math.hypot(px - (ax + t * dx), pz - (az + t * dz));
    if (d < best) best = d;
  }
  return best;
}

test('5. 全 15 真鍮拡大インセット枠のリーダーライン非交差・他枠非貫通・矢印距離・コンパス非重複検証', () => {
  let totalInsetsChecked = 0;
  for (const exp of EXPECTED_BOARDS) {
    const { parsed } = decodedBoards[exp.boardId];
    const { header: h, insets } = parsed;
    if (insets.length === 0) continue;

    const anchors = insets.map((ins) => insetAnchorPoint(ins));
    const centers = insets.map((ins) => [0.5 * (ins.minX + ins.maxX), 0.5 * (ins.minZ + ins.maxZ)]);

    for (let i = 0; i < insets.length; i++) {
      totalInsetsChecked += 1;
      const ins = insets[i];
      const pin = [ins.pinX, ins.pinZ];
      const anc = anchors[i];
      const arrowLen = Math.hypot(pin[0] - anc[0], pin[1] - anc[1]);
      assert.ok(arrowLen >= 0.45, `${exp.boardId} inset#${i}: 矢印描画距離不足 len=${arrowLen}`);

      // コンパスローズ（半径 1.15）と非重複
      const cdx = Math.max(ins.minX - h.compassX, h.compassX - ins.maxX, 0);
      const cdz = Math.max(ins.minZ - h.compassZ, h.compassZ - ins.maxZ, 0);
      const dCompass = Math.hypot(cdx, cdz);
      assert.ok(dCompass >= 1.15, `${exp.boardId} inset#${i}: コンパスローズと近接/重複 d=${dCompass}`);

      // 他の全インセット枠との線分交差 0 件・膨張矩形 (pad=0.12) 貫通 0 件
      for (let j = i + 1; j < insets.length; j++) {
        const pinJ = [insets[j].pinX, insets[j].pinZ];
        assert.equal(
          segsIntersectInclusive(anc, pin, anchors[j], pinJ),
          false,
          `${exp.boardId}: アンカー線分交差 inset#${i} <-> inset#${j}`,
        );
        assert.equal(
          segsIntersectInclusive(centers[i], pin, centers[j], pinJ),
          false,
          `${exp.boardId}: 中心線分交差 inset#${i} <-> inset#${j}`,
        );
      }
      for (let j = 0; j < insets.length; j++) {
        if (i === j) continue;
        assert.equal(
          segIntersectsExpandedRect(anc, pin, insets[j], 0.12),
          false,
          `${exp.boardId}: inset#${i} のリーダーラインが他枠 inset#${j} (pad=0.12) を貫通`,
        );
      }
    }
  }
  assert.equal(totalInsetsChecked, 15, '全ボード合計 15 インセット枠を検証すること');
});

test('6. 全 19 個の浅瀬リーフ台座ピース（piece_kind == 1）の 2 段立体契約・頂点非共有・内包・モルディブ特別品質検証', () => {
  let reefCount = 0;
  let checkedMdv = false;

  for (const exp of EXPECTED_BOARDS) {
    const { parsed } = decodedBoards[exp.boardId];
    const { pieces, vertX, vertZ, vertH, triIndices, ringStart, ringLen, ringVerts } = parsed;
    const boardCards = worldCards.countries.filter((c) => c.boardId === exp.boardId);

    for (let pi = 0; pi < pieces.length; pi++) {
      const p = pieces[pi];
      if (p.pieceKind !== 1) continue;
      reefCount += 1;
      const card = boardCards[pi];
      const tag = `${exp.boardId}/${card.iso}`;

      // 2 段構成: Ring 0（下段ラグーン台座）+ Rings 1..（上段木目実島・最低 1 個）
      assert.ok(p.ringCount >= 2, `${tag}: ring_count >= 2 必須 (actual=${p.ringCount})`);

      const getRingVids = (localIdx) => {
        const ri = p.ringFirst + localIdx;
        const rs = ringStart[ri];
        const rl = ringLen[ri];
        const vids = [];
        for (let k = 0; k < rl; k++) vids.push(ringVerts[rs + k]);
        return vids;
      };

      const pedVids = getRingVids(0);
      const pedSet = new Set(pedVids);
      const pedPts = pedVids.map((v) => [vertX[v], vertZ[v]]);

      // グループ A（Ring 0）の全頂点が vert_relief_h < 0.25
      for (const v of pedVids) {
        assert.ok(vertH[v] < 0.25, `${tag}: Ring 0 頂点 ${v} の vert_relief_h=${vertH[v]} が 0.25 以上`);
      }

      // グループ B（Rings 1..）の全頂点が vert_relief_h >= 0.5、非共有、かつ Ring 0 内部に安全収容
      const upperSet = new Set();
      for (let r = 1; r < p.ringCount; r++) {
        const uVids = getRingVids(r);
        for (const v of uVids) {
          assert.ok(vertH[v] >= 0.5, `${tag}: Ring ${r} 頂点 ${v} の vert_relief_h=${vertH[v]} が 0.5 未満`);
          assert.equal(pedSet.has(v), false, `${tag}: グループ A とグループ B が頂点 ${v} を共有しています`);
          upperSet.add(v);
          const px = vertX[v];
          const pz = vertZ[v];
          assert.ok(pointInRing2d(px, pz, pedPts), `${tag}: Ring ${r} 頂点 ${v} が Ring 0 ポリゴン外`);
          const margin = minDistToRingEdges(px, pz, pedPts);
          assert.ok(margin >= 0.038 - 1e-4, `${tag}: Ring ${r} 頂点 ${v} の台座外縁マージン不足 (${margin.toFixed(4)})`);
        }
      }
      assert.ok(upperSet.size >= 3, `${tag}: 上段島頂点数が不足`);

      // 全三角形が表向き・面積 > 0 かつグループ A/B を跨がないこと
      for (let t = 0; t < p.triCount; t++) {
        const base = p.triStart + t * 3;
        const i0 = triIndices[base];
        const i1 = triIndices[base + 1];
        const i2 = triIndices[base + 2];
        const det =
          (vertX[i1] - vertX[i0]) * (vertZ[i2] - vertZ[i0]) -
          (vertZ[i1] - vertZ[i0]) * (vertX[i2] - vertX[i0]);
        assert.ok(det < -1e-10, `${tag}: 裏返り/退化三角形 det=${det}`);
        const allPed = pedSet.has(i0) && pedSet.has(i1) && pedSet.has(i2);
        const allUp = upperSet.has(i0) && upperSet.has(i1) && upperSet.has(i2);
        assert.ok(allPed || allUp, `${tag}: 三角形 #${t} がグループ A と B の頂点を混在参照`);
      }

      // モルディブ（MDV）特別品質基準
      if (card.iso === 'MDV') {
        checkedMdv = true;
        const width = p.maxX - p.minX;
        const height = p.maxZ - p.minZ;
        const aspect = height / width;
        assert.ok(aspect >= 1.8, `MDV アスペクト比不足: ${aspect.toFixed(3)} (< 1.8)`);
        assert.ok(p.ringCount >= 4, `MDV 上段環礁リング数不足: ring_count=${p.ringCount} (< 4)`);
        assert.ok(width >= 0.27 && width <= 0.36, `MDV 東西幅が目安範囲外: ${width.toFixed(3)}`);
        assert.ok(height >= 0.74 && height <= 0.94, `MDV 南北長が目安範囲外: ${height.toFixed(3)}`);
        assert.ok(p.area >= 0.20, `MDV 面積不足: ${p.area.toFixed(3)} (< 0.20)`);
      }
    }
  }

  assert.equal(reefCount, 19, '全ボード合計 19 個の piece_kind == 1 ピースを検証すること');
  assert.equal(checkedMdv, true, 'モルディブ (MDV) が検証されていること');
});
