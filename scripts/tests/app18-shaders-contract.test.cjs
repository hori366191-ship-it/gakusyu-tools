'use strict';

// app18（機械仕掛けの九九計算）Tier 1.5：GLSL シェーダー契約のオフライン静的検証。
// site-src/app18/core/src/shaders.blood の実ソースを読み込み、負数 pow / 無ガード sqrt / normalize /
// FS_TACT_GLOW の sq() / uQuality uniform の整合を検証する（外部ネットワーク・ブラウザ不要）。

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..', '..');
const SHADERS_PATH = path.join(ROOT, 'site-src', 'app18', 'core', 'src', 'shaders.blood');
const RENDERER_PATH = path.join(ROOT, 'site-src', 'app18', 'core', 'src', 'renderer.blood');
const BLOOD = fs.readFileSync(SHADERS_PATH, 'utf8');
const RENDERER = fs.readFileSync(RENDERER_PATH, 'utf8');

function parseShaderConsts(src) {
  const map = {};
  const re = /pub\s+const\s+([A-Z0-9_]+)\s*:\s*str\s*=\s*r#"([\s\S]*?)"#/g;
  let m;
  while ((m = re.exec(src))) map[m[1]] = m[2];
  return map;
}

const SHADERS = parseShaderConsts(BLOOD);
const NAMES = Object.keys(SHADERS);

function stripComments(glsl) {
  return glsl.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
}

// 名前 + "(" から対応する ")" までを取り、トップレベル引数配列を返す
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

// 既知の非負変数（max()/clamp()/smoothstep() 等で生成済み）
const KNOWN_NONNEGATIVE_VARS = new Set(['d1', 'd2', 'd3', 'd4', 'mapped']);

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

// normalize 用：成分が定数リテラルで、ゼロベクトルではないこと（負成分は可）
function vecLiteralIsNonZeroConstant(expr) {
  const vals = vecLiteralComponents(expr);
  return !!vals && vals.some((v) => v !== 0);
}

function isGuardedNonNegativeArg(rawArg, allowBuiltinFunctions) {
  const a = rawArg.trim();
  if (/^(?:max|abs|clamp|sq)\s*\(/.test(a)) return true;
  if (isNumericLiteral(a)) return Number(a) >= 0;
  if (/^vec[234]\s*\(/.test(a)) return vecLiteralIsNonNegative(a);
  if (allowBuiltinFunctions && /^smoothstep\s*\(/.test(a)) return true;
  if (/^[A-Za-z_]\w*$/.test(a)) return KNOWN_NONNEGATIVE_VARS.has(a);
  return false;
}

test('shaders.blood: 全 GLSL シェーダーが抽出でき #version 300 es で始まる', () => {
  assert.ok(NAMES.length >= 18, 'shader const count ' + NAMES.length);
  for (const name of NAMES) {
    const src = SHADERS[name];
    assert.ok(src.length > 50, name + ' non-empty');
    assert.ok(src.trimStart().startsWith('#version 300 es'), name + ' starts with #version 300 es');
  }
  for (const required of ['VS_PBR', 'VS_DESK', 'FS_DESK', 'FS_PCB', 'FS_MECH', 'FS_BAKE_ENV', 'FS_BAKE_NOISE', 'VS_NIXIE', 'FS_NIXIE', 'VS_GLASS', 'FS_GLASS', 'FS_TACT_GLOW', 'FS_BLOOM_EXTRACT', 'FS_BLUR', 'FS_COMPOSITE']) {
    assert.ok(Object.prototype.hasOwnProperty.call(SHADERS, required), 'missing shader ' + required);
  }
  assert.ok(!Object.prototype.hasOwnProperty.call(SHADERS, 'FS_PBR'), 'uber FS_PBR replaced by split programs');
});

test('shaders: 負になり得る pow(...) が存在しない（max/abs/clamp/正定数/既知非負のみ）', () => {
  const violations = [];
  for (const name of NAMES) {
    const glsl = stripComments(SHADERS[name]);
    for (const call of findCalls(glsl, 'pow')) {
      const arg0 = call.args[0] || '';
      const safe = isGuardedNonNegativeArg(arg0, false);
      if (!safe) {
        violations.push(name + ': pow(' + arg0 + ', ...)');
      }
      // トップレベルに負を生む減算が露出していないこと（max/abs/clamp で包まれていれば可）
      if (!/^(?:max|abs|clamp|sq)\s*\(/.test(arg0.trim())) {
        let d = 0;
        let hasMinus = false;
        for (let i = 0; i < arg0.length; i++) {
          const c = arg0[i];
          if (c === '(') d++;
          else if (c === ')') d--;
          else if (c === '-' && d === 0 && i > 0 && arg0[i - 1] !== 'e' && arg0[i - 1] !== 'E') hasMinus = true;
        }
        if (hasMinus) violations.push(name + ': unguarded subtraction in pow(' + arg0 + ', ...)');
      }
    }
  }
  assert.deepStrictEqual(violations, [], 'unguarded pow arguments:\n' + violations.join('\n'));
});

test('shaders: FS_TACT_GLOW は sq() を使い負数 pow((r - ringR)...) が再発していない', () => {
  const src = SHADERS.FS_TACT_GLOW;
  assert.ok(src, 'FS_TACT_GLOW exists');
  assert.ok(src.includes('float sq(float x) { return x * x; }'), 'sq helper present');
  assert.ok(/sq\s*\(\s*\(\s*r\s*-\s*ringR\s*\)/.test(src) || src.includes('sq((r - ringR) / 0.085)'), 'sq applied to (r - ringR)');
  assert.ok(!/pow\s*\(\s*\(?\s*r\s*-\s*ringR/.test(src), 'no pow((r - ringR)...) regression');
});

test('shaders: ゼロベクトル normalize は safeNorm または定数ベクトルに限定される', () => {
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
  assert.ok(SHADERS.VS_PBR.includes('vec3 safeNorm(vec3 v)'), 'VS_PBR safeNorm defined');
  assert.ok(SHADERS.VS_DESK.includes('vec3 safeNorm(vec3 v)'), 'VS_DESK safeNorm defined');
  assert.ok(SHADERS.VS_GLASS.includes('vec3 safeNorm(vec3 v)'), 'VS_GLASS safeNorm defined');
  assert.ok(SHADERS.FS_DESK.includes('vec3 safeNorm(vec3 v)'), 'FS_DESK safeNorm defined');
  assert.ok(SHADERS.FS_PCB.includes('vec3 safeNorm(vec3 v)'), 'FS_PCB safeNorm defined');
  assert.ok(SHADERS.FS_MECH.includes('vec3 safeNorm(vec3 v)'), 'FS_MECH safeNorm defined');
  assert.ok(SHADERS.FS_GLASS.includes('vec3 safeNorm(vec3 v)'), 'FS_GLASS safeNorm defined');
  assert.ok(SHADERS.VS_PBR.includes('safeNorm(mat3(uModel) * aNorm)'), 'VS_PBR normal guarded');
  assert.ok(SHADERS.VS_DESK.includes('safeNorm(mat3(uModel) * aNorm)'), 'VS_DESK normal guarded');
  assert.ok(SHADERS.VS_GLASS.includes('safeNorm(mat3(uModel) * aNorm)'), 'VS_GLASS normal guarded');
  assert.ok(SHADERS.FS_GLASS.includes('vec3 N = safeNorm(vNorm);'), 'FS_GLASS N guarded');
  assert.ok(SHADERS.FS_GLASS.includes('vec3 V = safeNorm(uCamPos - vWorldPos);'), 'FS_GLASS V guarded');
  assert.ok(!SHADERS.VS_PBR.includes('normalize(mat3(uModel)'), 'VS_PBR has no unsafe model normal normalize');
  assert.ok(!SHADERS.VS_DESK.includes('normalize(mat3(uModel)'), 'VS_DESK has no unsafe model normal normalize');
  assert.ok(!SHADERS.VS_GLASS.includes('normalize(mat3(uModel)'), 'VS_GLASS has no unsafe model normal normalize');
});

test('shaders: 負になり得る sqrt(...) は max/abs/clamp 等でガードされる', () => {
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
  for (const name of ['FS_DESK', 'FS_PCB', 'FS_MECH']) {
    assert.ok(SHADERS[name].includes('sqrt(max(0.0, rough * rough + min(variance * 0.28, 0.14)))'), name + ' sqrt guard kept');
  }
});

test('shaders: uQuality uniform の定義・参照・renderer 側の供給が一致する', () => {
  const declShaders = [];
  for (const name of NAMES) {
    const glsl = stripComments(SHADERS[name]);
    const decls = glsl.match(/uniform\s+float\s+uQuality\s*;/g) || [];
    const refs = glsl.match(/(?<![A-Za-z0-9_])uQuality(?![A-Za-z0-9_])/g) || [];
    const refCount = refs.length - decls.length;
    if (decls.length > 1) assert.fail(name + ': duplicate uQuality declaration');
    if (decls.length === 1) {
      assert.ok(refCount >= 1, name + ': uQuality declared but never referenced');
      declShaders.push(name);
    } else {
      assert.ok(refCount === 0, name + ': uQuality referenced without uniform declaration');
    }
  }
  assert.deepStrictEqual(declShaders.sort(), ['FS_COMPOSITE', 'FS_DESK', 'FS_MECH', 'FS_PCB']);
  for (const name of ['FS_DESK', 'FS_PCB', 'FS_MECH']) {
    assert.ok(SHADERS[name].includes('uQuality >= 0.5'), name + ' tier0 shadow branch on uQuality');
    assert.ok(SHADERS[name].includes('uQuality >= 1.5'), name + ' tier1 shadow branch on uQuality');
    assert.ok(SHADERS[name].includes('uQuality >= 2.5'), name + ' tier2 shadow branch on uQuality');
    assert.ok(SHADERS[name].includes('uQuality < 2.5'), name + ' tier1 shadow resolution branch on uQuality');
  }
  assert.ok(SHADERS.FS_COMPOSITE.includes('uQuality < 1.5'), 'FS_COMPOSITE wide bloom / SSAO segment');
  assert.ok(SHADERS.FS_COMPOSITE.includes('uQuality < 2.5'), 'FS_COMPOSITE bloom tier split');
  // Tier 1 (quality=2) は SSAO OFF: SSAO ブロックは uQuality < 1.5 でのみ開始し、2.5 の深度参照分岐が復活しない
  assert.ok(SHADERS.FS_COMPOSITE.includes('float ao = 1.0;\n    if (uQuality < 1.5) {'), 'FS_COMPOSITE SSAO only for PC/Tier0');
  assert.ok(!SHADERS.FS_COMPOSITE.includes('if (uQuality < 2.5) {\n        float zc = linearDepth'), 'no tier1 SSAO regression');
  // renderer が分割 3 プログラムと合成へ uQuality を供給していること
  for (const prog of ['prog_desk', 'prog_pcb', 'prog_mech']) {
    assert.ok(new RegExp('floats\\(r\\.' + prog + ',\\s*"uQuality",\\s*q_arr\\)').test(RENDERER), 'renderer supplies uQuality to ' + prog);
  }
  assert.ok(/floats\(r\.prog_comp,\s*"uQuality"/.test(RENDERER), 'renderer supplies uQuality to prog_comp');
});

test('shaders: 分割 PBR は環境 LUT / 事前ベイクノイズ / 用途別 3 本の契約を満たす', () => {
  for (const name of ['FS_DESK', 'FS_PCB', 'FS_MECH']) {
    const src = SHADERS[name];
    assert.ok(src.length > 1000, name + ' non-trivial');
    // 毎ピクセルの workshopEnv / fbm4 / vnoise ループが残っていない
    assert.ok(!src.includes('workshopEnv('), name + ' has no per-pixel workshopEnv');
    assert.ok(!/\bfbm4\s*\(/.test(src), name + ' has no per-pixel fbm4');
    assert.ok(!/\bvnoise\s*\(/.test(src), name + ' has no per-pixel vnoise');
    assert.ok(!/float\s+hash21/.test(src) || src.includes('hash21(gl_FragCoord.xy)'), name + ' hash21 only for shadow rotation / micro text');
    // 環境 LUT のテクスチャ参照＋粗さバンド補間
    assert.ok(src.includes('uniform sampler2D uTexEnvLut;'), name + ' declares uTexEnvLut');
    assert.ok(src.includes('texture(uTexEnvLut'), name + ' samples env LUT');
    assert.ok(src.includes('(b0 + ev) * 0.125') && src.includes('(b1 + ev) * 0.125'), name + ' interpolates roughness bands');
    assert.ok(src.includes('sampleEnvLut(R, rough)'), name + ' env spec via LUT');
    assert.ok(src.includes('sampleEnvLut(N, 0.94)'), name + ' env diff via LUT');
  }
  // desk は matId==2 専用（マテリアル分岐ゼロ）
  assert.ok(SHADERS.FS_DESK.includes('evalWorkbenchWood(vWorldPos, N, albedo, rough);'), 'FS_DESK wood');
  assert.ok(!/matId\s*[<>=]/.test(SHADERS.FS_DESK), 'FS_DESK has zero matId branches');
  assert.ok(!SHADERS.FS_DESK.includes('uTexNoise'), 'FS_DESK has no noise texture');
  assert.ok(SHADERS.VS_DESK.includes('out vec3 vWorldPos;') && !SHADERS.VS_DESK.includes('vUv'), 'VS_DESK trimmed varyings');
  // PCB パスに基板・電子部品・モード盤の matId 分岐が集約されている
  for (const m of ['matId > 0.5 && matId < 1.5', 'matId > 10.5 && matId < 11.5', 'matId > 27.5 && matId < 28.5', 'matId > 28.5 && matId < 29.5']) {
    assert.ok(SHADERS.FS_PCB.includes(m), 'FS_PCB covers ' + m);
  }
  for (const m of ['matId > 2.5 && matId < 3.5', 'matId > 4.5 && matId < 5.5', 'matId > 17.5 && matId < 18.5', 'matId > 32.5 && matId < 33.5']) {
    assert.ok(SHADERS.FS_MECH.includes(m), 'FS_MECH covers ' + m);
  }
  // ノイズテクスチャは 1〜2 タップ参照のみ
  assert.ok(SHADERS.FS_PCB.includes('uniform sampler2D uTexNoise;') && SHADERS.FS_PCB.includes('texture(uTexNoise'), 'FS_PCB noise texture');
  assert.ok(SHADERS.FS_MECH.includes('uniform sampler2D uTexNoise;') && SHADERS.FS_MECH.includes('texture(uTexNoise'), 'FS_MECH noise texture');
  // ベイク用シェーダ: 数式そのまま＋RGBA8 可逆エンコード
  assert.ok(SHADERS.FS_BAKE_ENV.includes('vec3 workshopEnv(vec3 R, float rough)'), 'FS_BAKE_ENV evaluates original workshopEnv once');
  assert.ok(SHADERS.FS_BAKE_ENV.includes('c / (1.0 + c)'), 'FS_BAKE_ENV reversible encode');
  assert.ok(SHADERS.FS_PCB.includes('e / max(vec3(0.02), vec3(1.0) - e)'), 'env decode present');
  assert.ok(SHADERS.FS_BAKE_NOISE.includes('float pnoise(') && SHADERS.FS_BAKE_NOISE.includes('float pfbm('), 'FS_BAKE_NOISE periodic fbm');
  assert.ok(SHADERS.FS_BAKE_NOISE.includes('mod(i, period)'), 'FS_BAKE_NOISE seamless wrap');
});

test('renderer / host: GPU ベイク・範囲描画・Tier 1 カラー専用 Resolve の配線契約', () => {
  assert.ok(RENDERER.includes('bake_gpu_tables(mut r)'), 'render_bake triggers GPU bake');
  assert.ok(/target\(64,\s*256,\s*4\)/.test(RENDERER), 'env LUT target kind 4 64x256');
  assert.ok(/target\(256,\s*256,\s*5\)/.test(RENDERER), 'noise target kind 5 256x256');
  assert.ok(RENDERER.includes('bake_mips(r.fbo_noise)'), 'noise mip generation');
  assert.ok(RENDERER.includes('app18.host.Gl.bind(11, 10000 + r.fbo_env_lut)'), 'unit 11 env LUT');
  assert.ok(RENDERER.includes('app18.host.Gl.bind(12, 10000 + r.fbo_noise)'), 'unit 12 noise');
  assert.ok(RENDERER.includes('draw_range('), 'index range draws');
  for (const prog of ['prog_desk', 'prog_pcb', 'prog_mech']) {
    assert.ok(RENDERER.includes('use_prog(r.' + prog + ')'), 'Gl.use_prog switching to ' + prog);
  }
  assert.ok(RENDERER.includes('let resolve_flags: u32 = if r.quality_tier == 2 { 1 } else { 0 }'), 'tier1 color-only resolve flag');
  assert.ok(RENDERER.includes('resolve(r.fbo_msaa, r.fbo_resolved, r.ren_w, r.ren_h, resolve_flags)'), 'resolve receives flags');
  assert.ok(!/program\(app18\.shaders\.VS_PBR,\s*app18\.shaders\.FS_PBR\)/.test(RENDERER), 'no uber FS_PBR program');
});
