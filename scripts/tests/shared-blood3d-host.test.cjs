'use strict';

// Blood 3D 共通ホスト基盤（site-src/_shared/blood3d-host/）のオフライン回帰テスト。
// 全 JS モジュールを直接 require() し、さらにブラウザ仮想環境連結ロードと build_single.py 実実行を検証する。

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const { execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..', '..');
const HOST_DIR = path.join(ROOT, 'site-src', '_shared', 'blood3d-host');
const BUILD_SCRIPT = path.join(HOST_DIR, 'build_single.py');

const MODULE_REL_PATHS = [
  'drs.js',
  'webgl-bridge.js',
  'audio-bridge.js',
  'diag-hud.js',
  'optional/gyro-bridge.js',
];

const drs = require(path.join(HOST_DIR, 'drs.js'));
const webgl = require(path.join(HOST_DIR, 'webgl-bridge.js'));
const audio = require(path.join(HOST_DIR, 'audio-bridge.js'));
const diag = require(path.join(HOST_DIR, 'diag-hud.js'));
const gyro = require(path.join(HOST_DIR, 'optional', 'gyro-bridge.js'));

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
    totalCalls() {
      return counts.get + counts.set + counts.remove;
    },
  };
}

function createZeroTouchStorage() {
  const counts = { get: 0, set: 0, remove: 0 };
  return {
    counts,
    getItem() {
      counts.get++;
      throw new Error('storageEnabled=false のときは getItem されてはいけない');
    },
    setItem() {
      counts.set++;
      throw new Error('storageEnabled=false のときは setItem されてはいけない');
    },
    removeItem() {
      counts.remove++;
      throw new Error('storageEnabled=false のときは removeItem されてはいけない');
    },
  };
}

function writeCString(u8, offset, str) {
  const buf = Buffer.from(str, 'utf8');
  u8.set(buf, offset);
  return buf.length;
}

function createMockWebGL2(opts) {
  const o = opts || {};
  const calls = [];
  let seq = 1;
  let boundFbo = null;
  let boundReadFbo = null;
  let boundDrawFbo = null;
  const fboAttachments = new Map();
  const rbMeta = new Map();
  const texMeta = new Map();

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
    TEXTURE0: 0x84C0,
    TEXTURE_2D: 0x0DE1,
    TEXTURE_MIN_FILTER: 0x2801,
    TEXTURE_MAG_FILTER: 0x2800,
    TEXTURE_WRAP_S: 0x2802,
    TEXTURE_WRAP_T: 0x2803,
    NEAREST: 0x2600,
    LINEAR: 0x2601,
    LINEAR_MIPMAP_LINEAR: 0x2703,
    REPEAT: 0x2901,
    CLAMP_TO_EDGE: 0x812F,
    UNPACK_ALIGNMENT: 0x0CF5,
    ARRAY_BUFFER: 0x8892,
    ELEMENT_ARRAY_BUFFER: 0x8893,
    STATIC_DRAW: 0x88E4,
    TRIANGLES: 0x0004,
    UNSIGNED_INT: 0x1405,
    UNSIGNED_SHORT: 0x1403,
    UNSIGNED_BYTE: 0x1401,
    HALF_FLOAT: 0x140B,
    UNSIGNED_INT_10F_11F_11F_REV: 0x8C3B,
    RGB: 0x1907,
    RGBA: 0x1908,
    RGBA8: 0x8058,
    RGBA16F: 0x881A,
    RGBA32F: 0x8814,
    R11F_G11F_B10F: 0x8C3A,
    DEPTH_COMPONENT: 0x1902,
    DEPTH_COMPONENT16: 0x81A5,
    DEPTH_COMPONENT24: 0x81A6,
    FRAMEBUFFER: 0x8D40,
    READ_FRAMEBUFFER: 0x8CA8,
    DRAW_FRAMEBUFFER: 0x8CA9,
    RENDERBUFFER: 0x8D41,
    COLOR_ATTACHMENT0: 0x8CE0,
    DEPTH_ATTACHMENT: 0x8D00,
    FRAMEBUFFER_COMPLETE: 0x8CD5,
    FRAMEBUFFER_INCOMPLETE_ATTACHMENT: 0x8CD6,
    NONE: 0,
    COLOR_BUFFER_BIT: 0x4000,
    DEPTH_BUFFER_BIT: 0x0100,
    DEPTH_TEST: 0x0B71,
    LEQUAL: 0x0203,
    BLEND: 0x0BE2,
    SRC_ALPHA: 0x0302,
    ONE_MINUS_SRC_ALPHA: 0x0303,
    ONE: 1,
    CULL_FACE: 0x0B44,
    BACK: 0x0405,
    FRONT: 0x0404,
    MAX_SAMPLES: 0x8D57,
    MAX_TEXTURE_SIZE: 0x0D33,
    drawingBufferWidth: 640,
    drawingBufferHeight: 360,
  };

  let boundTex = null;
  let boundRb = null;
  const extensions = Object.assign(
    {
      EXT_color_buffer_float: {},
      EXT_color_buffer_half_float: {},
      OES_texture_float_linear: {},
      OES_texture_half_float_linear: {},
      EXT_texture_filter_anisotropic: {
        MAX_TEXTURE_MAX_ANISOTROPY_EXT: 0x84FF,
        TEXTURE_MAX_ANISOTROPY_EXT: 0x84FE,
      },
    },
    o.extensions || {}
  );
  const activeUniforms = Array.isArray(o.activeUniforms) ? o.activeUniforms : [];
  const maxSamplesVal = o.maxSamples !== undefined ? o.maxSamples : 4;
  const maxAnisoVal = o.maxAniso !== undefined ? o.maxAniso : 8;

  const gl = Object.assign({}, GL, {
    _calls: calls,
    isContextLost() { return !!o.lost; },
    getExtension(name) { return extensions[name] || null; },
    getParameter(p) {
      if (p === GL.MAX_SAMPLES) return maxSamplesVal;
      if (p === GL.MAX_TEXTURE_SIZE) return 4096;
      if (p === 0x84FF) return maxAnisoVal;
      return 0;
    },
    createVertexArray() { return { kind: 'vao', id: seq++ }; },
    bindVertexArray(v) { calls.push(['bindVertexArray', v]); },
    deleteVertexArray(v) { calls.push(['deleteVertexArray', v]); },
    createBuffer() { return { kind: 'buf', id: seq++ }; },
    bindBuffer(t, b) { calls.push(['bindBuffer', t, b]); },
    bufferData(t, d, u) { calls.push(['bufferData', t, d.length, u]); },
    deleteBuffer(b) { calls.push(['deleteBuffer', b]); },
    enableVertexAttribArray(i) { calls.push(['enableVertexAttribArray', i]); },
    vertexAttribPointer(i, s, ty, norm, str, off) { calls.push(['vertexAttribPointer', i, s, ty, norm, str, off]); },
    createShader(type) { return { kind: 'sh', type, id: seq++ }; },
    shaderSource(sh, src) { sh.src = src; },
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
    uniform1fv(loc, arr) { calls.push(['uniform1fv', loc.name, Array.from(arr)]); },
    uniform2fv(loc, arr) { calls.push(['uniform2fv', loc.name, Array.from(arr)]); },
    uniform3fv(loc, arr) { calls.push(['uniform3fv', loc.name, Array.from(arr)]); },
    uniform4fv(loc, arr) { calls.push(['uniform4fv', loc.name, Array.from(arr)]); },
    uniformMatrix3fv(loc, tr, arr) { calls.push(['uniformMatrix3fv', loc.name, tr, Array.from(arr)]); },
    uniformMatrix4fv(loc, tr, arr) { calls.push(['uniformMatrix4fv', loc.name, tr, Array.from(arr)]); },
    activeTexture(u) { calls.push(['activeTexture', u]); },
    createTexture() {
      const t = { kind: 'tex', id: seq++ };
      texMeta.set(t, {});
      return t;
    },
    bindTexture(target, t) {
      boundTex = t;
      calls.push(['bindTexture', target, t]);
    },
    deleteTexture(t) { calls.push(['deleteTexture', t]); },
    pixelStorei(p, v) { calls.push(['pixelStorei', p, v]); },
    texImage2D(target, lvl, ifmt, w, h, border, fmt, type) {
      if (boundTex) texMeta.set(boundTex, { ifmt, w, h, fmt, type });
      calls.push(['texImage2D', ifmt, w, h, fmt, type]);
    },
    texSubImage2D(target, lvl, x, y, w, h, fmt, type) {
      calls.push(['texSubImage2D', x, y, w, h, fmt, type]);
    },
    texParameteri(t, p, v) { calls.push(['texParameteri', p, v]); },
    texParameterf(t, p, v) { calls.push(['texParameterf', p, v]); },
    generateMipmap(t) { calls.push(['generateMipmap', t]); },
    createFramebuffer() {
      const f = { kind: 'fbo', id: seq++ };
      fboAttachments.set(f, { color: null, depth: null });
      return f;
    },
    bindFramebuffer(target, f) {
      if (target === GL.FRAMEBUFFER) {
        boundFbo = f;
        boundReadFbo = f;
        boundDrawFbo = f;
      } else if (target === GL.READ_FRAMEBUFFER) {
        boundReadFbo = f;
      } else if (target === GL.DRAW_FRAMEBUFFER) {
        boundDrawFbo = f;
      }
      calls.push(['bindFramebuffer', target, f]);
    },
    deleteFramebuffer(f) { calls.push(['deleteFramebuffer', f]); },
    createRenderbuffer() {
      const r = { kind: 'rb', id: seq++ };
      rbMeta.set(r, {});
      return r;
    },
    bindRenderbuffer(target, r) {
      boundRb = r;
      calls.push(['bindRenderbuffer', target, r]);
    },
    deleteRenderbuffer(r) { calls.push(['deleteRenderbuffer', r]); },
    renderbufferStorageMultisample(target, samples, ifmt, w, h) {
      if (boundRb) rbMeta.set(boundRb, { samples, ifmt, w, h });
      calls.push(['renderbufferStorageMultisample', samples, ifmt, w, h]);
    },
    framebufferTexture2D(target, att, texTarget, tex) {
      const st = fboAttachments.get(boundFbo);
      if (st) {
        if (att === GL.COLOR_ATTACHMENT0) st.color = tex ? { kind: 'tex', meta: texMeta.get(tex) } : null;
        if (att === GL.DEPTH_ATTACHMENT) st.depth = tex ? { kind: 'tex', meta: texMeta.get(tex) } : null;
      }
      calls.push(['framebufferTexture2D', att, tex]);
    },
    framebufferRenderbuffer(target, att, rbTarget, rb) {
      const st = fboAttachments.get(boundFbo);
      if (st) {
        if (att === GL.COLOR_ATTACHMENT0) st.color = rb ? { kind: 'rb', meta: rbMeta.get(rb) } : null;
        if (att === GL.DEPTH_ATTACHMENT) st.depth = rb ? { kind: 'rb', meta: rbMeta.get(rb) } : null;
      }
      calls.push(['framebufferRenderbuffer', att, rb]);
    },
    drawBuffers(list) { calls.push(['drawBuffers', list]); },
    readBuffer(mode) { calls.push(['readBuffer', mode]); },
    checkFramebufferStatus() {
      const st = fboAttachments.get(boundFbo) || { color: null, depth: null };
      if (typeof o.checkFramebufferStatus === 'function') {
        return o.checkFramebufferStatus(st, GL);
      }
      return GL.FRAMEBUFFER_COMPLETE;
    },
    viewport(x, y, w, h) { calls.push(['viewport', x, y, w, h]); },
    clearColor(r, g, b, a) { calls.push(['clearColor', r, g, b, a]); },
    clearDepth(d) { calls.push(['clearDepth', d]); },
    clear(mask) { calls.push(['clear', mask]); },
    blitFramebuffer(sx0, sy0, sx1, sy1, dx0, dy0, dx1, dy1, mask, filter) {
      calls.push(['blitFramebuffer', sx1, sy1, dx1, dy1, mask, filter, boundReadFbo, boundDrawFbo]);
    },
    invalidateFramebuffer(target, atts) {
      calls.push(['invalidateFramebuffer', target, Array.from(atts)]);
    },
    enable(cap) { calls.push(['enable', cap]); },
    disable(cap) { calls.push(['disable', cap]); },
    depthFunc(fn) { calls.push(['depthFunc', fn]); },
    depthMask(flag) { calls.push(['depthMask', flag]); },
    blendFunc(s, d) { calls.push(['blendFunc', s, d]); },
    cullFace(mode) { calls.push(['cullFace', mode]); },
    drawElements(mode, count, type, offset) { calls.push(['drawElements', mode, count, type, offset]); },
    drawElementsInstanced(mode, count, type, offset, ic) { calls.push(['drawElementsInstanced', mode, count, type, offset, ic]); },
    drawArrays(mode, first, count) { calls.push(['drawArrays', mode, first, count]); },
  });

  return gl;
}

function createMockAudioContextClass(opts) {
  const o = opts || {};
  const instances = [];

  function makeNode(name) {
    const connections = [];
    const disconnections = [];
    const paramOps = [];
    const makeParam = (init) => ({
      value: init,
      setTargetAtTime(v, t, tc) {
        this.value = v;
        paramOps.push(['setTargetAtTime', v, t, tc]);
      },
      setValueAtTime(v, t) {
        this.value = v;
        paramOps.push(['setValueAtTime', v, t]);
      },
      exponentialRampToValueAtTime(v, t) {
        this.value = v;
        paramOps.push(['exponentialRampToValueAtTime', v, t]);
      },
    });
    return {
      _name: name,
      _connections: connections,
      _disconnections: disconnections,
      _paramOps: paramOps,
      gain: makeParam(1),
      pan: makeParam(0),
      threshold: makeParam(0),
      knee: makeParam(0),
      ratio: makeParam(1),
      attack: makeParam(0),
      release: makeParam(0),
      playbackRate: makeParam(1),
      frequency: makeParam(440),
      buffer: null,
      loop: false,
      fftSize: 256,
      connect(dest) {
        connections.push(dest);
        return dest;
      },
      disconnect(dest) {
        disconnections.push(dest === undefined ? null : dest);
      },
      start(when) {
        this._startedAt = when === undefined ? 0 : when;
      },
      stop(when) {
        this._stoppedAt = when === undefined ? 0 : when;
      },
      getFloatTimeDomainData(buf) {
        if (typeof o.fillAnalyser === 'function') o.fillAnalyser(buf);
      },
    };
  }

  class MockAudioContext {
    constructor(ctorOpts) {
      this.ctorOpts = ctorOpts || {};
      this.state = o.initialState || 'running';
      this.currentTime = 0;
      this.destination = { _name: 'destination' };
      this.resumeCalls = 0;
      this.suspendCalls = 0;
      this.closeCalls = 0;
      this.nodes = [];
      this.sources = [];
      instances.push(this);
    }
    _track(node) {
      this.nodes.push(node);
      return node;
    }
    createGain() { return this._track(makeNode('gain')); }
    createConvolver() { return this._track(makeNode('convolver')); }
    createDynamicsCompressor() { return this._track(makeNode('compressor')); }
    createAnalyser() { return this._track(makeNode('analyser')); }
    createStereoPanner() { return this._track(makeNode('panner')); }
    createOscillator() { return this._track(makeNode('oscillator')); }
    createBufferSource() {
      const s = this._track(makeNode('bufferSource'));
      this.sources.push(s);
      return s;
    }
    createBuffer(ch, frames, sr) {
      const data = Array.from({ length: ch }, () => new Float32Array(frames));
      return {
        numberOfChannels: ch,
        length: frames,
        sampleRate: sr,
        getChannelData(i) { return data[i]; },
      };
    }
    resume() {
      this.resumeCalls++;
      if (typeof o.onResume === 'function') {
        return o.onResume(this);
      }
      this.state = 'running';
      return Promise.resolve();
    }
    suspend() {
      this.suspendCalls++;
      this.state = 'suspended';
      return Promise.resolve();
    }
    close() {
      this.closeCalls++;
      this.state = 'closed';
      return Promise.resolve();
    }
  }

  return { MockAudioContext, instances };
}

// ===========================================================================
// 1. 共通構造・ブラウザ仮想環境ロード検証
// ===========================================================================

test('共通構造: 全 5 JS モジュールに </script が含まれないこと', () => {
  for (const rel of MODULE_REL_PATHS) {
    const abs = path.join(HOST_DIR, rel);
    const src = fs.readFileSync(abs, 'utf8');
    assert.equal(
      /<\/script/i.test(src),
      false,
      rel + ' に </script が含まれていないこと'
    );
  }
});

test('共通構造: ブラウザ仮想環境（vm）で順序連結ロードすると globalThis.Blood3DHost.{drs,webgl,audio,diag,gyro} が全て揃う', () => {
  const combined = MODULE_REL_PATHS
    .map((rel) => fs.readFileSync(path.join(HOST_DIR, rel), 'utf8'))
    .join('\n;\n');
  const sandbox = {
    console,
    setTimeout,
    clearTimeout,
    URL,
    TextDecoder,
    Float32Array,
    Uint8Array,
    Uint32Array,
    Map,
    Set,
    Promise,
  };
  sandbox.globalThis = sandbox;
  sandbox.window = sandbox;
  const ctx = vm.createContext(sandbox);
  vm.runInContext(combined, ctx);

  assert.ok(ctx.Blood3DHost && typeof ctx.Blood3DHost === 'object');
  for (const ns of ['drs', 'webgl', 'audio', 'diag', 'gyro']) {
    assert.ok(
      ctx.Blood3DHost[ns] && typeof ctx.Blood3DHost[ns] === 'object',
      'Blood3DHost.' + ns + ' が登録されていること'
    );
  }
  assert.equal(typeof ctx.Blood3DHost.drs.createDrsController, 'function');
  assert.equal(typeof ctx.Blood3DHost.webgl.createWebGLBridge, 'function');
  assert.equal(typeof ctx.Blood3DHost.webgl.shouldIgnoreCanvasPointerDown, 'function');
  assert.equal(typeof ctx.Blood3DHost.webgl.attachCanvasInputGuard, 'function');
  assert.equal(typeof ctx.Blood3DHost.webgl.createHoldRepeatController, 'function');
  assert.equal(typeof ctx.Blood3DHost.audio.createAudioBridge, 'function');
  assert.equal(typeof ctx.Blood3DHost.diag.createDiagHud, 'function');
  assert.equal(typeof ctx.Blood3DHost.gyro.createGyroBridge, 'function');
});

// ===========================================================================
// 2. drs.js 検証
// ===========================================================================

test('drs.computeFrameCapIntervalMs: 30/60/90/120Hz × want30 全境界値と 28.0ms 閾値', () => {
  // want30 = true
  assert.equal(drs.computeFrameCapIntervalMs(8.33, true), 28.0, '120Hz want30 -> 28.0');
  assert.equal(drs.computeFrameCapIntervalMs(11.11, true), 28.0, '90Hz want30 -> 28.0');
  assert.equal(drs.computeFrameCapIntervalMs(16.67, true), 28.0, '60Hz want30 -> 28.0');
  assert.equal(drs.computeFrameCapIntervalMs(28.0, true), 28.0, 'ちょうど 28.0ms want30 -> 28.0');
  assert.equal(drs.computeFrameCapIntervalMs(28.01, true), 0, '28.0ms 超 want30 -> 0');
  assert.equal(drs.computeFrameCapIntervalMs(33.33, true), 0, '30Hz want30 -> 0（二重間引き防止）');

  // want30 = false
  assert.equal(drs.computeFrameCapIntervalMs(8.33, false), 14.0, '120Hz want60 -> 14.0');
  assert.equal(drs.computeFrameCapIntervalMs(11.11, false), 14.0, '90Hz want60 -> 14.0');
  assert.equal(drs.computeFrameCapIntervalMs(13.5, false), 14.0, 'ちょうど 13.5ms want60 -> 14.0');
  assert.equal(drs.computeFrameCapIntervalMs(13.51, false), 0, '13.5ms 超 want60 -> 0');
  assert.equal(drs.computeFrameCapIntervalMs(16.67, false), 0, '60Hz want60 -> 0');
  assert.equal(drs.computeFrameCapIntervalMs(33.33, false), 0, '30Hz want60 -> 0');
});

test('drs.updateDisplayInterval: 単発ジッタ耐性・EMA 収束・異常値拒否・[6.5, 22.0] クランプ', () => {
  // 異常値は完全に無視される
  for (const bad of [33.3, 25.0, 20.01, 3.99, 0, -5, NaN, Infinity]) {
    const out = drs.updateDisplayInterval(16.67, bad);
    assert.equal(out, 16.67, '異常値拒否: ' + bad);
  }

  // 単発 10ms / 12ms ジッタでも 13.5ms を割らない
  assert.ok(drs.updateDisplayInterval(16.67, 10.0) > 13.5);
  assert.ok(drs.updateDisplayInterval(16.67, 12.0) > 13.5);

  // 90Hz 連続で収束
  let cur = 16.67;
  for (let i = 0; i < 60; i++) cur = drs.updateDisplayInterval(cur, 11.11);
  assert.ok(Math.abs(cur - 11.11) < 0.05, '90Hz 収束: ' + cur);

  // 120Hz 連続で収束し、その後の 33.3ms 異常値で汚染されない
  cur = 16.67;
  for (let i = 0; i < 60; i++) cur = drs.updateDisplayInterval(cur, 8.33);
  assert.ok(Math.abs(cur - 8.33) < 0.05, '120Hz 収束: ' + cur);
  assert.equal(drs.updateDisplayInterval(cur, 33.3), cur);

  // 下限クランプ 6.5ms・上限クランプ 22.0ms
  cur = 16.67;
  for (let i = 0; i < 80; i++) cur = drs.updateDisplayInterval(cur, 4.0);
  assert.equal(cur, 6.5);
  assert.equal(drs.updateDisplayInterval(30.0, 33.3), 22.0);
});

test('drs.shouldDebounceSyncSize: 幅不変かつ小高さ変化のみデバウンスする', () => {
  assert.equal(drs.shouldDebounceSyncSize(390, 740, 390, 800), true, 'URL バー伸縮（60px）');
  assert.equal(drs.shouldDebounceSyncSize(390, 740, 390, 740), false, '差分 0');
  assert.equal(drs.shouldDebounceSyncSize(390, 740, 390, 860), false, 'ちょうど 120px は非デバウンス');
  assert.equal(drs.shouldDebounceSyncSize(390, 740, 390, 859), true, '119px はデバウンス');
  assert.equal(drs.shouldDebounceSyncSize(390, 740, 844, 780), false, '幅変化（画面回転等）');
  assert.equal(drs.shouldDebounceSyncSize(390, 740, 390, 790, 40), false, 'カスタム閾値 40px 超過');
  assert.equal(drs.shouldDebounceSyncSize(0, 740, 0, 760), false, '0 以下は無効');
});

test('drs.loadPerfProfile / savePerfProfile / clearPerfProfile: UA・TTL・未来 ts・範囲外・legacyKeys・storageEnabled:false', () => {
  const DAY = 24 * 60 * 60 * 1000;
  const now = 1_800_000_000_000;
  const key = 'test-perf-v3';
  const legacyKeys = ['test-perf-v1', 'test-perf-v2'];
  const tiers = [
    { tier: 2, scaleMin: 0.88, scaleMax: 1.00, isStrongLimit: false },
    { tier: 1, scaleMin: 0.78, scaleMax: 0.88, isStrongLimit: false },
    { tier: 0, scaleMin: 0.65, scaleMax: 0.78, isStrongLimit: true, strongScaleMax: 0.72 },
  ];
  const baseOpts = {
    key,
    version: 3,
    ua: 'UA-CUR',
    now,
    legacyKeys,
    tiers,
    minScale: 0.65,
    maxScale: 1.0,
  };

  // 保存と復元＋legacyKeys 自動掃除
  const st = createMemoryStorage({ 'test-perf-v1': 'old1', 'test-perf-v2': 'old2' });
  assert.equal(drs.savePerfProfile(st, baseOpts, { tier: 1, scale: 0.85, cap30: false }), true);
  assert.equal(st.map.has('test-perf-v1'), false, 'save 時に legacyKeys を掃除');
  assert.equal(st.map.has('test-perf-v2'), false);
  assert.deepEqual(drs.loadPerfProfile(st, baseOpts), { tier: 1, scale: 0.85, cap30: false });

  // load 時も legacyKeys を掃除
  st.map.set('test-perf-v1', 'readded');
  assert.deepEqual(drs.loadPerfProfile(st, baseOpts), { tier: 1, scale: 0.85, cap30: false });
  assert.equal(st.map.has('test-perf-v1'), false);

  // UA 不一致は拒否＋削除
  assert.equal(drs.loadPerfProfile(st, { ...baseOpts, ua: 'UA-OTHER' }), null);
  assert.equal(st.map.has(key), false);

  // 通常 7 日 TTL 境界
  drs.savePerfProfile(st, { ...baseOpts, now: now - (7 * DAY - 1000) }, { tier: 1, scale: 0.85, cap30: false });
  assert.ok(drs.loadPerfProfile(st, baseOpts) !== null);
  drs.savePerfProfile(st, { ...baseOpts, now: now - (7 * DAY + 1) }, { tier: 1, scale: 0.85, cap30: false });
  assert.equal(drs.loadPerfProfile(st, baseOpts), null);
  assert.equal(st.map.has(key), false);

  // 強制限 24h TTL（cap30=true および strong tier かつ scale<=0.72）
  drs.savePerfProfile(st, { ...baseOpts, now: now - (DAY + 1) }, { tier: 0, scale: 0.78, cap30: true });
  assert.equal(drs.loadPerfProfile(st, baseOpts), null);
  drs.savePerfProfile(st, { ...baseOpts, now: now - (DAY - 1000) }, { tier: 0, scale: 0.78, cap30: true });
  assert.deepEqual(drs.loadPerfProfile(st, baseOpts), { tier: 0, scale: 0.78, cap30: true });

  drs.savePerfProfile(st, { ...baseOpts, now: now - (DAY + 1) }, { tier: 0, scale: 0.70, cap30: false });
  assert.equal(drs.loadPerfProfile(st, baseOpts), null);
  // tier 0 でも scale > 0.72 かつ cap30=false なら通常 7 日 TTL
  drs.savePerfProfile(st, { ...baseOpts, now: now - (2 * DAY) }, { tier: 0, scale: 0.76, cap30: false });
  assert.deepEqual(drs.loadPerfProfile(st, baseOpts), { tier: 0, scale: 0.76, cap30: false });

  // 未来 ts（now + 60000ms 超）拒否
  drs.savePerfProfile(st, { ...baseOpts, now: now + 60001 }, { tier: 1, scale: 0.85, cap30: false });
  assert.equal(drs.loadPerfProfile(st, baseOpts), null);
  assert.equal(st.map.has(key), false);

  // 範囲外 tier / scale 拒否
  st.map.set(key, JSON.stringify({ v: 3, tier: 9, scale: 0.85, cap30: false, ua: 'UA-CUR', ts: now }));
  assert.equal(drs.loadPerfProfile(st, baseOpts), null);
  st.map.set(key, JSON.stringify({ v: 3, tier: 1, scale: 0.50, cap30: false, ua: 'UA-CUR', ts: now }));
  assert.equal(drs.loadPerfProfile(st, baseOpts), null);

  // clearPerfProfile
  st.map.set(key, 'x');
  st.map.set('test-perf-v2', 'y');
  assert.equal(drs.clearPerfProfile(st, baseOpts), true);
  assert.equal(st.map.size, 0);

  // storageEnabled: false では storage へのゼロアクセス
  const zeroSt = createZeroTouchStorage();
  assert.equal(drs.loadPerfProfile(zeroSt, { ...baseOpts, storageEnabled: false }), null);
  assert.equal(drs.savePerfProfile(zeroSt, { ...baseOpts, storageEnabled: false }, { tier: 1, scale: 0.85, cap30: false }), false);
  assert.equal(drs.clearPerfProfile(zeroSt, { ...baseOpts, storageEnabled: false }), false);
  assert.deepEqual(zeroSt.counts, { get: 0, set: 0, remove: 0 });
});

test('drs.createDrsController（app18 型 4 ティア）: 降格ラダー・超重度スキップ・resting クールダウン消化・連続昇格・指数バックオフ', () => {
  const app18Tiers = [
    { tier: 0, desktopOnly: true, scaleMin: 0.65, scaleMax: 1.00, entryScale: 1.00, fastMultiplier: 1.25 },
    { tier: 1, scaleMin: 0.85, scaleMax: 1.00, entryScale: 1.00, scaleSteps: [1.00, 0.85], fastMultiplier: 1.25 },
    { tier: 2, scaleMin: 0.80, scaleMax: 1.00, entryScale: 1.00, scaleSteps: [1.00, 0.80], fastMultiplier: 1.25 },
    { tier: 3, scaleMin: 0.65, scaleMax: 1.00, entryScale: 1.00, scaleSteps: [1.00, 0.85, 0.72, 0.65], slowFloorMs: 37.5, fastMultiplier: 1.25, allowCap30: true, isStrongLimit: true },
  ];

  // 1) 超重度スキップ（6F 連続 >48ms）で tier 1 → 2 → 3 → 0.85 → 0.72 → 0.65 → perfCap30、バックオフ 30→60→120→240→480→600
  let now = 1000;
  const ctrl = drs.createDrsController({
    isMobile: true,
    tiers: app18Tiers,
    initialSkipFrames: 0,
    resizeSkipFrames: 0,
    now: () => now,
    storageEnabled: false,
  });
  assert.equal(ctrl.getState().tier, 1, 'モバイル初期は desktopOnly を除いた tier 1');

  const expectedBackoffs = [60, 120, 240, 480, 600, 600];
  const expectedStates = [
    { tier: 2, renderScale: 1.00, perfCap30: false },
    { tier: 3, renderScale: 1.00, perfCap30: false },
    { tier: 3, renderScale: 0.85, perfCap30: false },
    { tier: 3, renderScale: 0.72, perfCap30: false },
    { tier: 3, renderScale: 0.65, perfCap30: false },
    { tier: 3, renderScale: 0.65, perfCap30: true },
  ];
  for (let step = 0; step < expectedStates.length; step++) {
    for (let f = 0; f < 6; f++) {
      now += 60;
      ctrl.updateAdaptive(60, { nowMs: now });
    }
    const st = ctrl.getState();
    assert.equal(st.tier, expectedStates[step].tier, 'step ' + step + ' tier');
    assert.equal(st.renderScale, expectedStates[step].renderScale, 'step ' + step + ' scale');
    assert.equal(st.perfCap30, expectedStates[step].perfCap30, 'step ' + step + ' perfCap30');
    assert.equal(st.recoverBackoff, expectedBackoffs[step], 'step ' + step + ' backoff');
  }

  // 2) resting 中でも recoverCooldown を必ず消化する
  const cdBefore = ctrl.getState().recoverCooldown;
  assert.equal(cdBefore, 600);
  for (let i = 0; i < 600; i++) {
    ctrl.updateAdaptive(16.7, { resting: true });
  }
  assert.equal(ctrl.getState().recoverCooldown, 0, 'resting 中にクールダウン全消化');
  assert.equal(ctrl.getState().fastFrames, 0);

  // 3) 25F 高速フレームで回数制限なく連続昇格（0.65→0.72→0.85→1.00→tier2→tier1）＋昇格ごとにバックオフ半減（下限 30）
  for (let i = 0; i < 25; i++) ctrl.updateAdaptive(10.0);
  assert.equal(ctrl.getState().renderScale, 0.72);
  assert.equal(ctrl.getState().recoverBackoff, 300, '昇格で 600 -> 300 半減');
  assert.equal(ctrl.getState().recoverCooldown, 30);

  // クールダウン 30F + 高速蓄積で 0.85 → 1.00 → tier 2 → tier 1 まで連続昇格
  for (let hop = 0; hop < 4; hop++) {
    for (let i = 0; i < 30; i++) ctrl.updateAdaptive(10.0);
  }
  const finalSt = ctrl.getState();
  assert.equal(finalSt.tier, 1, '回数制限なく tier 1 まで連続昇格');
  assert.equal(finalSt.renderScale, 1.00);
  assert.equal(finalSt.recoverBackoff, 30, 'バックオフ下限 30');
});

test('drs.createDrsController（app19 型 3 ティア）: 標準降格ラダー・waitingMode バックオフ待機昇格・perfCap30 到達', () => {
  let now = 5000;
  const ctrl = drs.createDrsController({
    isMobile: true,
    // DEFAULT_TIERS（app19 型 3 ティア: tier 2 -> 1 -> 0）を使用
    initialSkipFrames: 0,
    resizeSkipFrames: 0,
    now: () => now,
    storageEnabled: false,
  });
  assert.equal(ctrl.getState().tier, 2);
  assert.equal(ctrl.getState().renderScale, 1.0);

  // 45ms（heavy, weight=3）× 8F = slowBudget 24 で 1 段ずつ降格:
  // T2(1.00) -> T2(0.88) -> T1(0.88) -> T1(0.78) -> T0(0.70) -> T0(0.70, perfCap30=true)
  const expected = [
    { tier: 2, scale: 0.88, cap30: false },
    { tier: 1, scale: 0.88, cap30: false },
    { tier: 1, scale: 0.78, cap30: false },
    { tier: 0, scale: 0.70, cap30: false },
    { tier: 0, scale: 0.70, cap30: true },
  ];
  for (const exp of expected) {
    for (let f = 0; f < 8; f++) {
      now += 45;
      ctrl.updateAdaptive(45, { nowMs: now });
    }
    const st = ctrl.getState();
    assert.equal(st.tier, exp.tier);
    assert.equal(st.renderScale, exp.scale);
    assert.equal(st.perfCap30, exp.cap30);
  }

  // waitingMode: recentDropCount>=3 なのでバックオフ最大 12000ms 未満は拒否、12000ms 経過で perfCap30 解除
  assert.equal(ctrl.tryIdleStepUp(now + 11999, { waitingMode: true }), false);
  assert.equal(ctrl.tryIdleStepUp(now + 12000, { waitingMode: true }), true);
  assert.equal(ctrl.getState().perfCap30, false, 'perfCap30 解除が最優先');
  // さらに 12000ms 経過で T0 -> T1 へ昇格
  assert.equal(ctrl.tryIdleStepUp(now + 24000, { waitingMode: true }), true);
  assert.equal(ctrl.getState().tier, 1);
});

test('drs.createDrsController: tryIdleStepUp / trackRestingIdle / enterSleep / wakeLoop / markUserInput', () => {
  let now = 1000;
  const ctrl = drs.createDrsController({
    isMobile: true,
    initialSkipFrames: 0,
    resizeSkipFrames: 0,
    idleResetMs: 3000,
    now: () => now,
    storageEnabled: false,
  });

  // T2(1.00) -> T2(0.88) へ 1 段降格させ armed=true にする
  for (let f = 0; f < 8; f++) ctrl.updateAdaptive(45, { nowMs: now });
  assert.equal(ctrl.getState().renderScale, 0.88);
  assert.equal(ctrl.getState().idleStepUpArmed, true);

  // trackRestingIdle: 3000ms 未満では昇格せず、3000ms 到達でバックオフ初期化＋1 段試し戻し
  assert.equal(ctrl.trackRestingIdle(true, 2000), false);
  assert.equal(ctrl.trackRestingIdle(true, 4999), false);
  assert.equal(ctrl.getState().renderScale, 0.88);
  assert.equal(ctrl.trackRestingIdle(true, 5000), true);
  assert.equal(ctrl.getState().renderScale, 1.00);
  assert.equal(ctrl.getState().recoverBackoff, 30);
  assert.equal(ctrl.getState().idleStepUpArmed, false);

  // enterSleep / wakeLoop / markUserInput:
  // 静止解除後に再び T2(0.88) へ降格させ、スリープ 3500ms 後に wakeLoop(false) で 1 段試し戻し
  ctrl.trackRestingIdle(false, 5500);
  for (let f = 0; f < 8; f++) ctrl.updateAdaptive(45, { nowMs: 6000 });
  assert.equal(ctrl.getState().renderScale, 0.88);
  ctrl.enterSleep(7000);
  assert.equal(ctrl.getState().loopSleeping, true);
  const w1 = ctrl.wakeLoop(false, 10500);
  assert.equal(w1.wasSleeping, true);
  assert.equal(w1.sleepIdleMs, 3500);
  assert.equal(w1.steppedUp, true);
  assert.equal(ctrl.getState().renderScale, 1.00);
  assert.equal(ctrl.getState().loopSleeping, false);

  // markUserInput はスリープ解除＋idleStepUpArmed を立てる（fromUser=true なので即時 stepUp はしない）
  for (let f = 0; f < 8; f++) ctrl.updateAdaptive(45, { nowMs: 11000 });
  ctrl.enterSleep(12000);
  const w2 = ctrl.markUserInput(16000);
  assert.equal(w2.wasSleeping, true);
  assert.equal(w2.steppedUp, false);
  assert.equal(ctrl.getState().loopSleeping, false);
  assert.equal(ctrl.getState().idleStepUpArmed, true);
  assert.equal(ctrl.getState().recoverBackoff, 30);
});

test('drs.createDrsController: updateCap30Recovery 60F 良フレーム復帰と resetPerfProfile', () => {
  const st = createMemoryStorage();
  const ctrl = drs.createDrsController({
    isMobile: true,
    storage: st,
    storageEnabled: true,
    storageKey: 'test-cap30-v1',
    ua: 'UA-TEST',
    initialSkipFrames: 0,
    resizeSkipFrames: 0,
  });

  // 最下段 T0 + perfCap30 まで降格
  for (let step = 0; step < 5; step++) {
    for (let f = 0; f < 8; f++) ctrl.updateAdaptive(45);
  }
  assert.equal(ctrl.getState().perfCap30, true);
  assert.equal(ctrl.saveCache(), true);
  assert.equal(st.map.has('test-cap30-v1'), true);

  // 59F 良フレーム → まだ perfCap30 のまま
  for (let i = 0; i < 59; i++) {
    assert.equal(ctrl.updateCap30Recovery(33.3, { drawWorkMs: 10.0 }), false);
  }
  assert.equal(ctrl.getState().cap30GoodFrames, 59);
  assert.equal(ctrl.getState().perfCap30, true);

  // 悪フレームでリセット
  assert.equal(ctrl.updateCap30Recovery(38.0, { drawWorkMs: 10.0 }), false);
  assert.equal(ctrl.getState().cap30GoodFrames, 0);

  // 改めて 60F 連続良フレームで復帰
  for (let i = 0; i < 59; i++) {
    assert.equal(ctrl.updateCap30Recovery(37.5, { drawWorkMs: 16.0 }), false);
  }
  assert.equal(ctrl.updateCap30Recovery(37.5, { drawWorkMs: 16.0 }), true);
  assert.equal(ctrl.getState().perfCap30, false);
  assert.equal(ctrl.getState().cap30RetryCount, 1);

  // resetPerfProfile: キャッシュ削除＋初期ティア・スケールへ復帰＋dirty フラグ
  ctrl.consumeDirty();
  const resetSt = ctrl.resetPerfProfile();
  assert.equal(resetSt.tier, 2);
  assert.equal(resetSt.renderScale, 1.0);
  assert.equal(resetSt.perfCap30, false);
  assert.equal(resetSt.qualityDirty, true);
  assert.equal(resetSt.sizeDirty, true);
  assert.equal(st.map.has('test-cap30-v1'), false, 'キャッシュが削除されていること');
});

// ===========================================================================
// 3. webgl-bridge.js 検証
// ===========================================================================

test('webgl.isAppleTouchDevice / detectMobileDevice: タッチ Windows ノート非誤認・iPadOS・スマホ判定', () => {
  // タッチ搭載 Windows ノート: any-pointer: coarse=true だが pointer: fine=true / pointer: coarse=false
  const winTouchLaptop = {
    matchMedia(q) {
      if (q === '(any-pointer: coarse)') return { matches: true };
      if (q === '(pointer: fine)') return { matches: true };
      if (q === '(pointer: coarse)') return { matches: false };
      return { matches: false };
    },
  };
  const navWinTouch = {
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/134.0.0.0 Safari/537.36',
    platform: 'Win32',
    maxTouchPoints: 10,
  };
  assert.equal(webgl.isAppleTouchDevice(navWinTouch), false);
  assert.equal(webgl.detectMobileDevice(winTouchLaptop, navWinTouch), false, 'タッチ Windows ノートをモバイル誤認しない');

  // iPadOS（デスクトップ Safari UA + MacIntel + maxTouchPoints > 1）
  const navIpadOs = {
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Safari/605.1.15',
    platform: 'MacIntel',
    maxTouchPoints: 5,
  };
  assert.equal(webgl.isAppleTouchDevice(navIpadOs), true);
  assert.equal(webgl.detectMobileDevice({ matchMedia: () => ({ matches: false }) }, navIpadOs), true);

  // 通常 Mac（maxTouchPoints: 0）は非モバイル
  const navMac = {
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605.1.15',
    platform: 'MacIntel',
    maxTouchPoints: 0,
  };
  assert.equal(webgl.isAppleTouchDevice(navMac), false);
  assert.equal(webgl.detectMobileDevice({ matchMedia: () => ({ matches: false }) }, navMac), false);

  // iPhone / Android スマホ
  assert.equal(
    webgl.detectMobileDevice({ matchMedia: () => ({ matches: true }) }, { userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) Mobile', platform: 'Linux', maxTouchPoints: 5 }),
    true
  );
  assert.equal(
    webgl.isAppleTouchDevice({ userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)', platform: 'iPhone', maxTouchPoints: 5 }),
    true
  );

  // URL 強制指定
  assert.equal(webgl.detectMobileDevice(winTouchLaptop, navWinTouch, { urlQuality: 'mobile' }), true);
  assert.equal(webgl.detectMobileDevice({ matchMedia: () => ({ matches: true }) }, navIpadOs, { urlQuality: 'desktop' }), false);
  assert.equal(webgl.detectMobileDevice(winTouchLaptop, navWinTouch, { urlMobile: '1' }), true);
  assert.equal(webgl.detectMobileDevice({ matchMedia: () => ({ matches: true }) }, navIpadOs, { urlMobile: '0' }), false);
});

test('webgl.resolveMaxMobileOutPixels / computeEffectiveDpr / computeCanvasDimensions: 画素予算キャップと outMatchesRender', () => {
  assert.equal(webgl.resolveMaxMobileOutPixels(false, 500000, 1100000), Infinity);
  assert.equal(webgl.resolveMaxMobileOutPixels(true, '', 1100000), 1100000);
  assert.equal(webgl.resolveMaxMobileOutPixels(true, 100000, 1100000), 300000, '下限クランプ');
  assert.equal(webgl.resolveMaxMobileOutPixels(true, 9999999, 1100000), 4000000, '上限クランプ');
  assert.equal(webgl.resolveMaxMobileOutPixels(true, 800000, 1100000), 800000);

  // 大画面タブレット（1024x768, dpr=2, 予算 1,100,000）では予算により DPR が約 1.182 へ抑制される
  const eff = webgl.computeEffectiveDpr({
    isMobile: true,
    dpr: 2.0,
    cssW: 1024,
    cssH: 768,
    maxMobileOutPixels: 1100000,
  });
  const expectedBudget = Math.sqrt(1100000 / (1024 * 768));
  assert.ok(Math.abs(eff - expectedBudget) < 1e-9);
  assert.ok(eff < 1.5);

  // デスクトップは最大 desktopMaxDpr(2.0)
  assert.equal(webgl.computeEffectiveDpr({ isMobile: false, dpr: 3.0, cssW: 1920, cssH: 1080 }), 2.0);

  // computeCanvasDimensions: outMatchesRender: true（既定）で outW===renW && outH===renH
  const dimMatch = webgl.computeCanvasDimensions({
    isMobile: true,
    dpr: 2.0,
    cssW: 1024,
    cssH: 768,
    maxMobileOutPixels: 1100000,
    renderScale: 0.8,
    outMatchesRender: true,
  });
  assert.equal(dimMatch.outW, dimMatch.renW);
  assert.equal(dimMatch.outH, dimMatch.renH);
  assert.ok(dimMatch.fullW * dimMatch.fullH <= 1100000 + 4000, '総画素数予算内に収まる');

  // outMatchesRender: false で outW===fullW && outH===fullH
  const dimFull = webgl.computeCanvasDimensions({
    isMobile: true,
    dpr: 2.0,
    cssW: 1024,
    cssH: 768,
    maxMobileOutPixels: 1100000,
    renderScale: 0.8,
    outMatchesRender: false,
  });
  assert.equal(dimFull.outW, dimFull.fullW);
  assert.equal(dimFull.outH, dimFull.fullH);
  assert.ok(dimFull.renW < dimFull.outW);
});

test('webgl.parseGlResolveFlags: FFI v1（bit0=1 が withDepth）と invertBit0=true 互換', () => {
  assert.deepEqual(webgl.parseGlResolveFlags(1), { withDepth: true, colorOnly: false, flags: 1 });
  assert.deepEqual(webgl.parseGlResolveFlags(0), { withDepth: false, colorOnly: true, flags: 0 });
  assert.deepEqual(webgl.parseGlResolveFlags(1, true), { withDepth: false, colorOnly: true, flags: 1 });
  assert.deepEqual(webgl.parseGlResolveFlags(0, true), { withDepth: true, colorOnly: false, flags: 0 });
});

test('webgl.bakeStagesAsync: 段階実行と isAborted 途中中断', async () => {
  const executed = [];
  const pendingLog = [];
  const resOk = await webgl.bakeStagesAsync(
    4,
    (stage) => { executed.push(stage); },
    {
      yieldMs: 0,
      onPendingChange: (p) => pendingLog.push(p),
    }
  );
  assert.deepEqual(resOk, { completed: true, completedStages: 4, aborted: false });
  assert.deepEqual(executed, [0, 1, 2, 3]);
  assert.deepEqual(pendingLog, [true, false]);

  // 2 ステージ完了後に中断
  const executed2 = [];
  const pendingLog2 = [];
  let aborted = false;
  const resAbort = await webgl.bakeStagesAsync(
    5,
    (stage) => {
      executed2.push(stage);
      if (stage === 1) aborted = true;
    },
    {
      yieldMs: 0,
      isAborted: () => aborted,
      onPendingChange: (p) => pendingLog2.push(p),
    }
  );
  assert.deepEqual(resAbort, { completed: false, completedStages: 2, aborted: true });
  assert.deepEqual(executed2, [0, 1]);
  assert.deepEqual(pendingLog2, [true, false], '中断時も finally で onPendingChange(false)');
});

test('webgl.createWebGLBridge: gl_target（HDR/MSAA/深度多段フォールバック・legacyBakeTargetKinds）と gl_bake_target', () => {
  const mem = { buffer: new ArrayBuffer(4096) };
  // R11F_G11F_B10F 失敗、RGBA16F は MSAA 4x と DEPTH24 が失敗し、MSAA 2x + DEPTH16 で成功するモック
  const gl = createMockWebGL2({
    maxSamples: 4,
    checkFramebufferStatus(st, GL) {
      if (st.color && st.color.meta && st.color.meta.ifmt === GL.R11F_G11F_B10F) {
        return GL.FRAMEBUFFER_INCOMPLETE_ATTACHMENT;
      }
      if (st.color && st.color.kind === 'rb' && st.color.meta.samples >= 4) {
        return GL.FRAMEBUFFER_INCOMPLETE_ATTACHMENT;
      }
      if (st.depth && st.depth.meta && st.depth.meta.ifmt === GL.DEPTH_COMPONENT24) {
        return GL.FRAMEBUFFER_INCOMPLETE_ATTACHMENT;
      }
      return GL.FRAMEBUFFER_COMPLETE;
    },
  });

  const bridge = webgl.createWebGLBridge({
    getMemory: () => mem,
    isMobile: false,
    legacyBakeTargetKinds: true,
  });
  bridge.initGlState(gl);

  // kind=1 (メインシーン FBO): R11F 失敗 → RGBA16F + MSAA 2x + DEPTH16 へフォールバック
  const mainId = bridge.imports.gl_target(800, 600, 1, 0);
  assert.ok(mainId > 0);
  const stats = bridge.getStats();
  assert.equal(stats.activeHdrFmt, 'RGBA16F');
  assert.equal(stats.activeSamples, 2);

  // legacyBakeTargetKinds=true の kind=4 (REPEAT) / kind=5 (CLAMP)
  const k4 = bridge.imports.gl_target(256, 256, 4, 0);
  const k5 = bridge.imports.gl_target(256, 256, 5, 0);
  assert.equal(bridge.getTarget(k4).kind, 4);
  assert.equal(bridge.getTarget(k5).kind, 5);
  assert.ok(bridge.getTarget(k4).colorTex);
  assert.ok(bridge.getTarget(k5).colorTex);

  // gl_bake_target: kind=0 (HDR フォールバックで RGBA16F), kind=1 (RGBA8 CLAMP), kind=2 (RGBA8 REPEAT)
  const b0 = bridge.imports.gl_bake_target(128, 64, 0);
  const b1 = bridge.imports.gl_bake_target(128, 64, 1);
  const b2 = bridge.imports.gl_bake_target(128, 64, 2);
  assert.equal(bridge.getTarget(b0).hdrFmt, 'RGBA16F');
  assert.equal(bridge.getTarget(b1).hdrFmt, 'RGBA8');
  assert.equal(bridge.getTarget(b2).kind, 18);

  // HDR 拡張なし＆MSAA なし環境では RGBA8 + samples=0 へフォールバック
  const glLow = createMockWebGL2({
    extensions: { EXT_color_buffer_float: null, EXT_color_buffer_half_float: null },
    maxSamples: 0,
  });
  const bridgeLow = webgl.createWebGLBridge({ getMemory: () => mem, isMobile: true });
  bridgeLow.initGlState(glLow);
  const lowId = bridgeLow.imports.gl_target(320, 240, 1, 0);
  assert.ok(lowId > 0);
  assert.equal(bridgeLow.getStats().activeHdrFmt, 'RGBA8');
  assert.equal(bridgeLow.getStats().activeSamples, 0);
});

test('webgl.createWebGLBridge: gl_resolve（5引数/3引数・withDepth・!withDepth 時 invalidateFramebuffer）', () => {
  const mem = { buffer: new ArrayBuffer(4096) };
  const gl = createMockWebGL2({ maxSamples: 4 });
  const bridge = webgl.createWebGLBridge({ getMemory: () => mem, isMobile: false });
  bridge.initGlState(gl);

  const srcId = bridge.imports.gl_target(640, 360, 1, 4); // MSAA colorRb + depthRb
  const dstId = bridge.imports.gl_target(640, 360, 2, 0); // resolved colorTex + depthTex

  // 5 引数・flags=1 (withDepth=true): COLOR + DEPTH 両方 blit、DRAW 深度 invalidate なし
  gl._calls.length = 0;
  bridge.imports.gl_resolve(srcId, dstId, 640, 360, 1);
  const blits1 = gl._calls.filter((c) => c[0] === 'blitFramebuffer');
  assert.equal(blits1.length, 2);
  assert.equal(blits1[0][5], gl.COLOR_BUFFER_BIT);
  assert.equal(blits1[1][5], gl.DEPTH_BUFFER_BIT);
  const inv1 = gl._calls.filter((c) => c[0] === 'invalidateFramebuffer');
  assert.equal(inv1.length, 1, 'READ 側 MSAA 破棄のみ');
  assert.equal(inv1[0][1], gl.READ_FRAMEBUFFER);

  // 5 引数・flags=0 (!withDepth): COLOR のみ blit + DRAW_FRAMEBUFFER の DEPTH_ATTACHMENT を invalidate
  gl._calls.length = 0;
  bridge.imports.gl_resolve(srcId, dstId, 640, 360, 0);
  const blits0 = gl._calls.filter((c) => c[0] === 'blitFramebuffer');
  assert.equal(blits0.length, 1);
  assert.equal(blits0[0][5], gl.COLOR_BUFFER_BIT);
  const inv0 = gl._calls.filter((c) => c[0] === 'invalidateFramebuffer');
  assert.equal(inv0.length, 2);
  assert.equal(inv0[1][1], gl.DRAW_FRAMEBUFFER);
  assert.deepEqual(inv0[1][2], [gl.DEPTH_ATTACHMENT]);

  // 3 引数 (src, dst, flags=0): src 寸法 (640x360) へフォールバックし、深度 invalidate が走る
  gl._calls.length = 0;
  bridge.imports.gl_resolve(srcId, dstId, 0);
  const blits3 = gl._calls.filter((c) => c[0] === 'blitFramebuffer');
  assert.equal(blits3.length, 1);
  assert.equal(blits3[0][1], 640);
  assert.equal(blits3[0][2], 360);
  assert.ok(gl._calls.some((c) => c[0] === 'invalidateFramebuffer' && c[1] === gl.DRAW_FRAMEBUFFER));
});

test('webgl.createWebGLBridge: gl_floats（静的文字列キャッシュ・mat3・一般長）・gl_draw_range・gl_state', () => {
  const mem = { buffer: new ArrayBuffer(4096) };
  const u8 = new Uint8Array(mem.buffer);
  const f32 = new Float32Array(mem.buffer);
  const u32 = new Uint32Array(mem.buffer);

  const gl = createMockWebGL2({
    activeUniforms: [
      { name: 'uMat3', type: 0x8B5B },      // FLOAT_MAT3
      { name: 'uTex', type: 0x8B5E },       // SAMPLER_2D
      { name: 'uFloats[0]', type: 0x1406 }, // FLOAT array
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

  // 静的文字列キャッシュ検証: 同一 ptr/len のメモリを書き換えても初回デコード名 uMat3 が使われる
  const namePtr = 64;
  const nameLen = writeCString(u8, namePtr, 'uMat3');
  const dataPtr = 256; // 4-byte aligned
  for (let i = 0; i < 9; i++) f32[(dataPtr >> 2) + i] = i + 1;
  gl._calls.length = 0;
  bridge.imports.gl_floats(namePtr, nameLen, dataPtr, 9);
  writeCString(u8, namePtr, 'XXXXX'); // 同じ 5 バイト領域を上書き
  bridge.imports.gl_floats(namePtr, nameLen, dataPtr, 9);
  const mat3Calls = gl._calls.filter((c) => c[0] === 'uniformMatrix3fv');
  assert.equal(mat3Calls.length, 2);
  assert.equal(mat3Calls[0][1], 'uMat3');
  assert.equal(mat3Calls[1][1], 'uMat3', 'ptr:len キャッシュにより上書き後も uMat3 で解決される');
  assert.equal(mat3Calls[0][3].length, 9);

  // 一般長（未登録 uniform で 5 要素 → uniform1fv、8 要素 → uniform4fv）、型付き FLOAT 配列（8 要素 → uniform1fv）、SAMPLER_2D（uniform1i）
  const p5 = 96;
  const l5 = writeCString(u8, p5, 'uArr5');
  const p8 = 112;
  const l8 = writeCString(u8, p8, 'uVec4x2');
  const pF = 128;
  const lF = writeCString(u8, pF, 'uFloats');
  const pT = 144;
  const lT = writeCString(u8, pT, 'uTex');
  f32[dataPtr >> 2] = 3;
  gl._calls.length = 0;
  bridge.imports.gl_floats(pid, p5, l5, dataPtr, 5);
  bridge.imports.gl_floats(pid, p8, l8, dataPtr, 8);
  bridge.imports.gl_floats(pid, pF, lF, dataPtr, 8);
  bridge.imports.gl_floats(pid, pT, lT, dataPtr, 1);
  assert.ok(gl._calls.some((c) => c[0] === 'uniform1fv' && c[1] === 'uArr5' && c[2].length === 5));
  assert.ok(gl._calls.some((c) => c[0] === 'uniform4fv' && c[1] === 'uVec4x2' && c[2].length === 8));
  assert.ok(gl._calls.some((c) => c[0] === 'uniform1fv' && c[1] === 'uFloats' && c[2].length === 8));
  assert.ok(gl._calls.some((c) => c[0] === 'uniform1i' && c[1] === 'uTex' && c[2] === 3));

  // gl_mesh + gl_draw_range
  const vPtr = 512;
  const iPtr = 1024;
  u32[iPtr >> 2] = 0;
  u32[(iPtr >> 2) + 1] = 1;
  u32[(iPtr >> 2) + 2] = 2;
  const meshId = bridge.imports.gl_mesh(vPtr, 42, iPtr, 6);
  bridge.resetDrawCalls();
  gl._calls.length = 0;
  bridge.imports.gl_draw_range(meshId, 3, 6);
  bridge.imports.gl_draw_range(meshId, 0, 0); // count=0 は描画スキップ
  const draws = gl._calls.filter((c) => c[0] === 'drawElements');
  assert.equal(draws.length, 1);
  assert.deepEqual(draws[0], ['drawElements', gl.TRIANGLES, 6, gl.UNSIGNED_INT, 12]);
  assert.equal(bridge.getStats().drawCalls, 1);

  // gl_state: 加算ブレンド（bit3=8）・前面カリング（bit5=32）
  gl._calls.length = 0;
  bridge.imports.gl_state(1 | 2 | 8 | 32);
  assert.ok(gl._calls.some((c) => c[0] === 'enable' && c[1] === gl.DEPTH_TEST));
  assert.ok(gl._calls.some((c) => c[0] === 'depthMask' && c[1] === true));
  assert.ok(gl._calls.some((c) => c[0] === 'enable' && c[1] === gl.BLEND));
  assert.ok(gl._calls.some((c) => c[0] === 'blendFunc' && c[1] === gl.ONE && c[2] === gl.ONE));
  assert.ok(gl._calls.some((c) => c[0] === 'enable' && c[1] === gl.CULL_FACE));
  assert.ok(gl._calls.some((c) => c[0] === 'cullFace' && c[1] === gl.FRONT));
});

function createEventTargetMock(extra) {
  const listeners = new Map();
  const addRecords = [];
  const target = Object.assign(
    {
      _listeners: listeners,
      _addRecords: addRecords,
      addEventListener(type, fn, opts) {
        if (!listeners.has(type)) listeners.set(type, new Set());
        listeners.get(type).add(fn);
        addRecords.push({ type, fn, opts });
      },
      removeEventListener(type, fn) {
        const set = listeners.get(type);
        if (set) set.delete(fn);
      },
      listenerCount(type) {
        const set = listeners.get(type);
        return set ? set.size : 0;
      },
      dispatch(type, evt) {
        const e = Object.assign(
          {
            defaultPrevented: false,
            preventDefault() {
              this.defaultPrevented = true;
            },
          },
          evt || {}
        );
        const set = listeners.get(type);
        if (set) {
          for (const fn of Array.from(set)) fn(e);
        }
        return e;
      },
    },
    extra || {}
  );
  return target;
}

function createFakeTimers() {
  let nextId = 0; // 0 始まりでも誤判定されないことを同時に検証
  const timeouts = new Map();
  const intervals = new Map();
  return {
    timeouts,
    intervals,
    setTimeoutFn(fn, ms) {
      const id = nextId++;
      timeouts.set(id, { fn, ms });
      return id;
    },
    clearTimeoutFn(id) {
      timeouts.delete(id);
    },
    setIntervalFn(fn, ms) {
      const id = nextId++;
      intervals.set(id, { fn, ms });
      return id;
    },
    clearIntervalFn(id) {
      intervals.delete(id);
    },
    flushNextTimeout() {
      const first = timeouts.entries().next();
      if (first.done) return false;
      const [id, entry] = first.value;
      timeouts.delete(id);
      entry.fn();
      return true;
    },
    tickIntervals() {
      for (const entry of Array.from(intervals.values())) {
        entry.fn();
      }
    },
  };
}

test('webgl.shouldIgnoreCanvasPointerDown: マウス右・中クリックのみ弾き左・タッチ・ペン・null は許可する', () => {
  assert.equal(webgl.shouldIgnoreCanvasPointerDown(null), false);
  assert.equal(webgl.shouldIgnoreCanvasPointerDown(undefined), false);
  assert.equal(webgl.shouldIgnoreCanvasPointerDown({ pointerType: 'mouse', button: 0 }), false);
  assert.equal(webgl.shouldIgnoreCanvasPointerDown({ pointerType: 'mouse', button: 1 }), true);
  assert.equal(webgl.shouldIgnoreCanvasPointerDown({ pointerType: 'mouse', button: 2 }), true);
  assert.equal(webgl.shouldIgnoreCanvasPointerDown({ pointerType: 'mouse' }), false);
  assert.equal(webgl.shouldIgnoreCanvasPointerDown({ pointerType: 'touch', button: 0 }), false);
  assert.equal(webgl.shouldIgnoreCanvasPointerDown({ pointerType: 'touch', button: 2 }), false);
  assert.equal(webgl.shouldIgnoreCanvasPointerDown({ pointerType: 'pen', button: 0 }), false);
  assert.equal(webgl.shouldIgnoreCanvasPointerDown({ pointerType: 'pen', button: 2 }), false);
});

test('webgl.attachCanvasInputGuard: スタイル適用・canvas/win 抑止・条件付き touchstart・detach 解除', () => {
  // canvas が falsy なら安全に no-op detach を返す
  const noopDetach = webgl.attachCanvasInputGuard(null);
  assert.equal(typeof noopDetach, 'function');
  noopDetach();

  const canvas = createEventTargetMock({ style: {} });
  const win = createEventTargetMock();
  let holdActive = false;
  let overlayOpen = false;

  const detach = webgl.attachCanvasInputGuard(canvas, {
    win,
    isHoldActive: () => holdActive,
    isOverlayOpen: () => overlayOpen,
  });

  // canvas 自身のみへ既定 CSS が適用される
  assert.equal(canvas.style.touchAction, 'none');
  assert.equal(canvas.style.userSelect, 'none');
  assert.equal(canvas.style.webkitUserSelect, 'none');
  assert.equal(canvas.style.webkitTouchCallout, 'none');
  assert.equal(canvas.style.webkitTapHighlightColor, 'transparent');

  // touchstart は { passive: false } で登録される
  const tsRec = canvas._addRecords.find((r) => r.type === 'touchstart');
  assert.ok(tsRec && tsRec.opts && tsRec.opts.passive === false);

  // canvas の contextmenu / selectstart / dragstart は常時抑止
  assert.equal(canvas.dispatch('contextmenu').defaultPrevented, true);
  assert.equal(canvas.dispatch('selectstart').defaultPrevented, true);
  assert.equal(canvas.dispatch('dragstart').defaultPrevented, true);

  // 通常時（holdActive=false）は win contextmenu も canvas touchstart も非抑止
  assert.equal(win.dispatch('contextmenu').defaultPrevented, false);
  assert.equal(canvas.dispatch('touchstart').defaultPrevented, false);

  // 長押し中かつシート閉のときは win contextmenu・canvas touchstart とも抑止
  holdActive = true;
  assert.equal(win.dispatch('contextmenu').defaultPrevented, true);
  assert.equal(canvas.dispatch('touchstart').defaultPrevented, true);

  // シート開時は canvas touchstart 非抑止（win contextmenu は holdActive=true に従う）
  overlayOpen = true;
  assert.equal(canvas.dispatch('touchstart').defaultPrevented, false);
  assert.equal(win.dispatch('contextmenu').defaultPrevented, true);

  // detach() 後は全リスナが解除され、複数回呼んでも安全
  detach();
  detach();
  assert.equal(canvas.listenerCount('contextmenu'), 0);
  assert.equal(canvas.listenerCount('selectstart'), 0);
  assert.equal(canvas.listenerCount('dragstart'), 0);
  assert.equal(canvas.listenerCount('touchstart'), 0);
  assert.equal(win.listenerCount('contextmenu'), 0);
  assert.equal(canvas.dispatch('contextmenu').defaultPrevented, false);
  assert.equal(win.dispatch('contextmenu').defaultPrevented, false);

  // applyStyles: false かつカスタム shouldSuppressTouchStart
  const canvas2 = createEventTargetMock({ style: {} });
  let customSuppress = false;
  const detach2 = webgl.attachCanvasInputGuard(canvas2, {
    win: null,
    applyStyles: false,
    shouldSuppressTouchStart: () => customSuppress,
  });
  assert.deepEqual(canvas2.style, {});
  assert.equal(canvas2.dispatch('touchstart').defaultPrevented, false);
  customSuppress = true;
  assert.equal(canvas2.dispatch('touchstart').defaultPrevented, true);
  detach2();
});

test('webgl.createHoldRepeatController: 初回即発火→遅延→連打・空自動停止・外れ停止・全終了経路・物理キースロットル', () => {
  // 1) 初回即発火 → delayMs → intervalMs 連打 → 途中で空になり自動停止（onRelease 1 回のみ）
  const timers = createFakeTimers();
  let remaining = 3;
  const log = [];
  const releases = [];
  const ctrl = webgl.createHoldRepeatController({
    delayMs: 380,
    intervalMs: 85,
    keyRepeatMinMs: 70,
    canStart: () => remaining > 0,
    canContinue: () => remaining > 0,
    onPress: (ctx) => {
      remaining--;
      log.push(['press', ctx.pointerId, ctx.meta && ctx.meta.key, ctx.repeatCount, remaining]);
    },
    onRepeat: (ctx) => {
      remaining--;
      log.push(['repeat', ctx.pointerId, ctx.meta && ctx.meta.key, ctx.repeatCount, remaining]);
    },
    onRelease: (reason, ctx) => {
      releases.push([reason, ctx.pointerId, ctx.repeatCount]);
    },
    onEmptyPress: (meta) => {
      log.push(['empty', meta && meta.key]);
    },
    setTimeoutFn: timers.setTimeoutFn,
    clearTimeoutFn: timers.clearTimeoutFn,
    setIntervalFn: timers.setIntervalFn,
    clearIntervalFn: timers.clearIntervalFn,
  });

  assert.equal(ctrl.isActive(), false);
  assert.equal(ctrl.getPointerId(), null);

  assert.equal(ctrl.startPointer(7, { key: 'BS' }), true);
  assert.equal(ctrl.isActive(), true);
  assert.equal(ctrl.getPointerId(), 7);
  assert.deepEqual(log, [['press', 7, 'BS', 0, 2]]);
  assert.equal(timers.timeouts.size, 1);
  assert.equal(Array.from(timers.timeouts.values())[0].ms, 380);

  // delayMs 満了: 1 回目のリピート発火＋interval(85ms) 登録
  assert.equal(timers.flushNextTimeout(), true);
  assert.deepEqual(log[1], ['repeat', 7, 'BS', 1, 1]);
  assert.equal(timers.intervals.size, 1);
  assert.equal(Array.from(timers.intervals.values())[0].ms, 85);

  // interval 1 回目: remaining が 0 になり自動停止＋タイマー解除＋onRelease 1 回のみ
  timers.tickIntervals();
  assert.deepEqual(log[2], ['repeat', 7, 'BS', 2, 0]);
  assert.equal(ctrl.isActive(), false);
  assert.equal(ctrl.getPointerId(), null);
  assert.equal(timers.timeouts.size, 0);
  assert.equal(timers.intervals.size, 0);
  assert.deepEqual(releases, [['empty', 7, 2]]);

  // 冪等確認: 追加 stop() でも onRelease は増えない
  assert.equal(ctrl.stop('manual'), false);
  assert.equal(releases.length, 1);

  // 2) 初回から空のときは onEmptyPress を呼びリピートを開始しない
  assert.equal(ctrl.startPointer(8, { key: 'BS' }), false);
  assert.equal(ctrl.isActive(), false);
  assert.deepEqual(log[3], ['empty', 'BS']);
  assert.equal(timers.timeouts.size, 0);

  // 3) 残り 1 個での押下: 初回 onPress 直後に空になりタイマー開始せず即 stop('empty')
  remaining = 1;
  assert.equal(ctrl.startPointer(9, { key: 'BS' }), true);
  assert.equal(ctrl.isActive(), false);
  assert.equal(timers.timeouts.size, 0);
  assert.equal(timers.intervals.size, 0);
  assert.deepEqual(releases[1], ['empty', 9, 0]);

  // 4) handlePointerMove（他 pointerId 無視・対象内継続・対象外で pointer-left 停止）
  remaining = 10;
  ctrl.startPointer(11, { key: 'INC' });
  assert.equal(ctrl.handlePointerMove(99, false), false);
  assert.equal(ctrl.isActive(), true);
  assert.equal(ctrl.handlePointerMove(11, true), false);
  assert.equal(ctrl.isActive(), true);
  assert.equal(ctrl.handlePointerMove(11, false), true);
  assert.equal(ctrl.isActive(), false);
  assert.equal(timers.timeouts.size, 0);
  assert.deepEqual(releases[releases.length - 1], ['pointer-left', 11, 0]);

  // 5) handlePointerEnd（他 pointerId 無視・同一 pointerId と null で停止）
  ctrl.startPointer(12);
  assert.equal(ctrl.handlePointerEnd(13, 'pointerup'), false);
  assert.equal(ctrl.isActive(), true);
  assert.equal(ctrl.handlePointerEnd(12, 'pointerup'), true);
  assert.equal(ctrl.isActive(), false);
  assert.deepEqual(releases[releases.length - 1], ['pointerup', 12, 0]);

  ctrl.startPointer(14);
  assert.equal(ctrl.handlePointerEnd(null), true);
  assert.equal(ctrl.isActive(), false);
  assert.deepEqual(releases[releases.length - 1], ['pointer-end', 14, 0]);

  // 6) アクティブ中に再スタートすると旧セッションを restart で解放してから開始する
  ctrl.startPointer(15);
  ctrl.startPointer(16);
  assert.equal(ctrl.getPointerId(), 16);
  assert.deepEqual(releases[releases.length - 1], ['restart', 15, 0]);
  ctrl.stop('done');

  // 7) attachStopListeners（pointerup / pointercancel / lostpointercapture / blur / pagehide / visibilitychange）
  remaining = 100;
  const canvas = createEventTargetMock();
  const win = createEventTargetMock();
  const doc = createEventTargetMock({ hidden: false });
  const detachStops = ctrl.attachStopListeners({ canvas, win, doc });

  // canvas pointerup（別 pointerId は無視、同一 pointerId で停止）
  ctrl.startPointer(21);
  assert.equal(ctrl.isActive(), true);
  canvas.dispatch('pointerup', { pointerId: 99 });
  assert.equal(ctrl.isActive(), true);
  canvas.dispatch('pointerup', { pointerId: 21 });
  assert.equal(ctrl.isActive(), false);
  assert.equal(releases[releases.length - 1][0], 'pointerup');

  // canvas pointercancel / lostpointercapture
  ctrl.startPointer(22);
  assert.equal(ctrl.isActive(), true);
  canvas.dispatch('pointercancel', { pointerId: 22 });
  assert.equal(ctrl.isActive(), false);
  assert.equal(releases[releases.length - 1][0], 'pointercancel');

  ctrl.startPointer(23);
  assert.equal(ctrl.isActive(), true);
  canvas.dispatch('lostpointercapture', { pointerId: 23 });
  assert.equal(ctrl.isActive(), false);
  assert.equal(releases[releases.length - 1][0], 'lostpointercapture');

  // win pointerup / pointercancel / blur / pagehide
  ctrl.startPointer(24);
  assert.equal(ctrl.isActive(), true);
  win.dispatch('pointerup', { pointerId: 24 });
  assert.equal(ctrl.isActive(), false);
  assert.equal(releases[releases.length - 1][0], 'pointerup');

  ctrl.startPointer(25);
  assert.equal(ctrl.isActive(), true);
  win.dispatch('pointercancel', { pointerId: 25 });
  assert.equal(ctrl.isActive(), false);
  assert.equal(releases[releases.length - 1][0], 'pointercancel');

  ctrl.startPointer(26);
  assert.equal(ctrl.isActive(), true);
  win.dispatch('blur');
  assert.equal(ctrl.isActive(), false);
  assert.equal(releases[releases.length - 1][0], 'blur');

  ctrl.startPointer(27);
  assert.equal(ctrl.isActive(), true);
  win.dispatch('pagehide');
  assert.equal(ctrl.isActive(), false);
  assert.equal(releases[releases.length - 1][0], 'pagehide');

  // doc visibilitychange: hidden=false では継続、hidden=true で停止
  ctrl.startPointer(28);
  assert.equal(ctrl.isActive(), true);
  doc.hidden = false;
  doc.dispatch('visibilitychange');
  assert.equal(ctrl.isActive(), true);
  doc.hidden = true;
  doc.dispatch('visibilitychange');
  assert.equal(ctrl.isActive(), false);
  assert.equal(releases[releases.length - 1][0], 'visibilitychange');

  // detach 後はリスナ全解除
  detachStops();
  detachStops();
  ctrl.startPointer(29);
  win.dispatch('blur');
  assert.equal(ctrl.isActive(), true);
  ctrl.stop('cleanup');

  // 8) 物理キーボード shouldAcceptKeyRepeat スロットルと resetKeyRepeat
  remaining = 5;
  assert.equal(ctrl.shouldAcceptKeyRepeat(1000), true);
  assert.equal(ctrl.shouldAcceptKeyRepeat(1069), false, '70ms 未満はスロットル');
  assert.equal(ctrl.shouldAcceptKeyRepeat(1070), true, 'ちょうど 70ms で受理');
  assert.equal(ctrl.shouldAcceptKeyRepeat(1100), false);
  ctrl.resetKeyRepeat();
  assert.equal(ctrl.shouldAcceptKeyRepeat(1100), true, 'resetKeyRepeat 後は即受理');
  remaining = 0;
  assert.equal(ctrl.shouldAcceptKeyRepeat(2000), false, '空のときは受理しない');

  // 9) onRepeat 省略時は onPress へフォールバックし、intervalMs 下限 16ms でクランプされる
  const t2 = createFakeTimers();
  let pressCount = 0;
  const ctrlFallback = webgl.createHoldRepeatController({
    delayMs: 100,
    intervalMs: 5,
    onPress: () => { pressCount++; },
    setTimeoutFn: t2.setTimeoutFn,
    clearTimeoutFn: t2.clearTimeoutFn,
    setIntervalFn: t2.setIntervalFn,
    clearIntervalFn: t2.clearIntervalFn,
  });
  ctrlFallback.startPointer(1);
  assert.equal(pressCount, 1);
  t2.flushNextTimeout();
  assert.equal(pressCount, 2);
  assert.equal(Array.from(t2.intervals.values())[0].ms, 16, 'intervalMs 下限 16ms');
  t2.tickIntervals();
  assert.equal(pressCount, 3);
  ctrlFallback.stop();
});

test('webgl.createWebGLBridge().attachLifecycleListeners: guardInput 既定 OFF 互換と ON 時 detach 連動解除', () => {
  const mem = { buffer: new ArrayBuffer(256) };
  const bridge = webgl.createWebGLBridge({ getMemory: () => mem, isMobile: false });

  // 1) 既定（guardInput 未指定）: canvas.style も contextmenu/touchstart も一切変更・登録されない
  const canvasOff = createEventTargetMock({ style: {} });
  const winOff = createEventTargetMock();
  const detachOff = bridge.attachLifecycleListeners({ canvas: canvasOff, win: winOff });
  assert.deepEqual(canvasOff.style, {});
  assert.equal(canvasOff.listenerCount('webglcontextlost'), 1);
  assert.equal(canvasOff.listenerCount('webglcontextrestored'), 1);
  assert.equal(canvasOff.listenerCount('contextmenu'), 0);
  assert.equal(canvasOff.listenerCount('touchstart'), 0);
  assert.equal(winOff.listenerCount('pageshow'), 1);
  assert.equal(winOff.listenerCount('contextmenu'), 0);
  detachOff();
  assert.equal(canvasOff.listenerCount('webglcontextlost'), 0);
  assert.equal(winOff.listenerCount('pageshow'), 0);

  // 2) guardInput: true: 入力ガードが張られ detach() で連動解除される
  const canvasOn = createEventTargetMock({ style: {} });
  const winOn = createEventTargetMock();
  const detachOn = bridge.attachLifecycleListeners({
    canvas: canvasOn,
    win: winOn,
    guardInput: true,
  });
  assert.equal(canvasOn.style.webkitTouchCallout, 'none');
  assert.equal(canvasOn.listenerCount('contextmenu'), 1);
  assert.equal(canvasOn.listenerCount('selectstart'), 1);
  assert.equal(canvasOn.listenerCount('dragstart'), 1);
  assert.equal(canvasOn.listenerCount('touchstart'), 1);
  assert.equal(winOn.listenerCount('contextmenu'), 1);
  assert.equal(canvasOn.dispatch('contextmenu').defaultPrevented, true);

  detachOn();
  assert.equal(canvasOn.listenerCount('webglcontextlost'), 0);
  assert.equal(canvasOn.listenerCount('webglcontextrestored'), 0);
  assert.equal(canvasOn.listenerCount('contextmenu'), 0);
  assert.equal(canvasOn.listenerCount('selectstart'), 0);
  assert.equal(canvasOn.listenerCount('dragstart'), 0);
  assert.equal(canvasOn.listenerCount('touchstart'), 0);
  assert.equal(winOn.listenerCount('pageshow'), 0);
  assert.equal(winOn.listenerCount('contextmenu'), 0);

  // 3) guardInput にオプションオブジェクトを渡した場合の動的連動＋解除
  const canvasObj = createEventTargetMock({ style: {} });
  const winObj = createEventTargetMock();
  let hold = false;
  const detachObj = bridge.attachLifecycleListeners({
    canvas: canvasObj,
    win: winObj,
    guardInput: { isHoldActive: () => hold },
  });
  assert.equal(winObj.dispatch('contextmenu').defaultPrevented, false);
  hold = true;
  assert.equal(winObj.dispatch('contextmenu').defaultPrevented, true);
  assert.equal(canvasObj.dispatch('touchstart').defaultPrevented, true);
  detachObj();
  assert.equal(winObj.listenerCount('contextmenu'), 0);
  assert.equal(canvasObj.listenerCount('touchstart'), 0);
});

// ===========================================================================
// 4. audio-bridge.js 検証
// ===========================================================================

test('audio.resolveAudioIdleMs / shouldIdleSuspendAudio: 範囲クランプと休止抑止条件', () => {
  assert.equal(audio.resolveAudioIdleMs(undefined, 25000, 500, 120000), 25000);
  assert.equal(audio.resolveAudioIdleMs('', 25000, 500, 120000), 25000);
  assert.equal(audio.resolveAudioIdleMs(true, 25000, 500, 120000), 25000);
  assert.equal(audio.resolveAudioIdleMs('abc', 25000, 500, 120000), 25000);
  assert.equal(audio.resolveAudioIdleMs(100, 25000, 500, 120000), 500);
  assert.equal(audio.resolveAudioIdleMs(999999, 25000, 500, 120000), 120000);
  assert.equal(audio.resolveAudioIdleMs('15000', 25000, 500, 120000), 15000);

  const okBase = {
    muted: false,
    acState: 'running',
    bgmPlaying: false,
    externalAudioActive: false,
    diagOpen: false,
    hidden: false,
    idleSuspended: false,
    idleSuspending: false,
    appBusy: false,
    nowMs: 30000,
    idleMs: 25000,
    lastActivityTs: 0,
    lastInputTs: 0,
  };
  assert.equal(audio.shouldIdleSuspendAudio(okBase), true);
  assert.equal(audio.shouldIdleSuspendAudio({ ...okBase, externalAudioActive: true }), false);
  assert.equal(audio.shouldIdleSuspendAudio({ ...okBase, bgmPlaying: true }), false);
  assert.equal(audio.shouldIdleSuspendAudio({ ...okBase, appBusy: true }), false);
  assert.equal(audio.shouldIdleSuspendAudio({ ...okBase, diagOpen: true }), false);
  assert.equal(audio.shouldIdleSuspendAudio({ ...okBase, muted: true }), false);
  assert.equal(audio.shouldIdleSuspendAudio({ ...okBase, acState: 'suspended' }), false);
  assert.equal(audio.shouldIdleSuspendAudio({ ...okBase, lastActivityTs: 10000 }), false, '無音時間未達');
});

test('audio.createAudioBridge: running 中の ensureAudio 連打抑止・interrupted 復帰', async () => {
  let resumeResolver = null;
  const { MockAudioContext } = createMockAudioContextClass({
    initialState: 'suspended',
    onResume(ac) {
      return new Promise((resolve) => {
        resumeResolver = () => {
          ac.state = 'running';
          resolve();
        };
      });
    },
  });

  let sessionTypeSetCount = 0;
  let sessionTypeVal = '';
  const mockNav = {
    audioSession: {
      get type() { return sessionTypeVal; },
      set type(v) {
        sessionTypeSetCount++;
        sessionTypeVal = v;
      },
    },
  };

  const bridge = audio.createAudioBridge({
    AudioContextCtor: MockAudioContext,
    navigator: mockNav,
    window: {},
    document: { hidden: false },
  });

  try {
    // 1 回目 ensureAudio: audioSession.type='playback' が 1 回設定され、resume() 1 回発行
    bridge.ensureAudio();
    assert.equal(sessionTypeVal, 'playback');
    assert.equal(sessionTypeSetCount, 1);
    assert.equal(bridge.state.ac.resumeCalls, 1);

    // resume 完了して running になった後の ensureAudio 連打では resume も audioSession.type 再代入も起きない
    resumeResolver();
    await Promise.resolve();
    await Promise.resolve();
    assert.equal(bridge.state.ac.state, 'running');

    bridge.ensureAudio();
    bridge.ensureAudio();
    assert.equal(sessionTypeSetCount, 1, 'すでに playback のときは再代入しない');
    assert.equal(bridge.state.ac.resumeCalls, 1, 'running 状態では resume を再発行しない');

    // Safari / iPadOS の interrupted 状態から ensureAudio() で復帰
    bridge.state.ac.state = 'interrupted';
    bridge.ensureAudio();
    assert.equal(bridge.state.ac.resumeCalls, 2, 'interrupted 状態から resume が発火');
    resumeResolver();
    await Promise.resolve();
    assert.equal(bridge.state.ac.state, 'running');
  } finally {
    bridge.dispose();
  }
});

test('audio.createAudioBridge: 永久 pending resume 後にユーザージェスチャでブロックされず復帰し非ジェスチャ連打は抑止される', async () => {
  const resumeBehaviors = [];
  const { MockAudioContext } = createMockAudioContextClass({
    initialState: 'suspended',
    onResume(ac) {
      const fn = resumeBehaviors.shift();
      if (fn) return fn(ac);
      ac.state = 'running';
      return Promise.resolve();
    },
  });

  const bridge = audio.createAudioBridge({
    AudioContextCtor: MockAudioContext,
    window: {},
    document: { hidden: false },
  });

  try {
    bridge.storePcm(0, new Float32Array([0.1, 0.1, 0.2, 0.2]));

    // 1) 初回 ensureAudio（WebKit pointerdown 相当）が永久 pending Promise を返す
    resumeBehaviors.push(() => new Promise(() => {}));
    bridge.ensureAudio();
    const ac = bridge.state.ac;
    assert.equal(ac.state, 'suspended');
    assert.equal(ac.resumeCalls, 1);

    // 2) 非ジェスチャ（playSfx / onVisibilityChange）の連打では inFlight ガードにより多重 ac.resume() を抑止
    bridge.playSfx(0, 0.8, 0.0, 1.0, 0);
    bridge.playSfx(0, 0.8, 0.0, 1.0, 0);
    bridge.onVisibilityChange(false);
    bridge.onVisibilityChange(false);
    assert.equal(ac.resumeCalls, 1, '非ジェスチャ連打では多重 resume を抑止');

    // 3) 後続のユーザージェスチャ ensureAudio() はブロックされず同期で新しい ac.resume() を発行して復帰
    let resolveUser1 = null;
    resumeBehaviors.push((ctx) => new Promise((resolve) => {
      resolveUser1 = () => {
        ctx.state = 'running';
        resolve();
      };
    }));
    bridge.ensureAudio();
    assert.equal(ac.resumeCalls, 2, 'ユーザージェスチャ ensureAudio で新しい resume が同期発行される');
    resolveUser1();
    await Promise.resolve();
    await Promise.resolve();
    assert.equal(ac.state, 'running');
    bridge.playSfx(0, 0.8, 0.0, 1.0, 0);
    assert.equal(ac.sources.length, 1, 'running 復帰後に SFX が発音できる');

    // 4) 再び suspended + 非ジェスチャ永久 pending になった後、playTestTone() でブロックされず復帰・発音
    ac.state = 'suspended';
    resumeBehaviors.push(() => new Promise(() => {}));
    bridge.onVisibilityChange(false);
    assert.equal(ac.resumeCalls, 3);
    // 非ジェスチャ連打は引き続き抑止
    bridge.playSfx(0, 0.8, 0.0, 1.0, 0);
    bridge.onVisibilityChange(false);
    assert.equal(ac.resumeCalls, 3);

    let resolveTestTone = null;
    resumeBehaviors.push((ctx) => new Promise((resolve) => {
      resolveTestTone = () => {
        ctx.state = 'running';
        resolve();
      };
    }));
    bridge.playTestTone();
    assert.equal(ac.resumeCalls, 4, 'playTestTone は永久 pending にブロックされず新しい resume を 1 回だけ発行');
    resolveTestTone();
    await Promise.resolve();
    await Promise.resolve();
    assert.equal(ac.state, 'running');
    const oscs = ac.nodes.filter((n) => n._name === 'oscillator');
    assert.equal(oscs.length, 1, 'playTestTone 復帰後にテスト音オシレータが発音される');
    assert.notEqual(oscs[0]._startedAt, undefined);

    // 5) 古い pending Promise が後から reject されても、新しい resumeInFlight を誤消去しない
    ac.state = 'suspended';
    let rejectOld = null;
    let resolveNew = null;
    resumeBehaviors.push(() => new Promise((_, reject) => {
      rejectOld = () => reject(new Error('stale'));
    }));
    resumeBehaviors.push((ctx) => new Promise((resolve) => {
      resolveNew = () => {
        ctx.state = 'running';
        resolve();
      };
    }));
    bridge.onVisibilityChange(false);
    assert.equal(ac.resumeCalls, 5);
    bridge.ensureAudio();
    assert.equal(ac.resumeCalls, 6);
    rejectOld();
    await Promise.resolve();
    await Promise.resolve();
    // 新しい resumeInFlight が消されていないため、非ジェスチャは抑止されたまま
    bridge.onVisibilityChange(false);
    assert.equal(ac.resumeCalls, 6, '古い Promise 決済で新しい resumeInFlight を誤消去しない');
    resolveNew();
    await Promise.resolve();
    await Promise.resolve();
    assert.equal(ac.state, 'running');

    // 6) setMuted(false) も永久 pending にブロックされず新しい ac.resume() を同期発行して復帰
    bridge.setMuted(true);
    ac.state = 'suspended';
    bridge.state.muted = false;
    resumeBehaviors.push(() => new Promise(() => {}));
    bridge.onVisibilityChange(false);
    assert.equal(ac.resumeCalls, 7);
    bridge.state.muted = true;
    resumeBehaviors.push((ctx) => {
      ctx.state = 'running';
      return Promise.resolve();
    });
    bridge.setMuted(false, { userGesture: true });
    assert.equal(ac.resumeCalls, 8, 'setMuted(false) で永久 pending を突破し新しい resume が発行される');
    assert.equal(ac.state, 'running');
  } finally {
    bridge.dispose();
  }
});

test('audio.createAudioBridge: wakeSafariAudio は初回失敗後に再試行され resolve 後のみ safariUnlocked 確定', async () => {
  const { MockAudioContext } = createMockAudioContextClass({ initialState: 'running' });
  let playCalls = 0;
  let secondPlayResolve = null;

  class MockHtmlAudio {
    constructor(src) {
      this.src = src;
      this.volume = 1;
      this.playsInline = false;
    }
    play() {
      playCalls++;
      if (playCalls === 1) {
        const err = new Error('NotAllowedError');
        err.name = 'NotAllowedError';
        return Promise.reject(err);
      }
      if (playCalls === 2) {
        return new Promise((resolve) => {
          secondPlayResolve = resolve;
        });
      }
      return Promise.resolve();
    }
  }

  const bridge = audio.createAudioBridge({
    AudioContextCtor: MockAudioContext,
    AudioCtor: MockHtmlAudio,
    window: {},
    document: { hidden: false },
  });

  try {
    // 1 回目: NotAllowedError で reject → safariUnlocked は false のまま残る
    bridge.ensureAudio();
    assert.equal(playCalls, 1);
    assert.equal(bridge.state.safariUnlocked, false);
    await Promise.resolve();
    await Promise.resolve();
    assert.equal(bridge.state.safariUnlocked, false, '初回 reject 後は未解禁のまま維持');

    // 2 回目: 再試行され、進行中の同時多重起動のみ抑止される
    bridge.ensureAudio();
    assert.equal(playCalls, 2, '2 回目の ensureAudio で wakeSafariAudio が再試行される');
    assert.equal(bridge.state.safariUnlocked, false, 'resolve 前は未解禁のまま');
    bridge.ensureAudio();
    assert.equal(playCalls, 2, 'play() 実行中は同時多重起動を抑止');

    // resolve 後に safariUnlocked === true へ確定し、3 回目以降は再発火しない
    secondPlayResolve();
    await Promise.resolve();
    await Promise.resolve();
    assert.equal(bridge.state.safariUnlocked, true, 'resolve 後に safariUnlocked 確定');

    bridge.ensureAudio();
    bridge.ensureAudio();
    assert.equal(playCalls, 2, '解禁確定後は再発火しない');
  } finally {
    bridge.dispose();
  }

  // buildAudioGraph(true) 再生成時の safariUnlocking リセットと同期返却の即確定
  let syncCalls = 0;
  class MockPendingThenSyncAudio {
    play() {
      syncCalls++;
      if (syncCalls === 1) return new Promise(() => {});
      return undefined;
    }
  }
  const bridge2 = audio.createAudioBridge({
    AudioContextCtor: MockAudioContext,
    AudioCtor: MockPendingThenSyncAudio,
    window: {},
    document: { hidden: false },
  });
  try {
    bridge2.ensureAudio();
    assert.equal(syncCalls, 1);
    assert.equal(bridge2.state.safariUnlocked, false);
    bridge2.rebuildAudioGraph();
    bridge2.ensureAudio();
    assert.equal(syncCalls, 2, 'rebuildAudioGraph 後は safariUnlocking がリセットされ再試行可能');
    assert.equal(bridge2.state.safariUnlocked, true, '同期返却時は即 safariUnlocked 確定');
  } finally {
    bridge2.dispose();
  }
});

test('audio.createAudioBridge: audioSession.type は playback 済み連打を抑止し ambient 戻し後は再設定する', () => {
  const { MockAudioContext } = createMockAudioContextClass({ initialState: 'running' });
  let sessionTypeSetCount = 0;
  let sessionTypeVal = 'ambient';
  let failFirstSet = true;
  const mockNav = {
    audioSession: {
      get type() { return sessionTypeVal; },
      set type(v) {
        sessionTypeSetCount++;
        if (failFirstSet) {
          failFirstSet = false;
          throw new Error('transient');
        }
        sessionTypeVal = v;
      },
    },
  };

  const bridge = audio.createAudioBridge({
    AudioContextCtor: MockAudioContext,
    navigator: mockNav,
    window: {},
    document: { hidden: false },
  });

  try {
    // 初回設定が例外で失敗しても ambient のままなので次回再試行できる
    bridge.ensureAudio();
    assert.equal(sessionTypeVal, 'ambient');
    assert.equal(sessionTypeSetCount, 1);

    // 2 回目で playback へ設定成功
    bridge.ensureAudio();
    assert.equal(sessionTypeVal, 'playback');
    assert.equal(sessionTypeSetCount, 2);

    // すでに playback のときは連打しても setter が再発火しない
    bridge.ensureAudio();
    bridge.ensureAudio();
    bridge.ensureAudio();
    assert.equal(sessionTypeSetCount, 2, 'すでに playback なら setter を再発火しない');

    // OS / タブ復帰等で ambient へ戻された後は ensureAudio() で確実に playback へ再設定される
    sessionTypeVal = 'ambient';
    bridge.ensureAudio();
    assert.equal(sessionTypeVal, 'playback');
    assert.equal(sessionTypeSetCount, 3, 'ambient へ戻された後は playback へ再設定される');

    // 再設定後の連打は再び抑止される
    bridge.ensureAudio();
    assert.equal(sessionTypeSetCount, 3);
  } finally {
    bridge.dispose();
  }
});

test('audio.createAudioBridge: bgmBus 提供・onBeforeRebuild/onAfterRebuild・syncAnalyser オンデマンド・リバーブゲート', async () => {
  const { MockAudioContext, instances } = createMockAudioContextClass({ initialState: 'running' });
  const events = [];
  const bridge = audio.createAudioBridge({
    AudioContextCtor: MockAudioContext,
    window: {},
    document: { hidden: false },
    reverbGateMs: 30,
    onBeforeRebuild(oldAc) {
      events.push(['before', oldAc]);
    },
    onAfterRebuild(newAc, bgmBus) {
      events.push(['after', newAc, bgmBus]);
    },
  });

  try {
    bridge.ensureAudio();
    const ac1 = bridge.state.ac;
    assert.ok(bridge.state.bgmBus, 'bgmBus が提供されている');
    assert.equal(bridge.getTelemetry().hasBgmBus, true);

    // 初期状態は diag 閉なので Analyser 未接続・リバーブゲート閉
    assert.equal(bridge.state.analyserConnected, false);
    assert.equal(bridge.state.reverbConnected, false);
    assert.ok(bridge.state.comp._connections.includes(ac1.destination));
    assert.ok(!bridge.state.comp._connections.includes(bridge.state.analyser));

    // syncAnalyser(true) でオンデマンド接続、false で解除
    assert.equal(bridge.syncAnalyser(true), true);
    assert.equal(bridge.state.analyserConnected, true);
    assert.ok(bridge.state.comp._connections.includes(bridge.state.analyser));
    assert.ok(bridge.state.analyser._connections.includes(ac1.destination));

    bridge.state.peak = 0.75;
    assert.equal(bridge.syncAnalyser(false), false);
    assert.equal(bridge.state.analyserConnected, false);
    assert.equal(bridge.state.peak, 0, '切断時に peak をリセット');

    // PCM 登録 + playSfx でリバーブゲートが開き、reverbGateMs 経過後に自動閉鎖する
    bridge.storePcm(0, new Float32Array([0.1, 0.1, 0.2, 0.2]));
    bridge.playSfx(0, 0.8, 0.0, 1.0, 0);
    assert.equal(bridge.state.reverbConnected, true, 'SFX 発火でリバーブゲート開放');
    assert.ok(bridge.state.sfxBus._connections.includes(bridge.state.convolver));

    await new Promise((r) => setTimeout(r, 70));
    assert.equal(bridge.state.reverbConnected, false, 'reverbGateMs 経過後に自動切断');
    assert.ok(bridge.state.sfxBus._disconnections.includes(bridge.state.convolver));

    // rebuildAudioGraph で onBeforeRebuild → 旧 AC close → 新 AC + 新 bgmBus → onAfterRebuild が呼ばれる
    const ac2 = bridge.rebuildAudioGraph();
    assert.equal(instances.length, 2);
    assert.equal(ac1.closeCalls, 1);
    assert.equal(events.length, 2);
    assert.equal(events[0][0], 'before');
    assert.equal(events[0][1], ac1);
    assert.equal(events[1][0], 'after');
    assert.equal(events[1][1], ac2);
    assert.equal(events[1][2], bridge.state.bgmBus);
  } finally {
    bridge.dispose();
  }
});

// ===========================================================================
// 5. diag-hud.js 検証
// ===========================================================================

test('diag.canPostAutotestReport: 同一オリジン・loopback・LAN 許可、外部オリジン拒否', () => {
  assert.equal(diag.canPostAutotestReport('/report', 'http://localhost:8000'), true);
  assert.equal(diag.canPostAutotestReport('http://127.0.0.1:8080/report', 'http://127.0.0.1:8080'), true);
  assert.equal(diag.canPostAutotestReport('http://[::1]:8080/report', 'http://localhost:8080'), true);
  assert.equal(diag.canPostAutotestReport('http://192.168.1.25:8080/report', 'http://192.168.1.25:8080'), true);
  assert.equal(diag.canPostAutotestReport('http://10.0.0.5:3000/r', 'http://10.0.0.5:3000'), true);
  assert.equal(diag.canPostAutotestReport('http://172.16.5.2:3000/r', 'http://172.16.5.2:3000'), true);

  // 外部オリジン・公開 origin・資格情報付き・非 HTTP は拒否
  assert.equal(diag.canPostAutotestReport('https://evil.example.com/report', 'http://localhost:8000'), false);
  assert.equal(diag.canPostAutotestReport('/report', 'https://hori366191-ship-it.github.io'), false);
  assert.equal(diag.canPostAutotestReport('http://172.32.0.1:8080/r', 'http://localhost:8080'), false);
  assert.equal(diag.canPostAutotestReport('http://user:pass@localhost:8080/r', 'http://localhost:8080'), false);
  assert.equal(diag.canPostAutotestReport('file:///tmp/out.json', 'http://localhost:8080'), false);
  assert.equal(diag.canPostAutotestReport('', 'http://localhost:8080'), false);
});

test('diag.summarizeBenchSamples / formatStandardDiagLines: 集計と標準テキスト行生成', () => {
  const s = diag.summarizeBenchSamples([16.0, 20.0, 26.0, 32.0, 40.0], [4.0, 6.0, 8.0, 10.0, 12.0]);
  assert.equal(s.count, 5);
  assert.equal(s.minMs, 16);
  assert.equal(s.maxMs, 40);
  assert.equal(s.medianMs, 26);
  assert.equal(s.p95Ms, 40);
  assert.equal(s.avgMs, 26.8);
  assert.equal(s.cpuAvgMs, 8);
  assert.equal(s.cpuMaxMs, 12);
  assert.deepEqual(s.hist, { le18: 1, b19_24: 1, b25_30: 1, b31_36: 1, gt36: 1 });

  const lines = diag.formatStandardDiagLines(
    {
      fps: 59.8,
      tier: 2,
      isMobile: true,
      worstMs: 18.4,
      cpuMs: 3.25,
      renW: 720,
      renH: 1280,
      outW: 720,
      outH: 1280,
      renderScale: 0.88,
      appliedDpr: 1.25,
      baseDpr: 1.5,
      targetFps: 60,
      perfCap30: false,
      expectedMs: 16.67,
      activeHdrFmt: 'RGBA16F',
      activeSamples: 2,
      drawCalls: 42,
      resting: false,
      audioReady: 14,
      audioTotal: 14,
      audioState: 'running',
      audioPeak: 0.123,
      errorCount: 0,
    },
    ['Extra: GYRO=granted']
  );
  assert.equal(lines.length, 5);
  assert.match(lines[0], /FPS: 59\.8 \| T2 \| mobile/);
  assert.match(lines[1], /Res: 720x1280 \/ Out: 720x1280 \(scale 0\.88\) DPR 1\.25\/1\.50/);
  assert.match(lines[2], /FBO: RGBA16F 2x \| DC: 42/);
  assert.match(lines[3], /Audio: 14\/14 \(running\) Peak: 0\.123 \| ERR:0/);
  assert.equal(lines[4], 'Extra: GYRO=granted');
});

test('diag.wrapAppTestMethods: 読み取り専用キー除外・getter 非発火・メソッド呼び出し時 onWake 発火', () => {
  const wakes = [];
  let getterEvalCount = 0;

  const target = {
    stats() { return { ok: true }; },
    getPowerState() { return { sleeping: true }; },
    setAngle(v) { return v * 2; },
  };
  Object.defineProperty(target, 'lazyGetter', {
    enumerable: true,
    get() {
      getterEvalCount++;
      return () => 'getter-fn';
    },
  });
  Object.defineProperty(target, 'frozenFn', {
    enumerable: true,
    writable: false,
    value() { return 'frozen'; },
  });

  diag.wrapAppTestMethods(target, (key) => wakes.push(key), diag.DEFAULT_READONLY_TEST_KEYS);
  assert.equal(getterEvalCount, 0, 'ラップ処理中に getter を評価しない');

  assert.deepEqual(target.stats(), { ok: true });
  assert.deepEqual(target.getPowerState(), { sleeping: true });
  assert.equal(target.frozenFn(), 'frozen');
  assert.deepEqual(wakes, [], '読み取り専用キーおよび書き込み不可キーは onWake しない');

  assert.equal(target.setAngle(21), 42);
  assert.deepEqual(wakes, ['setAngle'], '操作メソッド呼び出し時に onWake が発火');
});

test('diag.createDiagHud: runBench でステージ適用・計測・復元が行われること', async () => {
  let simTime = 1000;
  const textEl = { textContent: '' };
  const panelClasses = new Set();
  const panelEl = {
    classList: {
      toggle(cls, on) {
        if (on) panelClasses.add(cls);
        else panelClasses.delete(cls);
      },
    },
  };
  const hud = diag.createDiagHud({
    panelEl,
    textEl,
    now: () => simTime,
    requestAnimationFrameImpl: (cb) => Promise.resolve().then(() => {
      simTime += 16.5;
      cb(simTime);
    }),
  });

  const applied = [];
  let restored = 0;
  const res = await hud.runBench({
    frames: 4,
    warmup: 1,
    stages: [
      { name: 'tier2', tier: 2 },
      { name: 'tier0', tier: 0 },
    ],
    applyStage(st) {
      applied.push(st.name);
    },
    stepFrame(dt, st, isWarmup) {
      return { cpuMs: isWarmup ? 1.0 : (st.tier === 2 ? 4.0 : 2.0), qualityTier: st.tier, renW: 640, renH: 360 };
    },
    restore() {
      restored++;
    },
  });

  assert.equal(res.done, true);
  assert.deepEqual(applied, ['tier2', 'tier0']);
  assert.equal(restored, 1, '終了後に restore が 1 回呼ばれる');
  assert.equal(res.stages.length, 2);
  assert.equal(res.stages[0].name, 'tier2');
  assert.equal(res.stages[0].frames, 4);
  assert.equal(res.stages[0].avgCpuMs, 4);
  assert.equal(res.stages[1].avgCpuMs, 2);
  assert.equal(hud.isOpen(), true, '計測完了後に HUD を自動展開');
  assert.match(textEl.textContent, /BENCH 2\/2 stages/);
});

// ===========================================================================
// 6. optional/gyro-bridge.js 検証
// ===========================================================================

test('gyro: クォータニオン右 twist 分解・デッドゾーン・クランプ・ソフトリセンター・shouldSendGyroTilt', () => {
  // 基準姿勢（beta=30°, gamma=0°）から縦 4°・横 2° 傾けた状態と、
  // さらに画面法線（Z 軸）回り 35° ハンドル回しを加えた状態の pitch/yaw が厳密一致すること
  const base = gyro.computeGyroTiltQuat(0, 30, 0, 0, null).baseQuat;
  const tilted = gyro.computeGyroTiltQuat(0, 34, 2, 0, base);
  assert.ok(tilted.pitchDeg > 0 && tilted.pitchDeg <= gyro.GYRO_CLAMP_DEG);
  assert.ok(tilted.yawDeg > 0 && tilted.yawDeg <= gyro.GYRO_YAW_CLAMP_DEG);

  // 斜めに傾いた状態（beta=34, gamma=2）から画面法線回りの純粋な右 twist（screenAngle=90°）を加えても
  // pitch / yaw へのクロストーク漏れが厳密 0 であることを検証する
  const tiltedWithRoll = gyro.computeGyroTiltQuat(0, 34, 2, 90, base);
  assert.ok(Math.abs(tiltedWithRoll.rawPitchDeg - tilted.rawPitchDeg) < 1e-9, '斜め傾き＋ハンドル回しで pitch 漏れ 0');
  assert.ok(Math.abs(tiltedWithRoll.rawYawDeg - tilted.rawYawDeg) < 1e-9, '斜め傾き＋ハンドル回しで yaw 漏れ 0');
  assert.ok(Math.abs((tiltedWithRoll.rawRollDeg - tilted.rawRollDeg) + 90) < 1e-6, 'roll 成分のみ -90° 増加として分離');

  // 水平基準からの純粋な画面法線回り（alpha=45°）でも pitch / yaw 漏れ 0
  const flatBase = gyro.computeGyroTiltQuat(0, 0, 0, 0, null).baseQuat;
  const flatRoll = gyro.computeGyroTiltQuat(45, 0, 0, 0, flatBase);
  assert.ok(Math.abs(flatRoll.rawPitchDeg) < 1e-9, 'ハンドル回しで pitch 漏れ 0');
  assert.ok(Math.abs(flatRoll.rawYawDeg) < 1e-9, 'ハンドル回しで yaw 漏れ 0');
  assert.ok(Math.abs(Math.abs(flatRoll.rawRollDeg) - 45) < 1e-6);

  // デッドゾーン 0.6° とクランプ（±5° / ±3°）
  assert.equal(gyro.applyGyroDeadzoneClamp(0.59, 0.6, 5.0), 0);
  assert.equal(gyro.applyGyroDeadzoneClamp(-0.6, 0.6, 5.0), 0);
  assert.equal(Object.is(gyro.applyGyroDeadzoneClamp(-0.3, 0.6, 5.0), 0), true, '-0 を 0 へ正規化');
  assert.equal(gyro.applyGyroDeadzoneClamp(10.0, 0.6, 5.0), 5.0);
  assert.equal(gyro.applyGyroDeadzoneClamp(-10.0, 0.6, 3.0), -3.0);

  // ソフトリセンター: 縦 ±12° 以内は基準不変、18° 傾けると基準が追従
  const within = gyro.computeGyroTiltQuat(0, 40, 0, 0, base); // +10°
  assert.equal(within.recentered, false);
  assert.equal(within.baseQuat, base);
  const over = gyro.computeGyroTiltQuat(0, 48, 0, 0, base); // +18° > 12°
  assert.equal(over.recentered, true);
  assert.notEqual(over.baseQuat, base);

  // shouldSendGyroTilt ヒステリシス（稼働中 0.23° / スリープ 0.45°）
  const deg = (d) => d * Math.PI / 180;
  assert.equal(gyro.shouldSendGyroTilt(deg(0.20), 0, 0, 0, false), false);
  assert.equal(gyro.shouldSendGyroTilt(deg(0.25), 0, 0, 0, false), true);
  assert.equal(gyro.shouldSendGyroTilt(deg(0.35), 0, 0, 0, true), false);
  assert.equal(gyro.shouldSendGyroTilt(deg(0.50), 0, 0, 0, true), true);
});

test('gyro: storageEnabled=false で localStorage ゼロアクセスを厳守する', async () => {
  const zeroSt = createZeroTouchStorage();
  assert.equal(gyro.hasStoredGyroGrant(zeroSt, { storageEnabled: false }), false);
  gyro.saveStoredGyroGrant(zeroSt, { storageEnabled: false });
  gyro.clearStoredGyroGrant(zeroSt, { storageEnabled: false });

  const win = {
    addEventListener() {},
    removeEventListener() {},
    matchMedia: () => ({ matches: false }),
    DeviceOrientationEvent: {
      requestPermission: () => Promise.resolve('granted'),
    },
  };
  const bridge = gyro.createGyroBridge({
    win,
    doc: { addEventListener() {}, removeEventListener() {} },
    nav: { userAgent: 'Android Chrome/151.0', platform: 'Linux', maxTouchPoints: 5 },
    storageEnabled: false,
    storage: zeroSt,
  });
  bridge.autoEnable();
  await Promise.resolve();
  await Promise.resolve();
  assert.equal(bridge.getState().permissionState, 'granted');
  assert.equal(bridge.getState().storedGrant, false);
  assert.deepEqual(zeroSt.counts, { get: 0, set: 0, remove: 0 });
  bridge.dispose();
});

test('gyro.createGyroBridge: prefers-reduced-motion 最優先抑止（起動時および動的 ON 切替時）', () => {
  let changeHandler = null;
  const mql = {
    matches: true,
    addEventListener(ev, fn) { if (ev === 'change') changeHandler = fn; },
    removeEventListener() {},
  };
  let permCalled = 0;
  const win = {
    addEventListener() {},
    removeEventListener() {},
    matchMedia: (q) => (q === '(prefers-reduced-motion: reduce)' ? mql : { matches: false }),
    DeviceOrientationEvent: {
      requestPermission() {
        permCalled++;
        return Promise.resolve('granted');
      },
    },
  };

  // 起動時から reduce=true → requestPermission を呼ばず 'reduced'
  const b1 = gyro.createGyroBridge({
    win,
    doc: { addEventListener() {}, removeEventListener() {} },
    nav: { userAgent: 'Android Chrome/151.0', platform: 'Linux', maxTouchPoints: 5 },
    storageEnabled: false,
  });
  b1.autoEnable();
  assert.equal(b1.getState().permissionState, 'reduced');
  assert.equal(permCalled, 0);
  b1.dispose();

  // 稼働中に reduce が動的 ON → tilt(0, 0) を送って 'reduced' へ移行
  mql.matches = false;
  const sent = [];
  const winNoPerm = {
    listeners: {},
    addEventListener(ev, fn) { this.listeners[ev] = fn; },
    removeEventListener(ev) { delete this.listeners[ev]; },
    matchMedia: (q) => (q === '(prefers-reduced-motion: reduce)' ? mql : { matches: false }),
    DeviceOrientationEvent: {},
  };
  const b2 = gyro.createGyroBridge({
    win: winNoPerm,
    doc: { addEventListener() {}, removeEventListener() {} },
    nav: { userAgent: 'Android Chrome/130.0', platform: 'Linux', maxTouchPoints: 5 },
    storageEnabled: false,
    onTilt(p, y) { sent.push([p, y]); },
  });
  b2.autoEnable();
  assert.equal(b2.getState().permissionState, 'auto');
  b2.handleOrientationEvent({ alpha: 0, beta: 0, gamma: 0 });
  b2.flushPending();
  b2.handleOrientationEvent({ alpha: 0, beta: 4, gamma: 0 });
  b2.flushPending();
  assert.equal(sent.length, 1);
  assert.ok(sent[0][0] > 0);

  changeHandler({ matches: true });
  assert.equal(b2.getState().permissionState, 'reduced');
  assert.deepEqual(sent[sent.length - 1], [0, 0], 'reduce 動的 ON で傾き 0 リセット送信');
  b2.dispose();
});

test('gyro.createGyroBridge: 非 Apple / Chrome 151+ 起動時サイレント自動許可＆失敗時 idle フォールバック', async () => {
  const navAndroid = { userAgent: 'Mozilla/5.0 (Linux; Android 15) Chrome/151.0 Mobile', platform: 'Linux', maxTouchPoints: 5 };
  const makeWin = (reqImpl) => ({
    listeners: {},
    addEventListener(ev, fn) { this.listeners[ev] = fn; },
    removeEventListener(ev) { delete this.listeners[ev]; },
    matchMedia: () => ({ matches: false }),
    DeviceOrientationEvent: { requestPermission: reqImpl },
  });

  // 1) サイレント許可成功
  const st1 = createMemoryStorage();
  const bOk = gyro.createGyroBridge({
    win: makeWin(() => Promise.resolve('granted')),
    doc: { addEventListener() {}, removeEventListener() {} },
    nav: navAndroid,
    storage: st1,
  });
  bOk.autoEnable();
  await Promise.resolve();
  await Promise.resolve();
  assert.equal(bOk.getState().permissionState, 'granted');
  assert.equal(bOk.getState().listenerActive, true);
  assert.equal(bOk.getState().storedGrant, true);
  bOk.dispose();

  // 2) reject（要ユーザー操作等）→ permissionAttempted を消費せず 'idle' フォールバック
  const bFail = gyro.createGyroBridge({
    win: makeWin(() => Promise.reject(new Error('NotAllowedError'))),
    doc: { addEventListener() {}, removeEventListener() {} },
    nav: navAndroid,
    storageEnabled: false,
  });
  bFail.autoEnable();
  await Promise.resolve();
  await Promise.resolve();
  assert.equal(bFail.getState().permissionState, 'idle');
  assert.equal(bFail.getState().permissionAttempted, false);
  assert.equal(bFail.getState().listenerActive, false);
  bFail.dispose();
});

test('gyro.createGyroBridge: Apple タッチ端末の過去許可初回タップ復元・Safari/PWA 別案内・flushPending/resetBase', async () => {
  const navIpad = {
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605.1.15',
    platform: 'MacIntel',
    maxTouchPoints: 5,
  };
  const docListeners = new Map();
  const mockDoc = {
    addEventListener(ev, fn) { docListeners.set(ev, fn); },
    removeEventListener(ev) { docListeners.delete(ev); },
  };
  let permResponse = 'granted';
  let permCalls = 0;
  const mockWin = {
    listeners: {},
    addEventListener(ev, fn) { this.listeners[ev] = fn; },
    removeEventListener(ev) { delete this.listeners[ev]; },
    matchMedia: () => ({ matches: false }),
    DeviceOrientationEvent: {
      requestPermission() {
        permCalls++;
        return Promise.resolve(permResponse);
      },
    },
  };

  // 過去許可済み（storedGrant='1'）: autoEnable では requestPermission せず、初回クリックで自動復元
  const st = createMemoryStorage({ [gyro.GYRO_GRANTED_STORAGE_KEY]: '1' });
  const sent = [];
  const bridge = gyro.createGyroBridge({
    win: mockWin,
    doc: mockDoc,
    nav: navIpad,
    storage: st,
    onTilt(p, y) { sent.push([p, y]); },
  });
  bridge.autoEnable();
  assert.equal(permCalls, 0, 'Apple 端末では起動時無操作 requestPermission しない');
  assert.equal(bridge.getState().storedGestureAttached, true);

  // 初回タップ（click）発火で同期的に requestPermission() が呼ばれ復元される
  docListeners.get('click')({ target: null });
  await Promise.resolve();
  await Promise.resolve();
  assert.equal(permCalls, 1);
  assert.equal(bridge.getState().permissionState, 'granted');
  assert.equal(bridge.getState().listenerActive, true);

  // flushPending（複数イベントを最新 1 件に合流）と resetBase
  bridge.handleOrientationEvent({ alpha: 0, beta: 0, gamma: 0 });
  bridge.flushPending(); // 基準登録
  bridge.handleOrientationEvent({ alpha: 0, beta: 2, gamma: 0 });
  bridge.handleOrientationEvent({ alpha: 0, beta: 4, gamma: 0 }); // 後ろの値で上書き合流
  assert.equal(sent.length, 0, 'flushPending 前は未送信');
  bridge.flushPending();
  assert.equal(sent.length, 1);
  const rad4 = (4 - 0.6) * Math.PI / 180;
  assert.ok(Math.abs(sent[0][0] - rad4) < 1e-6);

  // resetBase 後は次のイベントが新しい基準になり、傾き 0 へ復帰後その姿勢からの相対傾きとして計算される
  bridge.resetBase();
  bridge.handleOrientationEvent({ alpha: 0, beta: 40, gamma: 0 });
  bridge.flushPending();
  assert.equal(sent.length, 2, 'resetBase 直後の初回サンプルで傾き 0 へ復帰');
  assert.deepEqual(sent[1], [0, 0]);
  bridge.handleOrientationEvent({ alpha: 0, beta: 44, gamma: 0 });
  bridge.flushPending();
  assert.equal(sent.length, 3);
  assert.ok(Math.abs(sent[2][0] - rad4) < 1e-6, '新基準（beta=40）からの相対 +4° として計算される');
  bridge.dispose();

  // 拒否＋再確認ブロック時の Safari タブ案内 vs PWA スタンドアロン案内
  permResponse = 'denied';
  const makeDeniedBridge = (standalone) => gyro.createGyroBridge({
    win: mockWin,
    doc: mockDoc,
    nav: navIpad,
    storageEnabled: false,
    isStandalone: () => standalone,
  });
  const bSafari = makeDeniedBridge(false);
  bSafari.retryPermission();
  await Promise.resolve();
  await Promise.resolve();
  const uiSafari = bSafari.getUiModel();
  assert.equal(uiSafari.visible, true);
  assert.match(uiSafari.hint, /新しいタブ/);
  bSafari.dispose();

  const bPwa = makeDeniedBridge(true);
  bPwa.retryPermission();
  await Promise.resolve();
  await Promise.resolve();
  const uiPwa = bPwa.getUiModel();
  assert.equal(uiPwa.visible, true);
  assert.match(uiPwa.hint, /完全終了/);
  assert.notEqual(uiSafari.hint, uiPwa.hint);
  bPwa.dispose();
});

// ===========================================================================
// 7. build_single.py 実プロセス実行検証
// ===========================================================================

test('build_single.py: 全 5 モジュール連結・--replace 置換・WASM Base64 埋め込みと vm ロード検証', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'blood3d-host-test-'));
  try {
    const tplPath = path.join(tmpDir, 'template.html');
    const wasmPath = path.join(tmpDir, 'dummy.wasm');
    const outPath = path.join(tmpDir, 'index.html');

    const wasmBytes = Buffer.from([0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00]);
    fs.writeFileSync(wasmPath, wasmBytes);
    fs.writeFileSync(
      tplPath,
      [
        '<!doctype html>',
        '<html><head><title>__APP_TITLE__</title></head><body>',
        '<script>',
        '/* __BLOOD3D_HOST_JS__ */',
        'const WASM_B64 = "__WASM_BASE64__";',
        'const BUILD_TAG = "__BUILD_TAG__";',
        '</script>',
        '</body></html>',
      ].join('\n'),
      'utf8'
    );

    const stdout = execFileSync(
      'python',
      [
        BUILD_SCRIPT,
        '--template', tplPath,
        '--wasm', wasmPath,
        '--output', outPath,
        '--modules', MODULE_REL_PATHS.join(','),
        '--replace', '__APP_TITLE__=Blood3D Test',
        '--replace', '__BUILD_TAG__=v1-ok',
        '--label', 'test-bundle',
      ],
      { encoding: 'utf8' }
    );

    assert.match(stdout, /\[test-bundle\] WASM size: 8 bytes raw/);
    assert.match(stdout, /Host modules \(5\)/);

    const html = fs.readFileSync(outPath, 'utf8');
    assert.ok(html.includes('<title>Blood3D Test</title>'));
    assert.ok(html.includes('const BUILD_TAG = "v1-ok";'));
    assert.ok(html.includes(wasmBytes.toString('base64')));
    for (const rel of MODULE_REL_PATHS) {
      assert.ok(html.includes('/* --- blood3d-host: ' + rel + ' --- */'), rel + ' が連結されていること');
    }

    // 出力 HTML 内の <script> を vm で評価して全 5 名前空間が動作することを確認
    const m = /<script>([\s\S]*?)<\/script>/.exec(html);
    assert.ok(m, '<script> タグが 1 対で閉じていること');
    const sandbox = {
      console, setTimeout, clearTimeout, URL, TextDecoder,
      Float32Array, Uint8Array, Uint32Array, Map, Set, Promise,
    };
    sandbox.globalThis = sandbox;
    sandbox.window = sandbox;
    vm.runInNewContext(m[1], sandbox);
    for (const ns of ['drs', 'webgl', 'audio', 'diag', 'gyro']) {
      assert.ok(sandbox.Blood3DHost && sandbox.Blood3DHost[ns], 'バンドル出力に Blood3DHost.' + ns + ' が存在');
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('build_single.py: </script 注入時と未展開プレースホルダー検出時に非ゼロ終了すること', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'blood3d-host-err-'));
  try {
    const wasmPath = path.join(tmpDir, 'dummy.wasm');
    const outPath = path.join(tmpDir, 'out.html');
    fs.writeFileSync(wasmPath, Buffer.from([0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00]));

    // 1) --replace に </script 注入 → 非ゼロ終了
    const tpl1 = path.join(tmpDir, 'tpl1.html');
    fs.writeFileSync(tpl1, '<script>/* __BLOOD3D_HOST_JS__ */\n"__WASM_BASE64__";\n"__DATA__";</script>', 'utf8');
    assert.throws(
      () => execFileSync(
        'python',
        [
          BUILD_SCRIPT,
          '--template', tpl1,
          '--wasm', wasmPath,
          '--output', outPath,
          '--modules', 'drs.js',
          '--replace', '__DATA__=ok</ScRiPt><script>evil()',
        ],
        { encoding: 'utf8', stdio: 'pipe' }
      ),
      (err) => err.status !== 0 && /Unsafe '<\/script'/.test(String(err.stderr))
    );

    // 2) 未展開プレースホルダー残存（__WASM_BASE64__ が 2 箇所あり 1 箇所残る）→ 非ゼロ終了
    const tpl2 = path.join(tmpDir, 'tpl2.html');
    fs.writeFileSync(
      tpl2,
      '<script>/* __BLOOD3D_HOST_JS__ */\nconst a="__WASM_BASE64__";\nconst b="__WASM_BASE64__";</script>',
      'utf8'
    );
    assert.throws(
      () => execFileSync(
        'python',
        [
          BUILD_SCRIPT,
          '--template', tpl2,
          '--wasm', wasmPath,
          '--output', outPath,
          '--modules', 'drs.js',
        ],
        { encoding: 'utf8', stdio: 'pipe' }
      ),
      (err) => err.status !== 0 && /Unexpanded placeholder/.test(String(err.stderr))
    );

    // 3) 必須プレースホルダー欠落 → 非ゼロ終了
    const tpl3 = path.join(tmpDir, 'tpl3.html');
    fs.writeFileSync(tpl3, '<script>/* __BLOOD3D_HOST_JS__ */</script>', 'utf8');
    assert.throws(
      () => execFileSync(
        'python',
        [
          BUILD_SCRIPT,
          '--template', tpl3,
          '--wasm', wasmPath,
          '--output', outPath,
          '--modules', 'drs.js',
        ],
        { encoding: 'utf8', stdio: 'pipe' }
      ),
      (err) => err.status !== 0 && /missing in template/.test(String(err.stderr))
    );
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
