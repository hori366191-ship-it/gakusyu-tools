'use strict';

/**
 * scripts/tests/app21-data.test.cjs
 *
 * app21（木製立体 日本地図パズル＆都道府県カルテ）の
 * 3D ジオメトリデータ・Blood 生成コード・都道府県カルテ JSON の整合性と
 * 生成パイプラインの決定論性・冪等性を検証するオフライン回帰テスト。
 */

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');

const REPO_ROOT = path.resolve(__dirname, '..', '..');
const SCRIPT_PATH = path.join(REPO_ROOT, 'site-src', 'app21', 'tools', 'build_japan_3d_data.py');
const DATA_DIR = path.join(REPO_ROOT, 'site-src', 'app21', 'data');
const TOPO_PATH = path.join(DATA_DIR, 'japan_3d_topology.json');
const BLOOD_PATH = path.join(DATA_DIR, 'map_data_gen.blood');
const CARDS_PATH = path.join(DATA_DIR, 'pref_cards.json');

// 正解県庁所在地マスタ（JIS X 0401 コード 1..47）
const EXPECTED_CAPITALS = {
  1: ['北海道', '札幌市', true],
  2: ['青森県', '青森市', false],
  3: ['岩手県', '盛岡市', true],
  4: ['宮城県', '仙台市', true],
  5: ['秋田県', '秋田市', false],
  6: ['山形県', '山形市', false],
  7: ['福島県', '福島市', false],
  8: ['茨城県', '水戸市', true],
  9: ['栃木県', '宇都宮市', true],
  10: ['群馬県', '前橋市', true],
  11: ['埼玉県', 'さいたま市', true],
  12: ['千葉県', '千葉市', false],
  13: ['東京都', '新宿区', true],
  14: ['神奈川県', '横浜市', true],
  15: ['新潟県', '新潟市', false],
  16: ['富山県', '富山市', false],
  17: ['石川県', '金沢市', true],
  18: ['福井県', '福井市', false],
  19: ['山梨県', '甲府市', true],
  20: ['長野県', '長野市', false],
  21: ['岐阜県', '岐阜市', false],
  22: ['静岡県', '静岡市', false],
  23: ['愛知県', '名古屋市', true],
  24: ['三重県', '津市', true],
  25: ['滋賀県', '大津市', true],
  26: ['京都府', '京都市', false],
  27: ['大阪府', '大阪市', false],
  28: ['兵庫県', '神戸市', true],
  29: ['奈良県', '奈良市', false],
  30: ['和歌山県', '和歌山市', false],
  31: ['鳥取県', '鳥取市', false],
  32: ['島根県', '松江市', true],
  33: ['岡山県', '岡山市', false],
  34: ['広島県', '広島市', false],
  35: ['山口県', '山口市', false],
  36: ['徳島県', '徳島市', false],
  37: ['香川県', '高松市', true],
  38: ['愛媛県', '松山市', true],
  39: ['高知県', '高知市', false],
  40: ['福岡県', '福岡市', false],
  41: ['佐賀県', '佐賀市', false],
  42: ['長崎県', '長崎市', false],
  43: ['熊本県', '熊本市', false],
  44: ['大分県', '大分市', false],
  45: ['宮崎県', '宮崎市', false],
  46: ['鹿児島県', '鹿児島市', false],
  47: ['沖縄県', '那覇市', true],
};

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function sha256File(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

function pointInRing(px, pz, ringPts) {
  let inside = false;
  for (let i = 0, j = ringPts.length - 1; i < ringPts.length; j = i++) {
    const [xi, zi] = ringPts[i];
    const [xj, zj] = ringPts[j];
    const intersect = (zi > pz) !== (zj > pz) && px < ((xj - xi) * (pz - zi)) / (zj - zi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function ringSignedArea(ringPts) {
  let a = 0;
  for (let i = 0; i < ringPts.length; i++) {
    const [x0, z0] = ringPts[i];
    const [x1, z1] = ringPts[(i + 1) % ringPts.length];
    a += x0 * z1 - x1 * z0;
  }
  return 0.5 * a;
}

test('47 都道府県（JIS 1..47）の完全収録と地方別・6 コース別件数一致', () => {
  const topo = readJson(TOPO_PATH);
  const cards = readJson(CARDS_PATH);

  assert.equal(topo.num_prefs, 47);
  assert.equal(topo.prefectures.length, 47);
  assert.equal(cards.prefectures.length, 47);

  const regionCounts = Array(8).fill(0);
  const courseCounts = Array(6).fill(0);

  for (let i = 0; i < 47; i++) {
    const expectedCode = i + 1;
    const tp = topo.prefectures[i];
    const cp = cards.prefectures[i];
    assert.equal(tp.code, expectedCode);
    assert.equal(cp.code, expectedCode);
    assert.equal(tp.name, cp.name);
    assert.equal(tp.region_id, cp.regionId);
    assert.equal(tp.course_id, cp.courseId);
    assert.equal(tp.wood_id, cp.woodId);
    assert.deepEqual(tp.neighbors, cp.neighbors);

    regionCounts[cp.regionId] += 1;
    courseCounts[cp.courseId] += 1;
  }

  // 8 地方件数: 北海道1, 東北6, 関東7, 中部9, 近畿7, 中国5, 四国4, 九州沖縄8
  assert.deepEqual(regionCounts, [1, 6, 7, 9, 7, 5, 4, 8]);
  // 6 コース件数: 7+7+9+7+9+8 = 47
  assert.deepEqual(courseCounts, [7, 7, 9, 7, 9, 8]);
  assert.equal(courseCounts.reduce((a, b) => a + b, 0), 47);
});

test('県庁所在地 47 件の正確性・capitalDiffers フラグ・reverseHint ネタバレ防止', () => {
  const cards = readJson(CARDS_PATH);
  let differsCount = 0;

  for (const pref of cards.prefectures) {
    const exp = EXPECTED_CAPITALS[pref.code];
    assert.ok(exp, `未定義の JIS コード: ${pref.code}`);
    const [expName, expCap, expDiffers] = exp;

    assert.equal(pref.name, expName, `code=${pref.code} の都道府県名`);
    assert.equal(pref.capital, expCap, `code=${pref.code} の県庁所在地`);
    assert.equal(pref.capitalDiffers, expDiffers, `code=${pref.code} の capitalDiffers`);
    if (pref.capitalDiffers) differsCount += 1;

    assert.ok(typeof pref.kana === 'string' && pref.kana.length >= 3);
    assert.ok(typeof pref.capitalKana === 'string' && pref.capitalKana.length >= 2);
    assert.ok(Array.isArray(pref.terrainTags) && pref.terrainTags.length >= 2 && pref.terrainTags.length <= 4);
    assert.ok(Array.isArray(pref.featureTags) && pref.featureTags.length >= 2 && pref.featureTags.length <= 3);

    // reverseHint に県名漢字（shortName）が直接ネタバレ混入していないこと
    assert.ok(typeof pref.reverseHint === 'string' && pref.reverseHint.length >= 14 && pref.reverseHint.length <= 32,
      `code=${pref.code} の reverseHint 長さ異常: "${pref.reverseHint}" (${pref.reverseHint.length})`);
    assert.equal(
      pref.reverseHint.includes(pref.shortName),
      false,
      `code=${pref.code} (${pref.name}) の reverseHint に県名 "${pref.shortName}" がネタバレ混入: "${pref.reverseHint}"`
    );
  }

  // 都道府県名と異なる県庁所在地は 18 道県＋東京都新宿区 = 19 件
  assert.equal(differsCount, 19);
});

test('全頂点・BBox・代表点の有限性、全三角形の非退化 +Y 法線統一、リング向き・標高整合', () => {
  const topo = readJson(TOPO_PATH);
  const { verts_x: vx, verts_z: vz, verts_relief_h: vh, tri_indices: tris, ring_start: rs, ring_len: rl, ring_verts: rv } = topo;

  const nv = vx.length;
  assert.equal(vz.length, nv);
  assert.equal(vh.length, nv);
  // 47 県合計で目安 2,200〜4,500 頂点
  assert.ok(nv >= 2200 && nv <= 4500, `頂点数が目安範囲外: ${nv}`);
  assert.equal(tris.length % 3, 0);

  let minH = Infinity;
  let maxH = -Infinity;
  for (let i = 0; i < nv; i++) {
    assert.ok(Number.isFinite(vx[i]), `verts_x[${i}] が非有限`);
    assert.ok(Number.isFinite(vz[i]), `verts_z[${i}] が非有限`);
    assert.ok(Number.isFinite(vh[i]), `verts_relief_h[${i}] が非有限`);
    assert.ok(vh[i] >= 0.0 && vh[i] <= 1.0, `relief_h 範囲外: ${vh[i]}`);
    if (vh[i] < minH) minH = vh[i];
    if (vh[i] > maxH) maxH = vh[i];
  }
  assert.ok(minH <= 0.05 && maxH >= 0.90, `地形レリーフのコントラスト不足: [${minH}, ${maxH}]`);

  // 全三角形の非退化＆ +Y 法線向き統一: (x1-x0)*(z2-z0) - (z1-z0)*(x2-x0) < 0
  for (let t = 0; t < tris.length; t += 3) {
    const i0 = tris[t];
    const i1 = tris[t + 1];
    const i2 = tris[t + 2];
    assert.ok(i0 >= 0 && i0 < nv && i1 >= 0 && i1 < nv && i2 >= 0 && i2 < nv);
    const det = (vx[i1] - vx[i0]) * (vz[i2] - vz[i0]) - (vz[i1] - vz[i0]) * (vx[i2] - vx[i0]);
    assert.ok(Number.isFinite(det) && det < -1e-9, `三角形 #${t / 3} の法線・面積異常: det=${det}`);
  }

  // 全リングのワインディング統一（符号付き面積 < 0）＆退化辺なし
  assert.equal(rs.length, rl.length);
  for (let r = 0; r < rs.length; r++) {
    const st = rs[r];
    const ln = rl[r];
    assert.ok(ln >= 3, `リング #${r} の頂点数不足: ${ln}`);
    const pts = [];
    for (let k = 0; k < ln; k++) {
      const vi = rv[st + k];
      assert.ok(vi >= 0 && vi < nv);
      pts.push([vx[vi], vz[vi]]);
    }
    const sa = ringSignedArea(pts);
    assert.ok(sa < -1e-6, `リング #${r} の符号付き面積が負でない: ${sa}`);
    for (let k = 0; k < ln; k++) {
      const [x0, z0] = pts[k];
      const [x1, z1] = pts[(k + 1) % ln];
      const len = Math.hypot(x1 - x0, z1 - z0);
      assert.ok(len >= 1e-5, `リング #${r} 辺 ${k} が退化辺: len=${len}`);
    }
  }

  // 都道府県単位のメタデータ有限性＆三角形面積とリング面積の一致
  for (const p of topo.prefectures) {
    for (const key of ['center_x', 'center_z', 'min_x', 'min_z', 'max_x', 'max_z', 'tray_scale', 'area']) {
      assert.ok(Number.isFinite(p[key]), `code=${p.code} の ${key} が非有限`);
    }
    assert.ok(p.min_x < p.max_x && p.min_z < p.max_z);
    assert.ok(p.tray_scale > 0 && p.area > 0);
    assert.ok(p.tri_count >= 1 && p.ring_count >= 1);

    let triArea = 0;
    for (let k = 0; k < p.tri_count; k++) {
      const base = p.tri_start + k * 3;
      const i0 = tris[base];
      const i1 = tris[base + 1];
      const i2 = tris[base + 2];
      const det = (vx[i1] - vx[i0]) * (vz[i2] - vz[i0]) - (vz[i1] - vz[i0]) * (vx[i2] - vx[i0]);
      triArea += Math.abs(det) * 0.5;
    }
    assert.ok(Math.abs(triArea - p.area) <= Math.max(1e-3, p.area * 0.01),
      `code=${p.code} の三角形面積和(${triArea})と記録面積(${p.area})が不一致`);
  }
});

test('代表点 (center_x, center_z) が全 47 都道府県で当該ポリゴン内部に存在する', () => {
  const topo = readJson(TOPO_PATH);
  const { verts_x: vx, verts_z: vz, ring_start: rs, ring_len: rl, ring_verts: rv } = topo;

  for (const p of topo.prefectures) {
    const mainRingIdx = p.ring_first;
    const st = rs[mainRingIdx];
    const ln = rl[mainRingIdx];
    const pts = [];
    for (let k = 0; k < ln; k++) {
      const vi = rv[st + k];
      pts.push([vx[vi], vz[vi]]);
    }
    assert.equal(
      pointInRing(p.center_x, p.center_z, pts),
      true,
      `code=${p.code} (${p.name}) の代表点 (${p.center_x}, ${p.center_z}) が最大リング外`
    );
  }
});

test('隣接県ビットマスク整合性と 5 樹種グラフ彩色の非衝突・バランス', () => {
  const topo = readJson(TOPO_PATH);
  const prefs = topo.prefectures;
  const byCode = new Map(prefs.map((p) => [p.code, p]));
  const woodCounts = [0, 0, 0, 0, 0];

  for (const p of prefs) {
    assert.ok(Number.isInteger(p.wood_id) && p.wood_id >= 0 && p.wood_id < 5);
    woodCounts[p.wood_id] += 1;

    // ビットマスクから復元した隣接リストと neighbors が完全一致すること
    const decoded = [];
    for (let bit = 0; bit < 32; bit++) {
      if (((p.adj_lo >>> bit) & 1) === 1) decoded.push(bit + 1);
    }
    for (let bit = 0; bit < 15; bit++) {
      if (((p.adj_hi >>> bit) & 1) === 1) decoded.push(32 + bit + 1);
    }
    assert.deepEqual(decoded, p.neighbors, `code=${p.code} の隣接ビットマスク不一致`);

    for (const nbCode of p.neighbors) {
      assert.notEqual(nbCode, p.code, `code=${p.code} に自己ループ`);
      const nb = byCode.get(nbCode);
      assert.ok(nb, `存在しない隣接コード: ${nbCode}`);
      assert.ok(nb.neighbors.includes(p.code), `隣接関係が非対称: ${p.code} <-> ${nbCode}`);
      assert.notEqual(
        p.wood_id,
        nb.wood_id,
        `隣接県同士で wood_id が衝突: ${p.code}(${p.name}) vs ${nb.code}(${nb.name}) = ${p.wood_id}`
      );
    }
  }

  // 5 樹種すべてがバランスよく使われていること（各 8〜11 県）
  for (let w = 0; w < 5; w++) {
    assert.ok(woodCounts[w] >= 8 && woodCounts[w] <= 11, `樹種 ${w} の使用数が偏っています: ${woodCounts}`);
  }
});

test('本土収まり範囲と沖縄インセット枠の南西海域配置・本土非重複（マージン >= 0.45）', () => {
  const topo = readJson(TOPO_PATH);
  const [okMinX, okMinZ, okMaxX, okMaxZ] = topo.okinawa_inset_box;

  // 南西海域側（西 = -X, 南 = +Z）に配置されていること
  assert.ok(okMinX < okMaxX && okMinZ < okMaxZ);
  assert.ok(okMaxX < 0, `沖縄インセット枠が西側(-X)にない: max_x=${okMaxX}`);
  assert.ok(okMinZ > 0, `沖縄インセット枠が南側(+Z)にない: min_z=${okMinZ}`);

  // 沖縄県（JIS 47）の全頂点がインセット枠内に収まっていること
  const okPref = topo.prefectures[46];
  assert.equal(okPref.code, 47);
  assert.ok(okPref.min_x >= okMinX && okPref.max_x <= okMaxX, '沖縄 X 座標がインセット枠外');
  assert.ok(okPref.min_z >= okMinZ && okPref.max_z <= okMaxZ, '沖縄 Z 座標がインセット枠外');

  // 本土（JIS 1..46）は [-8.2, +8.2] 内に収まり、どの県 BBox とも沖縄インセット枠が重ならないこと
  for (const p of topo.prefectures) {
    if (p.code === 47) continue;
    assert.ok(p.min_x >= -8.2 && p.max_x <= 8.2, `本土 code=${p.code} の X が [-8.2, 8.2] 外`);
    assert.ok(p.min_z >= -8.2 && p.max_z <= 8.2, `本土 code=${p.code} の Z が [-8.2, 8.2] 外`);

    const dx = Math.max(okMinX - p.max_x, p.min_x - okMaxX, 0);
    const dz = Math.max(okMinZ - p.max_z, p.min_z - okMaxZ, 0);
    const gap = Math.hypot(dx, dz);
    assert.ok(
      gap >= 0.45,
      `沖縄インセット枠が本土 code=${p.code}(${p.name}) と近接/重複: gap=${gap.toFixed(4)}`
    );
  }
});

test('map_data_gen.blood が Blood 0.0.30 準拠構文で全テーブルを出力している', () => {
  const topo = readJson(TOPO_PATH);
  const src = fs.readFileSync(BLOOD_PATH, 'utf8');

  assert.ok(src.startsWith('namespace app21.map_data_gen\n'));
  // Blood ではブロックコメント禁止
  assert.equal(src.includes('/*'), false, '/* コメントが混入しています');
  assert.equal(src.includes('*/'), false, '*/ コメントが混入しています');
  assert.equal(src.includes('let mut '), false, '禁止構文 let mut が混入しています');

  // 定数が JSON と完全一致していること
  assert.ok(src.includes('pub const NUM_PREFS: u32 = 47'));
  assert.ok(src.includes(`pub const MAP_VERT_COUNT: u32 = ${topo.verts_x.length}`));
  assert.ok(src.includes(`pub const MAP_TRI_INDEX_COUNT: u32 = ${topo.tri_indices.length}`));
  assert.ok(src.includes(`pub const MAP_RING_COUNT: u32 = ${topo.ring_start.length}`));
  assert.ok(src.includes(`pub const MAP_RING_VERT_COUNT: u32 = ${topo.ring_verts.length}`));

  // 必須の関数・47県メタデータテーブルの存在検証
  const requiredSymbols = [
    'pub fn num_prefs() -> u32',
    'pub fn board_bounds() -> [f32; 4]',
    'pub fn okinawa_inset_min_x() -> f32',
    'pub fn okinawa_inset_min_z() -> f32',
    'pub fn okinawa_inset_max_x() -> f32',
    'pub fn okinawa_inset_max_z() -> f32',
    'pub fn map_vert_count() -> u32',
    'pub fn map_tri_index_count() -> u32',
    'pub fn map_ring_count() -> u32',
    'pub fn map_ring_vert_count() -> u32',
    'pub const PREF_REGION_ID: [u32; 47]',
    'pub const PREF_COURSE_ID: [u32; 47]',
    'pub const PREF_WOOD_ID: [u32; 47]',
    'pub const PREF_CENTER_X: [f32; 47]',
    'pub const PREF_CENTER_Z: [f32; 47]',
    'pub const PREF_MIN_X: [f32; 47]',
    'pub const PREF_MIN_Z: [f32; 47]',
    'pub const PREF_MAX_X: [f32; 47]',
    'pub const PREF_MAX_Z: [f32; 47]',
    'pub const PREF_TRAY_SCALE: [f32; 47]',
    'pub const PREF_AREA: [f32; 47]',
    'pub const PREF_TRI_START: [u32; 47]',
    'pub const PREF_TRI_COUNT: [u32; 47]',
    'pub const PREF_RING_FIRST: [u32; 47]',
    'pub const PREF_RING_COUNT: [u32; 47]',
    'pub const PREF_ADJ_LO: [u32; 47]',
    'pub const PREF_ADJ_HI: [u32; 47]',
    `pub const VERT_X: [f32; ${topo.verts_x.length}]`,
    `pub const VERT_Z: [f32; ${topo.verts_z.length}]`,
    `pub const VERT_RELIEF_H: [f32; ${topo.verts_relief_h.length}]`,
    `pub const TRI_INDICES: [u32; ${topo.tri_indices.length}]`,
    `pub const RING_START: [u32; ${topo.ring_start.length}]`,
    `pub const RING_LEN: [u32; ${topo.ring_len.length}]`,
    `pub const RING_VERTS: [u32; ${topo.ring_verts.length}]`,
  ];
  for (const sym of requiredSymbols) {
    assert.ok(src.includes(sym), `map_data_gen.blood に必須定義が不足: ${sym}`);
  }

  // 行末セミコロンが無いこと（配列型 [f32; 47] 内の ; だけ許容）
  for (const [idx, line] of src.split('\n').entries()) {
    assert.equal(line.trimEnd().endsWith(';'), false, `map_data_gen.blood:${idx + 1} に不要な行末セミコロン`);
  }
});

test('build_japan_3d_data.py を 2 回実行して出力ハッシュが完全一致する（決定論・冪等）', () => {
  const before = {
    topo: sha256File(TOPO_PATH),
    blood: sha256File(BLOOD_PATH),
    cards: sha256File(CARDS_PATH),
  };

  execFileSync('python', [SCRIPT_PATH], { cwd: REPO_ROOT, stdio: 'pipe' });
  const after1 = {
    topo: sha256File(TOPO_PATH),
    blood: sha256File(BLOOD_PATH),
    cards: sha256File(CARDS_PATH),
  };

  execFileSync('python', [SCRIPT_PATH], { cwd: REPO_ROOT, stdio: 'pipe' });
  const after2 = {
    topo: sha256File(TOPO_PATH),
    blood: sha256File(BLOOD_PATH),
    cards: sha256File(CARDS_PATH),
  };

  assert.deepEqual(after1, before, '1回目再生成で既存出力とハッシュが変化');
  assert.deepEqual(after2, after1, '2回目再生成で1回目とハッシュが不一致（非決定論）');
});
