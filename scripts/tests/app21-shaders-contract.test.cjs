'use strict';

// app21（木製立体 日本地図パズル＆都道府県カルテ）Tier 1.5：
// GLSL ES 3.00 シェーダー数値安全・Android 精度宣言・負数 pow 禁止・2 盤面スタイル・GPU 事前ベイク・FFI シンボル整合のオフライン静的検証。

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..', '..');
const MATH_GEO_PATH = path.join(ROOT, 'site-src', 'app21', 'core', 'src', 'math_geo.blood');
const SCENE_MESHES_PATH = path.join(ROOT, 'site-src', 'app21', 'core', 'src', 'scene_meshes.blood');
const SHADERS_PATH = path.join(ROOT, 'site-src', 'app21', 'core', 'src', 'shaders.blood');
const RENDERER_PATH = path.join(ROOT, 'site-src', 'app21', 'core', 'src', 'renderer.blood');
const WASM_ENTRY_PATH = path.join(ROOT, 'site-src', 'app21', 'wasm', 'src', 'wasm_entry.blood');
const BUILD_SCRIPT_PATH = path.join(ROOT, 'site-src', 'app21', 'tools', 'build_single.sh');

const MATH_GEO_SRC = fs.readFileSync(MATH_GEO_PATH, 'utf8');
const SCENE_MESHES_SRC = fs.readFileSync(SCENE_MESHES_PATH, 'utf8');
const SHADERS_SRC = fs.readFileSync(SHADERS_PATH, 'utf8');
const RENDERER_SRC = fs.readFileSync(RENDERER_PATH, 'utf8');
const WASM_ENTRY_SRC = fs.readFileSync(WASM_ENTRY_PATH, 'utf8');

function parseShaderConsts(src) {
  const map = {};
  const re = /pub\s+const\s+([A-Z0-9_]+)\s*:\s*&?str\s*=\s*r#"([\s\S]*?)"#/g;
  let m;
  while ((m = re.exec(src))) map[m[1]] = m[2];
  return map;
}

const SHADERS = parseShaderConsts(SHADERS_SRC);
const NAMES = Object.keys(SHADERS);

function stripComments(glsl) {
  return glsl.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
}

function findCalls(glsl, fnName) {
  const out = [];
  const re = new RegExp('(?<![A-Za-z0-9_])' + fnName + '\\s*\\(', 'g');
  let m;
  while ((m = re.exec(glsl))) {
    const start = re.lastIndex;
    let depth = 1;
    let i = start;
    while (i < glsl.length && depth > 0) {
      const c = glsl[i];
      if (c === '(') depth++;
      else if (c === ')') depth--;
      if (depth === 0) break;
      i++;
    }
    if (depth !== 0) continue;
    const body = glsl.slice(start, i);
    const args = [];
    let d = 0;
    let last = 0;
    for (let k = 0; k < body.length; k++) {
      const c = body[k];
      if (c === '(') d++;
      else if (c === ')') d--;
      else if (c === ',' && d === 0) {
        args.push(body.slice(last, k).trim());
        last = k + 1;
      }
    }
    args.push(body.slice(last).trim());
    out.push({ args, index: m.index });
    re.lastIndex = i + 1;
  }
  return out;
}

function isNumericLiteral(s) {
  return /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(s);
}

function vecLiteralComponents(expr) {
  const m = /^vec([234])\s*\(([\s\S]*)\)$/.exec(expr.trim());
  if (!m) return null;
  const parts = m[2].split(',').map((s) => s.trim()).filter((s) => s.length > 0);
  if (parts.length !== Number(m[1])) return null;
  const vals = [];
  for (const p of parts) {
    if (!isNumericLiteral(p)) return null;
    vals.push(Number(p));
  }
  return vals;
}

function vecLiteralIsNonNegative(expr) {
  const vals = vecLiteralComponents(expr);
  return !!vals && vals.every((v) => v >= 0) && vals.some((v) => v > 0);
}

function vecLiteralIsNonZeroConstant(expr) {
  const vals = vecLiteralComponents(expr);
  return !!vals && vals.some((v) => v !== 0);
}

function isGuardedNonNegativeArg(rawArg, allowSmoothstep) {
  const a = rawArg.trim();
  if (/^(?:max|abs|clamp|sq)\s*\(/.test(a)) return true;
  if (isNumericLiteral(a)) return Number(a) >= 0;
  if (/^vec[234]\s*\(/.test(a)) return vecLiteralIsNonNegative(a);
  if (allowSmoothstep && /^smoothstep\s*\(/.test(a)) return true;
  return false;
}

test('shaders.blood: 全 GLSL ES 3.00 シェーダーが抽出でき必須プログラムが揃っている', () => {
  const required = [
    'VS_POST',
    'FS_ENV_LUT',
    'FS_WOOD_TEX',
    'FS_RELIEF_TEX',
    'VS_SHADOW',
    'FS_SHADOW',
    'VS_BOARD',
    'FS_BOARD',
    'VS_PIECE',
    'FS_PIECE',
    'FS_BLOOM_DOWN',
    'FS_COMPOSITE',
  ];
  assert.ok(NAMES.length >= required.length, 'shader const count ' + NAMES.length);
  for (const req of required) {
    assert.ok(Object.prototype.hasOwnProperty.call(SHADERS, req), 'missing shader ' + req);
  }
  for (const name of NAMES) {
    const src = SHADERS[name];
    assert.ok(src.trimStart().startsWith('#version 300 es'), name + ' must start with #version 300 es');
  }
});

test('shaders: 負になり得る pow(...) が存在しない（max/abs/clamp/非負定数のみ）', () => {
  const violations = [];
  for (const name of NAMES) {
    const glsl = stripComments(SHADERS[name]);
    for (const call of findCalls(glsl, 'pow')) {
      const arg0 = call.args[0] || '';
      if (!isGuardedNonNegativeArg(arg0, false)) {
        violations.push(name + ': pow(' + arg0 + ', ...)');
      }
      if (!/^(?:max|abs|clamp|sq)\s*\(/.test(arg0.trim())) {
        let d = 0;
        let hasMinus = false;
        for (let i = 0; i < arg0.length; i++) {
          const c = arg0[i];
          if (c === '(') d++;
          else if (c === ')') d--;
          else if (c === '-' && d === 0 && i > 0 && arg0[i - 1] !== 'e' && arg0[i - 1] !== 'E') {
            hasMinus = true;
          }
        }
        if (hasMinus) violations.push(name + ': unguarded subtraction in pow(' + arg0 + ', ...)');
      }
    }
  }
  assert.deepStrictEqual(violations, [], 'unguarded pow calls:\n' + violations.join('\n'));
});

test('shaders: 変数の normalize(...) は禁止され safeNorm(...) でガードされている', () => {
  const violations = [];
  for (const name of NAMES) {
    const glsl = stripComments(SHADERS[name]);
    for (const call of findCalls(glsl, 'normalize')) {
      const arg0 = call.args[0] || '';
      if (!vecLiteralIsNonZeroConstant(arg0)) {
        violations.push(name + ': normalize(' + arg0 + ')');
      }
    }
  }
  assert.deepStrictEqual(violations, [], 'unguarded normalize calls:\n' + violations.join('\n'));
  for (const name of ['VS_BOARD', 'FS_BOARD', 'VS_PIECE', 'FS_PIECE']) {
    assert.ok(SHADERS[name].includes('vec3 safeNorm(vec3 v)'), name + ' must define safeNorm');
  }
});

test('shaders: 負になり得る sqrt(...) が存在しない', () => {
  const violations = [];
  for (const name of NAMES) {
    const glsl = stripComments(SHADERS[name]);
    for (const call of findCalls(glsl, 'sqrt')) {
      const arg0 = (call.args[0] || '').trim();
      if (!isGuardedNonNegativeArg(arg0, true)) {
        violations.push(name + ': sqrt(' + arg0 + ')');
      }
    }
  }
  assert.deepStrictEqual(violations, [], 'unguarded sqrt calls:\n' + violations.join('\n'));
});

test('shaders: Android 精度宣言・uvec3 禁止・floatBitsToUint NaN 防衛・幾何スペキュラ AA・2 スタイル・Neutral トーンマップを実装', () => {
  // 全フラグメントシェーダー定数 (FS_*) が Android 実機向けの 3 精度宣言を備えていること
  const fsNames = NAMES.filter((n) => n.startsWith('FS_'));
  assert.ok(fsNames.length >= 8, 'fragment shader count ' + fsNames.length);
  for (const name of fsNames) {
    const src = SHADERS[name];
    assert.match(src, /precision\s+highp\s+float\s*;/, name + ' must declare precision highp float;');
    assert.match(src, /precision\s+highp\s+int\s*;/, name + ' must declare precision highp int;');
    assert.match(src, /precision\s+highp\s+sampler2D\s*;/, name + ' must declare precision highp sampler2D;');
  }

  // Android Adreno/Mali で 16bit mediump int 切り詰めを引き起こす uvec3 ローカル変数宣言が存在しないこと
  for (const name of NAMES) {
    const glsl = stripComments(SHADERS[name]);
    assert.strictEqual(
      /\buvec3\s+[A-Za-z_][A-Za-z0-9_]*/.test(glsl),
      false,
      name + ' must not declare uvec3 local variables'
    );
  }

  // floatBitsToUint 直結 NaN/Inf 判定による isBadFloat / sanitizeColor と sq()
  for (const name of ['FS_BOARD', 'FS_PIECE', 'FS_COMPOSITE']) {
    const glsl = stripComments(SHADERS[name]);
    assert.ok(glsl.includes('floatBitsToUint'), name + ' must guard NaN/Inf via floatBitsToUint');
    assert.match(
      glsl,
      /bool\s+isBadFloat\s*\(\s*float\s+([A-Za-z_][A-Za-z0-9_]*)\s*\)\s*\{[\s\S]*?\(\s*floatBitsToUint\s*\(\s*\1\s*\)\s*&\s*0x7[fF]800000u\s*\)\s*==\s*0x7[fF]800000u/,
      name + ' must implement isBadFloat with (floatBitsToUint(x) & 0x7F800000u) == 0x7F800000u'
    );
    assert.match(
      glsl,
      /vec3\s+sanitizeColor\s*\(\s*vec3\s+[A-Za-z_][A-Za-z0-9_]*\s*\)\s*\{[\s\S]*?isBadFloat\s*\(/,
      name + ' must implement sanitizeColor using isBadFloat'
    );
    assert.ok(glsl.includes('float sq(float x)'), name + ' must define sq()');
  }

  for (const name of ['FS_BOARD', 'FS_PIECE']) {
    assert.ok(SHADERS[name].includes('dFdx(N)') && SHADERS[name].includes('dFdy(N)'), name + ' geometric specular AA');
    assert.ok(SHADERS[name].includes('sampleEnvLut('), name + ' uses prebaked env LUT');
    assert.ok(!/\bfbmP\s*\(/.test(SHADERS[name]), name + ' must not run per-pixel fbmP loop');
  }

  // 2 盤面スタイル構成（0: STYLE_MARQUETRY_CHART / 1: STYLE_RELIEF_TERRAIN）＆旧 3 スタイル廃止
  assert.match(RENDERER_SRC, /pub\s+const\s+STYLE_MARQUETRY_CHART\s*:\s*u32\s*=\s*0\b/, 'STYLE_MARQUETRY_CHART = 0');
  assert.match(RENDERER_SRC, /pub\s+const\s+STYLE_RELIEF_TERRAIN\s*:\s*u32\s*=\s*1\b/, 'STYLE_RELIEF_TERRAIN = 1');
  assert.strictEqual(SHADERS.FS_PIECE.includes('regionStainColor'), false, 'FS_PIECE must not contain removed regionStainColor');
  assert.ok(SHADERS.FS_BOARD.includes('evalChartBrassInlay'), 'FS_BOARD includes brass chart grid & compass rose');
  assert.ok(SHADERS.FS_BOARD.includes('fwidth('), 'FS_BOARD uses fwidth AA for chart grid');
  assert.ok(SHADERS.FS_PIECE.includes('woodSpeciesColor'), 'FS_PIECE style 0 5-wood marquetry');
  assert.ok(SHADERS.VS_PIECE.includes('uPrefMapInfo') && SHADERS.VS_PIECE.includes('uBoardRect') && SHADERS.VS_PIECE.includes('vMapUv'), 'VS_PIECE passes board-relative map UV for continuous relief');
  assert.ok(SHADERS.FS_PIECE.includes('uTexRelief') && SHADERS.FS_PIECE.includes('vMapUv'), 'FS_PIECE style 1 samples prebaked continuous relief map');
  assert.ok(SHADERS.FS_RELIEF_TEX.includes('uUseHeightmap') && SHADERS.FS_RELIEF_TEX.includes('uTexHeightmap') && SHADERS.FS_RELIEF_TEX.includes('uHeightmapTexel') && SHADERS.FS_RELIEF_TEX.includes('uBoardRect'), 'FS_RELIEF_TEX supports generic heightmap relief baking with dynamic uHeightmapTexel');
  assert.match(SHADERS.FS_RELIEF_TEX, /uniform\s+float\s+uHeightmapTexel\s*;/, 'FS_RELIEF_TEX declares uniform float uHeightmapTexel');
  assert.match(SHADERS.FS_RELIEF_TEX, /uHeightmapTexel\s*>\s*0\.0/, 'FS_RELIEF_TEX guards uHeightmapTexel with positive fallback');
  assert.ok(SHADERS.FS_BOARD.includes('uSdfRect') && SHADERS.FS_BOARD.includes('uCompassPos') && SHADERS.FS_BOARD.includes('uBoardCenter'), 'FS_BOARD parameterizes SDF bounds, compass rose, and board center');
  assert.ok(SHADERS.FS_BOARD.includes('matId > 9.5'), 'FS_BOARD handles MAT_GUIDE_LAND outer guide continents');
  assert.ok(SHADERS.FS_COMPOSITE.includes('pbrNeutralToneMapping'), 'FS_COMPOSITE Khronos PBR Neutral');
  assert.ok(SHADERS.FS_COMPOSITE.includes('hash12(gl_FragCoord.xy)'), 'FS_COMPOSITE 8bit dither');
});

test('renderer.blood: GPU 事前ベイク・draw_range・モバイル MSAA 深度 Blit 抑止ガード・静止シャドウ再利用の配線整合', () => {
  assert.ok(RENDERER_SRC.includes('bake_target(128, 256, 0)'), 'env LUT bake_target');
  assert.ok(RENDERER_SRC.includes('bake_target(512, 512, 2)'), 'wood master bake_target');
  assert.ok(RENDERER_SRC.includes('bake_target(1024, 1024, 1)'), 'relief map bake_target');
  assert.ok(RENDERER_SRC.includes('bake_mips(r.t_wood)'), 'wood mipmap generation');
  assert.ok(RENDERER_SRC.includes('bake_mips(r.t_relief)'), 'relief map mipmap generation');
  assert.ok(RENDERER_SRC.includes('tex_heightmap_res'), 'renderer tracks allocated heightmap resolution');
  assert.ok(RENDERER_SRC.includes('Gl.free(1, r.tex_heightmap)'), 'renderer frees heightmap texture before reallocating on resolution change');
  assert.ok(RENDERER_SRC.includes('"uHeightmapTexel"'), 'renderer uploads dynamic uHeightmapTexel uniform');
  assert.ok(RENDERER_SRC.includes('draw_range(r.m_pieces'), 'piece range draw');
  assert.match(
    RENDERER_SRC,
    /let\s+resolve_flags\s*:\s*u32\s*=\s*if\s+r\.quality_tier\s*>=\s*2\s*&&\s*!r\.mobile_mode\s*&&\s*post_on\s*\{\s*1\s*\}\s*else\s*\{\s*0\s*\}/,
    'T2 desktop depth resolve / mobile & T1 color-only guard'
  );
  assert.ok(RENDERER_SRC.includes('has_moving_pieces(ph)'), 'idle shadow reuse check');
});

test('wasm_entry.blood: 共通 FFI v1 および app21 固有・マルチボード拡張の全 31 エクスポートシンボルが厳密一致する', () => {
  const expectedExports = [
    'app_state_size',
    'app_init',
    'app_set_quality',
    'app_set_quality_tier',
    'app_apply_view_config',
    'app_resize',
    'app_reset_render',
    'app_bake_count',
    'app_bake',
    'app_frame',
    'app_is_busy',
    'app_wake',
    'app_sound_count',
    'app_sound',
    'app_set_bench_mask',
    'app_set_bench_msaa',
    'app_start_course',
    'app_start_custom_mask',
    'app_set_board_style',
    'app_pan_to_pref',
    'app_pan_to_norm',
    'app_select_tray_slot',
    'app_focus_pref',
    'app_pointer',
    'app_read_state',
    'app_read_pref_anchors',
    'app_prepare_board_upload',
    'app_commit_board_upload',
    'app_reset_japan_board',
    'app_active_board_num',
    'app_active_piece_count',
  ];
  const uniqueExpected = Array.from(new Set(expectedExports));
  assert.strictEqual(uniqueExpected.length, 31, 'expected 31 unique export symbols');
  const exported = new Set();
  const re = /@export\("([a-z0-9_]+)"\)/g;
  let m;
  while ((m = re.exec(WASM_ENTRY_SRC))) exported.add(m[1]);

  for (const sym of uniqueExpected) {
    assert.ok(exported.has(sym), 'missing @export("' + sym + '") in wasm_entry.blood');
  }
  assert.strictEqual(exported.size, uniqueExpected.length, 'unexpected extra/missing exports: ' + Array.from(exported).join(', '));
});

test('shaders/math_geo/scene_meshes: MAT_REEF 負 ID 契約と FS_PIECE 浅葱ラグーン台座分岐の GLSL 安全性', () => {
  // 負のマテリアル ID 契約（既存の 0/1/2 木材分岐や smoothstep(1.5, 1.8, vMatId) と非干渉）
  assert.match(MATH_GEO_SRC, /pub\s+const\s+MAT_REEF_TOP\s*:\s*f32\s*=\s*-1\.0\b/, 'MAT_REEF_TOP = -1.0');
  assert.match(MATH_GEO_SRC, /pub\s+const\s+MAT_REEF_SIDE\s*:\s*f32\s*=\s*-2\.0\b/, 'MAT_REEF_SIDE = -2.0');
  assert.match(SCENE_MESHES_SRC, /pub\s+const\s+REEF_SHELF_TOP_Y\s*:\s*f32\s*=\s*0\.092\b/, 'REEF_SHELF_TOP_Y = 0.092');

  // FS_PIECE の負 vMatId ラグーン分岐と上面/側面切り分け・コーラル白波リムの配線検証
  const fsPiece = stripComments(SHADERS.FS_PIECE);
  assert.match(fsPiece, /if\s*\(\s*vMatId\s*<\s*-0\.5\s*\)/, 'FS_PIECE must branch on vMatId < -0.5 for reef shelf');
  assert.match(fsPiece, /if\s*\(\s*vMatId\s*>\s*-1\.5\s*\)/, 'FS_PIECE must split MAT_REEF_TOP and MAT_REEF_SIDE at -1.5');
  assert.ok(fsPiece.includes('vec3(0.24, 0.63, 0.65)'), 'FS_PIECE includes lagoon inner turquoise base');
  assert.ok(fsPiece.includes('vec3(0.39, 0.77, 0.74)'), 'FS_PIECE includes lagoon shallow aqua base');
  assert.ok(fsPiece.includes('vec3(0.76, 0.91, 0.88)'), 'FS_PIECE includes coral-sand bevel rim');
  assert.ok(fsPiece.includes('vec3(0.16, 0.45, 0.49)'), 'FS_PIECE includes deep lagoon teal side');
  assert.ok(fsPiece.includes('smoothstep(0.74, 0.92, N.y)'), 'FS_PIECE uses N.y < 0.92 rim detection');

  // ラグーン分岐内の GLSL 安全性（Android 実機保護: precision highp / uvec3 禁止 / 変数 normalize 禁止 / 負数 pow 禁止）
  const reefBranchStart = fsPiece.indexOf('if (vMatId < -0.5)');
  assert.ok(reefBranchStart >= 0, 'reef branch start found');
  const reefSlice = fsPiece.slice(reefBranchStart, reefBranchStart + 1800);
  assert.strictEqual(/\buvec3\b/.test(reefSlice), false, 'reef branch must not use uvec3');
  assert.strictEqual(/\bnormalize\s*\(/.test(reefSlice), false, 'reef branch must use safeNorm instead of normalize');
  assert.strictEqual(/\bpow\s*\(/.test(reefSlice), false, 'reef branch must not introduce unsafe pow calls');
  assert.ok(reefSlice.includes('safeNorm('), 'reef branch normal perturbation uses safeNorm');
});

test('tools/build_single.sh: LF 改行かつ共通ホスト 4 モジュール（ジャイロ非同梱）でバンドルする', () => {
  const raw = fs.readFileSync(BUILD_SCRIPT_PATH, 'utf8');
  assert.ok(!raw.includes('\r\n'), 'build_single.sh must use LF line endings');
  assert.ok(raw.includes('--target wasm32-unknown-unknown --emit cdylib --opt 2'), 'builds wasm cdylib --opt 2');
  assert.ok(raw.includes('"drs.js"') && raw.includes('"webgl-bridge.js"') && raw.includes('"audio-bridge.js"') && raw.includes('"diag-hud.js"'), 'includes 4 shared host modules');
  assert.ok(!raw.includes('gyro-bridge.js'), 'excludes gyro-bridge.js');
});
