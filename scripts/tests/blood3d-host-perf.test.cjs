'use strict';

// Blood 3D 共通ホスト基盤（webgl-bridge.js / drs.js）のパフォーマンス最適化・多端末対応ユニットテスト
// 1. gl_floats の完全ゼロアロケーション化（キャッシュ Float32Array + WebGL2 srcOffset/srcLength + memory.grow 追従）
// 2. computeCanvasDimensions / computeEffectiveDpr の Desktop 総画素数上限（maxDesktopOutPixels）
// 3. detectGpuInfo / detectDeviceProfile の 4 段階デバイスプロファイル判定
// 4. drs.js の Desktop 学習キャッシュ・30fps 防衛・maxTier/initialTier・手動画質プリセット固定＆解除

const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..', '..');
const HOST_DIR = path.join(ROOT, 'site-src', '_shared', 'blood3d-host');
const webgl = require(path.join(HOST_DIR, 'webgl-bridge.js'));
const drs = require(path.join(HOST_DIR, 'drs.js'));

// ---------------------------------------------------------------------------
// テスト用ヘルパー
// ---------------------------------------------------------------------------

function createMemoryStorage(initial) {
  const map = new Map(Object.entries(initial || {}));
  const counts = { get: 0, set: 0, remove: 0 };
  return {
    map,
    counts,
    getItem(k) {
      counts.get++;
      return map.has(k) ? map.get(k) : null;
    },
    setItem(k, v) {
      counts.set++;
      map.set(k, String(v));
    },
    removeItem(k) {
      counts.remove++;
      map.delete(k);
    },
  };
}

function writeCString(u8, offset, str) {
  const buf = Buffer.from(str, 'utf8');
  u8.set(buf, offset);
  return buf.length;
}

// WebGL2 標準の srcOffset / srcLength 付き uniform*fv を受け取るモック
function createMockWebGL2SrcOffset(opts) {
  const o = opts || {};
  const calls = [];
  const activeUniforms = Array.isArray(o.activeUniforms) ? o.activeUniforms : [];
  let seq = 1;

  const GL = {
    VERTEX_SHADER: 0x8B31,
    FRAGMENT_SHADER: 0x8B30,
    COMPILE_STATUS: 0x8B81,
    LINK_STATUS: 0x8B82,
    ACTIVE_UNIFORMS: 0x8B86,
    FLOAT: 0x1406,
    FLOAT_VEC2: 0x8B50,
    FLOAT_VEC3: 0x8B51,
    FLOAT_VEC4: 0x8B52,
    FLOAT_MAT3: 0x8B5B,
    FLOAT_MAT4: 0x8B5C,
    INT: 0x1404,
    BOOL: 0x8B56,
    SAMPLER_2D: 0x8B5E,
    SAMPLER_2D_SHADOW: 0x8B62,
    INT_SAMPLER_2D: 0x8DCA,
    UNSIGNED_INT_SAMPLER_2D: 0x8DD2,
    MAX_SAMPLES: 0x8D57,
    MAX_TEXTURE_SIZE: 0x0D33,
    RENDERER: 0x1F01,
    VENDOR: 0x1F00,
  };

  function sliceValues(data, srcOffset, srcLength) {
    const start = srcOffset || 0;
    const end = srcLength ? start + srcLength : data.length;
    const out = [];
    for (let i = start; i < end; i++) out.push(data[i]);
    return out;
  }

  return Object.assign({}, GL, {
    _calls: calls,
    isContextLost() { return false; },
    getExtension(name) {
      if (o.extensions && Object.prototype.hasOwnProperty.call(o.extensions, name)) {
        return o.extensions[name];
      }
      return null;
    },
    getParameter(p) {
      if (p === GL.MAX_SAMPLES) return 4;
      if (p === GL.MAX_TEXTURE_SIZE) return o.maxTextureSize !== undefined ? o.maxTextureSize : 8192;
      if (p === GL.RENDERER) return o.renderer || 'WebKit WebGL';
      if (p === GL.VENDOR) return o.vendor || 'WebKit';
      if (o.unmaskedRenderer !== undefined && p === 0x9246) return o.unmaskedRenderer;
      if (o.unmaskedVendor !== undefined && p === 0x9245) return o.unmaskedVendor;
      return 0;
    },
    createVertexArray() { return { kind: 'vao', id: seq++ }; },
    createShader(type) { return { kind: 'sh', type, id: seq++ }; },
    shaderSource() {},
    compileShader() {},
    getShaderParameter() { return true; },
    getShaderInfoLog() { return ''; },
    deleteShader() {},
    createProgram() { return { kind: 'prog', id: seq++ }; },
    attachShader() {},
    linkProgram() {},
    getProgramParameter(p, param) {
      if (param === GL.LINK_STATUS) return true;
      if (param === GL.ACTIVE_UNIFORMS) return activeUniforms.length;
      return 0;
    },
    getProgramInfoLog() { return ''; },
    deleteProgram() {},
    getActiveUniform(p, i) { return activeUniforms[i] || null; },
    getUniformLocation(p, name) { return { kind: 'loc', name }; },
    useProgram(p) { calls.push(['useProgram', p]); },
    uniform1i(loc, v) { calls.push(['uniform1i', loc.name, v]); },
    uniform1f(loc, v) { calls.push(['uniform1f', loc.name, v]); },
    uniform1fv(loc, data, srcOffset, srcLength) {
      calls.push(['uniform1fv', loc.name, data, srcOffset, srcLength, sliceValues(data, srcOffset, srcLength)]);
    },
    uniform2fv(loc, data, srcOffset, srcLength) {
      calls.push(['uniform2fv', loc.name, data, srcOffset, srcLength, sliceValues(data, srcOffset, srcLength)]);
    },
    uniform3fv(loc, data, srcOffset, srcLength) {
      calls.push(['uniform3fv', loc.name, data, srcOffset, srcLength, sliceValues(data, srcOffset, srcLength)]);
    },
    uniform4fv(loc, data, srcOffset, srcLength) {
      calls.push(['uniform4fv', loc.name, data, srcOffset, srcLength, sliceValues(data, srcOffset, srcLength)]);
    },
    uniformMatrix3fv(loc, tr, data, srcOffset, srcLength) {
      calls.push(['uniformMatrix3fv', loc.name, tr, data, srcOffset, srcLength, sliceValues(data, srcOffset, srcLength)]);
    },
    uniformMatrix4fv(loc, tr, data, srcOffset, srcLength) {
      calls.push(['uniformMatrix4fv', loc.name, tr, data, srcOffset, srcLength, sliceValues(data, srcOffset, srcLength)]);
    },
  });
}

// ===========================================================================
// 1. gl_floats ゼロアロケーション化・メモリ grow 追従検証
// ===========================================================================

test('webgl.createWebGLBridge: gl_floats はキャッシュ済み Float32Array と srcOffset/srcLength で完全ゼロアロケーション動作する', () => {
  const mem = { buffer: new ArrayBuffer(4096) };
  const u8 = new Uint8Array(mem.buffer);
  const f32 = new Float32Array(mem.buffer);

  const gl = createMockWebGL2SrcOffset({
    activeUniforms: [
      { name: 'uInt', type: 0x1404 },       // INT
      { name: 'uScalar', type: 0x1406 },    // FLOAT
      { name: 'uVec2', type: 0x8B50 },      // FLOAT_VEC2
      { name: 'uVec3', type: 0x8B51 },      // FLOAT_VEC3
      { name: 'uVec4Arr[0]', type: 0x8B52 }, // FLOAT_VEC4 array
      { name: 'uMat3', type: 0x8B5B },      // FLOAT_MAT3
      { name: 'uMat4Arr[0]', type: 0x8B5C }, // FLOAT_MAT4 array
    ],
  });

  const bridge = webgl.createWebGLBridge({ getMemory: () => mem, isMobile: false });
  bridge.initGlState(gl);

  const vsPtr = 0;
  const vsLen = writeCString(u8, vsPtr, 'vs');
  const fsPtr = 16;
  const fsLen = writeCString(u8, fsPtr, 'fs');
  const pid = bridge.imports.gl_program(vsPtr, vsLen, fsPtr, fsLen);
  bridge.imports.gl_use(pid);

  const nInt = 64, lInt = writeCString(u8, nInt, 'uInt');
  const nSc = 80, lSc = writeCString(u8, nSc, 'uScalar');
  const nV2 = 96, lV2 = writeCString(u8, nV2, 'uVec2');
  const nV3 = 112, lV3 = writeCString(u8, nV3, 'uVec3');
  const nV4 = 128, lV4 = writeCString(u8, nV4, 'uVec4Arr');
  const nM3 = 144, lM3 = writeCString(u8, nM3, 'uMat3');
  const nM4 = 160, lM4 = writeCString(u8, nM4, 'uMat4Arr');

  const dataPtr = 512; // float offset = 128
  const base = dataPtr >> 2;
  for (let i = 0; i < 32; i++) f32[base + i] = i + 1.5;

  // ウォームアップ（初回 uniform 呼び出しで cachedF32 と staticStrCache を初期化）
  bridge.imports.gl_floats(pid, nSc, lSc, dataPtr, 1);
  bridge.imports.gl_floats(pid, nV2, lV2, dataPtr, 2);
  bridge.imports.gl_floats(pid, nV3, lV3, dataPtr, 3);
  bridge.imports.gl_floats(pid, nV4, lV4, dataPtr, 8);
  bridge.imports.gl_floats(pid, nM3, lM3, dataPtr, 9);
  bridge.imports.gl_floats(pid, nM4, lM4, dataPtr, 32);
  bridge.imports.gl_floats(pid, nInt, lInt, dataPtr, 1);

  // ウォームアップ後の定常フレームでは Float32Array.prototype.subarray が 0 回であることを検証
  const origSubarray = Float32Array.prototype.subarray;
  let subarrayCount = 0;
  Float32Array.prototype.subarray = function (...args) {
    subarrayCount++;
    return origSubarray.apply(this, args);
  };
  gl._calls.length = 0;
  try {
    bridge.imports.gl_floats(pid, nInt, lInt, dataPtr, 1);
    bridge.imports.gl_floats(pid, nSc, lSc, dataPtr, 1);
    bridge.imports.gl_floats(pid, nV2, lV2, dataPtr, 2);
    bridge.imports.gl_floats(pid, nV3, lV3, dataPtr, 3);
    bridge.imports.gl_floats(pid, nV4, lV4, dataPtr, 8);
    bridge.imports.gl_floats(pid, nM3, lM3, dataPtr, 9);
    bridge.imports.gl_floats(pid, nM4, lM4, dataPtr, 32);
    // 長さ 0 は WebGL2 の srcLength=0（末尾まで読込）誤動作防止のためスキップされること
    bridge.imports.gl_floats(pid, nV4, lV4, dataPtr, 0);
  } finally {
    Float32Array.prototype.subarray = origSubarray;
  }

  assert.equal(subarrayCount, 0, 'WebGL2 環境の gl_floats で subarray が一度も呼ばれないこと');
  assert.equal(gl._calls.length, 7, 'len=0 を除き 7 回だけ送出されること');

  // スカラー直読みと srcOffset / srcLength の厳密一致を確認
  assert.deepEqual(gl._calls[0], ['uniform1i', 'uInt', 1]);
  assert.deepEqual(gl._calls[1], ['uniform1f', 'uScalar', 1.5]);

  const cV2 = gl._calls[2];
  const cV3 = gl._calls[3];
  const cV4 = gl._calls[4];
  const cM3 = gl._calls[5];
  const cM4 = gl._calls[6];

  assert.equal(cV2[0], 'uniform2fv');
  assert.equal(cV2[3], base);
  assert.equal(cV2[4], 2);
  assert.deepEqual(cV2[5], [1.5, 2.5]);

  assert.equal(cV3[0], 'uniform3fv');
  assert.equal(cV3[3], base);
  assert.equal(cV3[4], 3);

  assert.equal(cV4[0], 'uniform4fv');
  assert.equal(cV4[3], base);
  assert.equal(cV4[4], 8);
  assert.equal(cV4[5].length, 8);

  assert.equal(cM3[0], 'uniformMatrix3fv');
  assert.equal(cM3[2], false);
  assert.equal(cM3[4], base);
  assert.equal(cM3[5], 9);

  assert.equal(cM4[0], 'uniformMatrix4fv');
  assert.equal(cM4[2], false);
  assert.equal(cM4[4], base);
  assert.equal(cM4[5], 32);

  // 全呼び出しで同一のキャッシュ Float32Array インスタンスが再利用されていること
  const cachedView1 = cV2[2];
  assert.strictEqual(cV3[2], cachedView1);
  assert.strictEqual(cV4[2], cachedView1);
  assert.strictEqual(cM3[3], cachedView1);
  assert.strictEqual(cM4[3], cachedView1);
  assert.strictEqual(cachedView1.buffer, mem.buffer);

  // WASM memory.grow 相当（新しい ArrayBuffer へ差し替え）でキャッシュが自動再生成されること
  const grownBuf = new ArrayBuffer(8192);
  const grownF32 = new Float32Array(grownBuf);
  grownF32[base] = 99.25;
  grownF32[base + 1] = 100.75;
  mem.buffer = grownBuf;

  gl._calls.length = 0;
  bridge.imports.gl_floats(pid, nV2, lV2, dataPtr, 2);
  assert.equal(gl._calls.length, 1);
  const afterGrow = gl._calls[0];
  assert.notStrictEqual(afterGrow[2], cachedView1, 'buffer 変更後は新しい Float32Array ビューへ切替わること');
  assert.strictEqual(afterGrow[2].buffer, grownBuf);
  assert.deepEqual(afterGrow[5], [99.25, 100.75]);
});

// ===========================================================================
// 2. computeCanvasDimensions / computeEffectiveDpr の Desktop 総画素上限検証
// ===========================================================================

test('webgl.computeCanvasDimensions: maxDesktopOutPixels 省略時は完全後方互換、指定時は上限以内へクランプする', () => {
  // 省略時（既定 Infinity）: 4K Retina (2560x1440, DPR=2) はそのまま 5120x2880
  const uncapped = webgl.computeCanvasDimensions({
    isMobile: false,
    dpr: 2.0,
    cssW: 2560,
    cssH: 1440,
  });
  assert.equal(uncapped.appliedDpr, 2.0);
  assert.equal(uncapped.outW, 5120);
  assert.equal(uncapped.outH, 2880);

  // High Desktop 上限 2,800,000 px: 2560x1440 (DPR=2) の実画素数が 2.8M 以内へ収まる
  const highDesk = webgl.computeCanvasDimensions({
    isMobile: false,
    dpr: 2.0,
    cssW: 2560,
    cssH: 1440,
    maxDesktopOutPixels: 2800000,
  });
  assert.ok(highDesk.appliedDpr < 1.0, '4K/5K Retina で DPR が縮小クランプされること');
  assert.ok(highDesk.outW * highDesk.outH <= 2800000, 'outW * outH <= 2,800,000 であること');
  assert.ok(highDesk.outW * highDesk.outH > 2600000, '過度に縮小されず予算付近を維持すること');

  // Low Desktop 上限 1,600,000 px: 1920x1080 (DPR=2) でも丸め端数を含め厳密に 1.6M 以内
  const lowDesk = webgl.computeCanvasDimensions({
    isMobile: false,
    dpr: 2.0,
    cssW: 1920,
    cssH: 1080,
    maxDesktopOutPixels: 1600000,
  });
  assert.ok(lowDesk.fullW * lowDesk.fullH <= 1600000, 'fullW * fullH <= 1,600,000 であること');
  assert.ok(lowDesk.outW * lowDesk.outH <= 1600000, 'outW * outH <= 1,600,000 であること');

  // 予算に余裕がある標準 FHD (1280x720, DPR=1, 上限 2,800,000): クランプされず等倍維持
  const normalDesk = webgl.computeCanvasDimensions({
    isMobile: false,
    dpr: 1.0,
    cssW: 1280,
    cssH: 720,
    maxDesktopOutPixels: 2800000,
  });
  assert.equal(normalDesk.appliedDpr, 1.0);
  assert.equal(normalDesk.outW, 1280);
  assert.equal(normalDesk.outH, 720);

  // isMobile: true のときは maxDesktopOutPixels を無視し maxMobileOutPixels に従う
  const mob = webgl.computeCanvasDimensions({
    isMobile: true,
    dpr: 2.0,
    cssW: 1024,
    cssH: 768,
    maxMobileOutPixels: 1200000,
    maxDesktopOutPixels: 500000,
  });
  assert.ok(mob.fullW * mob.fullH > 1000000, 'モバイルでは maxDesktopOutPixels が適用されないこと');
});

// ===========================================================================
// 3. detectGpuInfo / detectDeviceProfile の 4 段階プロファイル判定検証
// ===========================================================================

test('webgl.detectGpuInfo: UNMASKED_RENDERER 取得・フォールバック・ソフトウェアレンダラ検知・例外耐性', () => {
  // WEBGL_debug_renderer_info が存在する通常 GPU
  const glNvidia = createMockWebGL2SrcOffset({
    maxTextureSize: 16384,
    extensions: {
      WEBGL_debug_renderer_info: {
        UNMASKED_RENDERER_WEBGL: 0x9246,
        UNMASKED_VENDOR_WEBGL: 0x9245,
      },
    },
    unmaskedRenderer: 'ANGLE (NVIDIA, NVIDIA GeForce RTX 4060 Direct3D11)',
    unmaskedVendor: 'Google Inc. (NVIDIA)',
  });
  const infoNvidia = webgl.detectGpuInfo(glNvidia);
  assert.equal(infoNvidia.maxTextureSize, 16384);
  assert.equal(infoNvidia.isSoftwareRenderer, false);
  assert.equal(infoNvidia.unmasked, true);
  assert.match(infoNvidia.rendererName, /RTX 4060/);
  assert.match(infoNvidia.vendorName, /NVIDIA/);

  // ソフトウェアレンダラ検知（SwiftShader / llvmpipe / Microsoft Basic Render Driver）
  for (const swName of [
    'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)))',
    'llvmpipe (LLVM 15.0.7, 256 bits)',
    'Microsoft Basic Render Driver',
    'Mesa OffScreen',
  ]) {
    const glSw = createMockWebGL2SrcOffset({
      maxTextureSize: 8192,
      renderer: swName,
    });
    const infoSw = webgl.detectGpuInfo(glSw);
    assert.equal(infoSw.isSoftwareRenderer, true, 'ソフトレンダラ判定: ' + swName);
  }

  // getParameter が例外を投げる環境でもフォールバック値で落ちないこと
  const glBroken = {
    MAX_TEXTURE_SIZE: 0x0D33,
    RENDERER: 0x1F01,
    getExtension() { throw new Error('blocked'); },
    getParameter() { throw new Error('context error'); },
  };
  const infoBroken = webgl.detectGpuInfo(glBroken);
  assert.equal(infoBroken.maxTextureSize, 2048);
  assert.equal(infoBroken.rendererName, '');
  assert.equal(infoBroken.isSoftwareRenderer, false);

  // gl=null 時も安全に既定値を返す
  assert.equal(webgl.detectGpuInfo(null).maxTextureSize, 2048);
});

test('webgl.detectDeviceProfile: 4 段階プロファイル（ultra-low / mobile / low-desktop / high-desktop）と URL 上書き', () => {
  const desktopWin = { matchMedia: () => ({ matches: false }) };
  const mobileWin = { matchMedia: () => ({ matches: true }) };

  // 1) ultra-low: SwiftShader ソフトウェアレンダラ
  const glSwift = createMockWebGL2SrcOffset({
    maxTextureSize: 8192,
    renderer: 'Google SwiftShader',
  });
  const pUltraSw = webgl.detectDeviceProfile(
    desktopWin,
    { userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/135.0', deviceMemory: 16, hardwareConcurrency: 8 },
    glSwift
  );
  assert.equal(pUltraSw.profile, 'ultra-low');
  assert.equal(pUltraSw.recommendedTier, 0);
  assert.equal(pUltraSw.maxOutPixels, 650000);
  assert.equal(pUltraSw.maxDpr, 1.0);
  assert.equal(pUltraSw.useHighResTextures, false);
  assert.equal(pUltraSw.preferDefaultPower, true);
  assert.equal(pUltraSw.cap30Default, true);

  // ignoreSoftwareRenderer: true なら SwiftShader を除外し通常判定へ戻る
  const pIgnoreSw = webgl.detectDeviceProfile(
    desktopWin,
    { userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/135.0', deviceMemory: 16, hardwareConcurrency: 8 },
    glSwift,
    { ignoreSoftwareRenderer: true }
  );
  assert.equal(pIgnoreSw.profile, 'high-desktop');

  // ultra-low: MAX_TEXTURE_SIZE <= 2048
  const glSmallTex = createMockWebGL2SrcOffset({
    maxTextureSize: 2048,
    renderer: 'ANGLE (Intel, Intel(R) HD Graphics)',
  });
  const pUltraTex = webgl.detectDeviceProfile(
    desktopWin,
    { userAgent: 'Mozilla/5.0 (Windows NT 10.0) Chrome/135.0', deviceMemory: 8, hardwareConcurrency: 8 },
    glSmallTex
  );
  assert.equal(pUltraTex.profile, 'ultra-low');
  assert.equal(pUltraTex.recommendedTier, 0);

  // 2) mobile: 標準スマホ / iPadOS（recommendedTier: 2）と低メモリ・旧 GPU モバイル（recommendedTier: 1）
  const glApple = createMockWebGL2SrcOffset({ maxTextureSize: 16384, renderer: 'Apple GPU' });
  const pIpad = webgl.detectDeviceProfile(
    desktopWin,
    { userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605.1.15', platform: 'MacIntel', maxTouchPoints: 5 },
    glApple
  );
  assert.equal(pIpad.profile, 'mobile');
  assert.equal(pIpad.isMobile, true);
  assert.equal(pIpad.recommendedTier, 2);
  assert.equal(pIpad.maxOutPixels, 1200000);
  assert.equal(pIpad.maxDpr, 1.5);
  assert.equal(pIpad.useHighResTextures, false);
  assert.equal(pIpad.preferDefaultPower, true);
  assert.equal(pIpad.cap30Default, false);

  const pLowMemMob = webgl.detectDeviceProfile(
    mobileWin,
    { userAgent: 'Mozilla/5.0 (Linux; Android 13) Mobile', deviceMemory: 2, hardwareConcurrency: 4 },
    createMockWebGL2SrcOffset({ maxTextureSize: 4096, renderer: 'Adreno (TM) 610' })
  );
  assert.equal(pLowMemMob.profile, 'mobile');
  assert.equal(pLowMemMob.recommendedTier, 1, 'メモリ <= 3GB のモバイルは recommendedTier=1');

  const pOldGpuMob = webgl.detectDeviceProfile(
    mobileWin,
    { userAgent: 'Mozilla/5.0 (Linux; Android 11) Mobile', deviceMemory: 4, hardwareConcurrency: 8 },
    createMockWebGL2SrcOffset({ maxTextureSize: 4096, renderer: 'Adreno (TM) 506' })
  );
  assert.equal(pOldGpuMob.profile, 'mobile');
  assert.equal(pOldGpuMob.recommendedTier, 1, '古め GPU のモバイルは recommendedTier=1');

  // 3) low-desktop: Chromebook / 低メモリ (<=4GB) / 低コア＋統合 GPU
  const glUhd = createMockWebGL2SrcOffset({ maxTextureSize: 8192, renderer: 'ANGLE (Intel, Intel(R) UHD Graphics 600)' });
  const pChromebook = webgl.detectDeviceProfile(
    desktopWin,
    { userAgent: 'Mozilla/5.0 (X11; CrOS x86_64 14541.0.0) Chrome/134.0', deviceMemory: 8, hardwareConcurrency: 8 },
    glUhd
  );
  assert.equal(pChromebook.profile, 'low-desktop');
  assert.equal(pChromebook.isChromebook, true);
  assert.equal(pChromebook.recommendedTier, 1);
  assert.equal(pChromebook.maxOutPixels, 1600000);
  assert.equal(pChromebook.maxDpr, 1.5);
  assert.equal(pChromebook.useHighResTextures, false);
  assert.equal(pChromebook.preferDefaultPower, true);
  assert.equal(pChromebook.cap30Default, false);

  const pLowMemPc = webgl.detectDeviceProfile(
    desktopWin,
    { userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/134.0', deviceMemory: 4, hardwareConcurrency: 8 },
    createMockWebGL2SrcOffset({ maxTextureSize: 8192, renderer: 'AMD Radeon Graphics' })
  );
  assert.equal(pLowMemPc.profile, 'low-desktop', 'deviceMemory <= 4 は low-desktop');

  const pLowCoreIgpu = webgl.detectDeviceProfile(
    desktopWin,
    { userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/134.0', deviceMemory: 8, hardwareConcurrency: 4 },
    glUhd
  );
  assert.equal(pLowCoreIgpu.profile, 'low-desktop', 'cores <= 4 かつ Intel UHD は low-desktop');

  // 4) high-desktop: 専用 GPU / Apple Silicon / 標準 PC
  const pHighPc = webgl.detectDeviceProfile(
    desktopWin,
    { userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/135.0', deviceMemory: 8, hardwareConcurrency: 8 },
    createMockWebGL2SrcOffset({ maxTextureSize: 16384, renderer: 'ANGLE (NVIDIA, NVIDIA GeForce RTX 3060)' })
  );
  assert.equal(pHighPc.profile, 'high-desktop');
  assert.equal(pHighPc.recommendedTier, 2);
  assert.equal(pHighPc.maxOutPixels, 2800000);
  assert.equal(pHighPc.maxDpr, 2.0);
  assert.equal(pHighPc.useHighResTextures, true);
  assert.equal(pHighPc.preferDefaultPower, false);
  assert.equal(pHighPc.cap30Default, false);

  // gl=null（WebGL2 作成前判定）でも ultra-low 誤認せず high-desktop / low-desktop を正しく返す
  const pPreGl = webgl.detectDeviceProfile(
    desktopWin,
    { userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605.1.15', platform: 'MacIntel', maxTouchPoints: 0, hardwareConcurrency: 10 },
    null
  );
  assert.equal(pPreGl.profile, 'high-desktop');

  // urlQuality / urlTier 上書きを尊重する
  const pOverride = webgl.detectDeviceProfile(
    desktopWin,
    { userAgent: 'Mozilla/5.0 (Windows NT 10.0) Chrome/135.0', deviceMemory: 16, hardwareConcurrency: 16 },
    createMockWebGL2SrcOffset({ maxTextureSize: 16384, renderer: 'NVIDIA RTX 4090' }),
    { urlQuality: 'low-desktop', urlTier: '0' }
  );
  assert.equal(pOverride.profile, 'low-desktop');
  assert.equal(pOverride.recommendedTier, 0);
});

// ===========================================================================
// 4. drs.js 拡張検証（allowCacheOnDesktop / allowCap30OnDesktop / maxTier / initialTier / setManualPreset）
// ===========================================================================

test('drs.createDrsController: allowCacheOnDesktop=true と allowCap30OnDesktop=true で Desktop 学習キャッシュ・30fps 防衛が動作する', () => {
  const stDefault = createMemoryStorage();
  const deskDefault = drs.createDrsController({
    isMobile: false,
    desktopTierDemote: true,
    storage: stDefault,
    storageKey: 'desk-default-v1',
    ua: 'UA-DESK',
    initialSkipFrames: 0,
    resizeSkipFrames: 0,
  });
  // 既定（allowCap30OnDesktop=false, allowCacheOnDesktop=false）では T0(0.70) まで降格しても perfCap30 にならずキャッシュ保存もしない
  for (let step = 0; step < 6; step++) {
    for (let f = 0; f < 8; f++) deskDefault.updateAdaptive(45);
  }
  assert.equal(deskDefault.getState().tier, 0);
  assert.equal(deskDefault.getState().renderScale, 0.70);
  assert.equal(deskDefault.getState().perfCap30, false, '既定 Desktop は perfCap30 未発動');
  assert.equal(deskDefault.saveCache(), false, '既定 Desktop はキャッシュ保存しない');
  assert.equal(stDefault.counts.set, 0);

  // allowCacheOnDesktop=true + allowCap30OnDesktop=true の Desktop
  const stEnabled = createMemoryStorage();
  const deskOpt = drs.createDrsController({
    isMobile: false,
    desktopTierDemote: true,
    allowCacheOnDesktop: true,
    allowCap30OnDesktop: true,
    storage: stEnabled,
    storageKey: 'desk-opt-v1',
    ua: 'UA-DESK',
    initialSkipFrames: 0,
    resizeSkipFrames: 0,
  });
  for (let step = 0; step < 5; step++) {
    for (let f = 0; f < 8; f++) deskOpt.updateAdaptive(45);
  }
  assert.equal(deskOpt.getState().tier, 0);
  assert.equal(deskOpt.getState().perfCap30, true, 'allowCap30OnDesktop=true で Desktop も perfCap30 発動');
  assert.equal(deskOpt.saveCache(), true, 'allowCacheOnDesktop=true で Desktop もキャッシュ保存');
  assert.equal(stEnabled.map.has('desk-opt-v1'), true);

  // 別コントローラで学習キャッシュが復元されること
  const deskRestored = drs.createDrsController({
    isMobile: false,
    desktopTierDemote: true,
    allowCacheOnDesktop: true,
    allowCap30OnDesktop: true,
    storage: stEnabled,
    storageKey: 'desk-opt-v1',
    ua: 'UA-DESK',
    initialSkipFrames: 0,
    resizeSkipFrames: 0,
  });
  const initSt = deskRestored.initFromCache();
  assert.equal(initSt.tier, 0);
  assert.equal(initSt.renderScale, 0.70);
  assert.equal(initSt.perfCap30, true);

  // allowCap30OnDesktop=true の Desktop でも updateCap30Recovery 60F 良フレームで perfCap30 から復帰できること
  for (let i = 0; i < 59; i++) {
    assert.equal(deskRestored.updateCap30Recovery(33.0, { drawWorkMs: 8.0 }), false);
  }
  assert.equal(deskRestored.updateCap30Recovery(33.0, { drawWorkMs: 8.0 }), true);
  assert.equal(deskRestored.getState().perfCap30, false);
});

test('drs.createDrsController: maxTier / initialTier による T1 スタート・上限 T1 運用と T1 スタート→T2 昇格運用', () => {
  // 1) low-desktop 型: maxTier=1（initialTier 省略 → T1 スタート、昇格上限も T1）
  const lowDesk = drs.createDrsController({
    isMobile: false,
    desktopTierDemote: true,
    maxTier: 1,
    initialSkipFrames: 0,
    resizeSkipFrames: 0,
    storageEnabled: false,
  });
  assert.equal(lowDesk.getState().tier, 1, 'maxTier=1 時は初期ティアが T1 であること');
  assert.equal(lowDesk.getState().renderScale, 0.88);

  // どれだけ高速フレームを流しても T2 には昇格しない
  for (let i = 0; i < 120; i++) lowDesk.updateAdaptive(8.0);
  assert.equal(lowDesk.getState().tier, 1, 'maxTier=1 の上限を超えないこと');
  assert.equal(lowDesk.getState().renderScale, 0.88);

  // 低速フレームで T1(0.78) -> T0(0.70) へ降格し、再び高速フレームで T1(0.88) まで復帰（T2 には行かない）
  for (let step = 0; step < 2; step++) {
    for (let f = 0; f < 8; f++) lowDesk.updateAdaptive(45);
  }
  assert.equal(lowDesk.getState().tier, 0);
  assert.equal(lowDesk.getState().renderScale, 0.70);

  for (let i = 0; i < 300; i++) lowDesk.updateAdaptive(8.0);
  assert.equal(lowDesk.getState().tier, 1, 'T0 から T1 まで自動復帰し T2 には上がらない');
  assert.equal(lowDesk.getState().renderScale, 0.88);

  // 2) maxTier=2（または Infinity）かつ initialTier=1: T1 スタートで余裕があれば T2 へ昇格できる
  const growDesk = drs.createDrsController({
    isMobile: false,
    maxTier: 2,
    initialTier: 1,
    initialSkipFrames: 0,
    resizeSkipFrames: 0,
    storageEnabled: false,
  });
  assert.equal(growDesk.getState().tier, 1);
  for (let i = 0; i < 30; i++) growDesk.updateAdaptive(8.0);
  assert.equal(growDesk.getState().tier, 2, 'maxTier=2, initialTier=1 は高速時に T2 へ昇格できる');
  assert.equal(growDesk.getState().renderScale, 1.00);

  // 3) initialTier が maxTier を超えて指定されても maxTier でクランプされる
  const clamped = drs.createDrsController({
    isMobile: false,
    maxTier: 1,
    initialTier: 2,
    storageEnabled: false,
  });
  assert.equal(clamped.getState().tier, 1);
});

test('drs.createDrsController: setManualPreset / getManualPreset で手動固定（自動降格・昇格・キャッシュ上書き抑止）と自動再開を制御できる', () => {
  const st = createMemoryStorage();
  const ctrl = drs.createDrsController({
    isMobile: true,
    storage: st,
    storageEnabled: true,
    storageKey: 'manual-preset-v1',
    ua: 'UA-MOB',
    initialSkipFrames: 0,
    resizeSkipFrames: 0,
    perfSaveStableFrames: 5,
  });

  // 初期状態は手動プリセットなし
  assert.equal(ctrl.getManualPreset(), null);
  assert.equal(ctrl.getState().manualLocked, false);

  // まず自動モードで T2(0.88) へ降格させ学習キャッシュへ保存しておく
  for (let f = 0; f < 8; f++) ctrl.updateAdaptive(45);
  assert.equal(ctrl.getState().tier, 2);
  assert.equal(ctrl.getState().renderScale, 0.88);
  assert.equal(ctrl.saveCache(), true);
  const cachedBefore = st.map.get('manual-preset-v1');
  const setCountBefore = st.counts.set;

  // 手動画質プリセット（軽量: T0, scale 0.70, cap30: true, locked: true）を適用
  ctrl.consumeDirty();
  const mState = ctrl.setManualPreset({ tier: 0, scale: 0.70, cap30: true, locked: true });
  assert.equal(mState.tier, 0);
  assert.equal(mState.renderScale, 0.70);
  assert.equal(mState.perfCap30, true);
  assert.equal(mState.manualLocked, true);
  assert.equal(mState.qualityDirty, true);
  assert.equal(mState.sizeDirty, true);
  assert.deepEqual(ctrl.getManualPreset(), { tier: 0, scale: 0.70, cap30: true, locked: true });

  // 手動固定中は低速・高速フレーム・待機昇格・cap30 復帰・saveCache いずれも効かずキャッシュも上書きされない
  for (let i = 0; i < 80; i++) {
    const rFast = ctrl.updateAdaptive(8.0);
    assert.equal(rFast.changed, false);
    assert.equal(ctrl.updateCap30Recovery(16.0, { drawWorkMs: 4.0 }), false);
  }
  assert.equal(ctrl.tryIdleStepUp(999999, { force: true }), false);
  assert.equal(ctrl.saveCache(), false);
  assert.equal(ctrl.getState().tier, 0);
  assert.equal(ctrl.getState().renderScale, 0.70);
  assert.equal(ctrl.getState().perfCap30, true);
  assert.equal(st.counts.set, setCountBefore, '手動固定中はキャッシュを一切上書きしない');
  assert.equal(st.map.get('manual-preset-v1'), cachedBefore);

  // 高画質（T2, 1.00, cap30: false, locked: true）へ切替えて低速フレーム連打しても降格しない
  ctrl.setManualPreset({ tier: 2, scale: 1.00, cap30: false, locked: true });
  for (let i = 0; i < 40; i++) {
    const rSlow = ctrl.updateAdaptive(60.0);
    assert.equal(rSlow.changed, false);
    assert.equal(rSlow.dropped, false);
  }
  assert.equal(ctrl.getState().tier, 2);
  assert.equal(ctrl.getState().renderScale, 1.00);
  assert.equal(ctrl.getState().perfCap30, false);

  // setManualPreset(null) で自動解除 → 自動 DRS 降格・昇格・キャッシュ保存が再開する
  const autoState = ctrl.setManualPreset(null);
  assert.equal(ctrl.getManualPreset(), null);
  assert.equal(autoState.manualLocked, false);
  assert.equal(autoState.tierLocked, false);
  assert.equal(autoState.scaleLocked, false);

  for (let f = 0; f < 8; f++) ctrl.updateAdaptive(45);
  assert.equal(ctrl.getState().tier, 2);
  assert.equal(ctrl.getState().renderScale, 0.88, '解除後は自動 DRS による降格が再開すること');

  for (let i = 0; i < 60; i++) ctrl.updateAdaptive(10.0);
  assert.equal(ctrl.getState().tier, 2);
  assert.equal(ctrl.getState().renderScale, 1.00, '解除後は自動 DRS による昇格も再開すること');
  assert.ok(st.counts.set > setCountBefore, '解除後は安定フレームでキャッシュ保存も再開すること');
});
