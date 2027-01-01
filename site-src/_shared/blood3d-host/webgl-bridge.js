(function (root) {
  'use strict';

  // Blood 3D 共通ホスト基盤: モバイル判定・画素予算・WebGL2 取得・FFI v1 GL ラッパー・復帰制御
  var DEFAULT_MOBILE_MAX_PIXELS = 1100000;
  var MOBILE_MAX_PIXELS_MIN = 300000;
  var MOBILE_MAX_PIXELS_MAX = 4000000;
  var DEFAULT_RETRY_DELAYS = [0, 150, 400, 900];
  var DEFAULT_GL_ATTRS = {
    antialias: false,
    alpha: false,
    depth: false,
    stencil: false,
    preserveDrawingBuffer: false,
    powerPreference: 'high-performance',
  };
  var DEFAULT_VERTEX_STRIDE = 14 * 4;
  var DEFAULT_VERTEX_LAYOUT = [
    { index: 0, size: 3, offset: 0 },
    { index: 1, size: 3, offset: 12 },
    { index: 2, size: 2, offset: 24 },
    { index: 3, size: 3, offset: 32 },
    { index: 4, size: 3, offset: 44 },
  ];

  // Apple タッチ端末（iPhone / iPad / iPod および iPadOS の Mac 表記＋マルチタッチ）を判定する
  function isAppleTouchDevice(nav) {
    var n = nav || (typeof navigator !== 'undefined' ? navigator : null);
    if (!n) return false;
    var ua = String(n.userAgent || '');
    var platform = String(n.platform || '');
    var touchPoints = Number(n.maxTouchPoints) || 0;
    if (/iPhone|iPad|iPod/i.test(ua)) return true;
    return ((/Mac/i.test(platform) || /Macintosh/i.test(ua)) && touchPoints > 1);
  }

  // モバイル／タブレット判定（タッチ搭載 Windows ノート誤認防止のため any-pointer: coarse は使用しない）
  function detectMobileDevice(win, nav, urlOpts) {
    var u = urlOpts || {};
    var urlQuality = String(u.urlQuality || '').toLowerCase();
    if (urlQuality === 'mobile') return true;
    if (urlQuality === 'desktop') return false;
    if (u.urlMobile === '1') return true;
    if (u.urlMobile === '0') return false;

    var w = win || (typeof window !== 'undefined' ? window : null);
    var n = nav || (w && w.navigator) || (typeof navigator !== 'undefined' ? navigator : null);
    if (isAppleTouchDevice(n)) return true;
    if (w && typeof w.matchMedia === 'function') {
      try {
        var mq = w.matchMedia('(pointer: coarse)');
        if (mq && mq.matches) return true;
      } catch (_) {}
    }
    var ua = String((n && n.userAgent) || '');
    return /Android|iPhone|iPad|iPod|Mobile/i.test(ua);
  }

  // モバイル向け総画素数予算を解決する（非モバイル時は上限なしの Infinity を返す）
  function resolveMaxMobileOutPixels(isMobile, urlMaxPx, defaultMaxPx) {
    if (!isMobile) return Infinity;
    var fallbackNum = Number(defaultMaxPx);
    var fallback = (Number.isFinite(fallbackNum) && fallbackNum > 0)
      ? Math.max(MOBILE_MAX_PIXELS_MIN, Math.min(MOBILE_MAX_PIXELS_MAX, Math.round(fallbackNum)))
      : DEFAULT_MOBILE_MAX_PIXELS;
    if (urlMaxPx === null || urlMaxPx === undefined || urlMaxPx === '') return fallback;
    var n = Number(urlMaxPx);
    if (!Number.isFinite(n)) return fallback;
    return Math.max(MOBILE_MAX_PIXELS_MIN, Math.min(MOBILE_MAX_PIXELS_MAX, Math.round(n)));
  }

  // 画素数予算キャップを適用した実効 DPR を計算する
  function computeEffectiveDpr(opts) {
    var o = opts || {};
    var raw = Number(o.dpr !== undefined ? o.dpr : o.rawDpr);
    var safeDpr = (Number.isFinite(raw) && raw > 0) ? raw : 1;
    var cssW = Math.max(1, Number(o.cssW) || 1);
    var cssH = Math.max(1, Number(o.cssH) || 1);
    if (!o.isMobile) {
      var desktopCap = (Number.isFinite(o.desktopMaxDpr) && o.desktopMaxDpr > 0) ? o.desktopMaxDpr : 2.0;
      var baseDesk = Math.min(desktopCap, safeDpr);
      var maxDeskPx = Number(o.maxDesktopOutPixels);
      if (Number.isFinite(maxDeskPx) && maxDeskPx > 0) {
        var deskMin = (Number.isFinite(o.desktopMinDpr) && o.desktopMinDpr > 0) ? o.desktopMinDpr : 0.5;
        var deskBudget = Math.sqrt(maxDeskPx / (cssW * cssH));
        if (deskBudget < baseDesk) {
          return Math.max(Math.min(deskMin, baseDesk), deskBudget);
        }
      }
      return baseDesk;
    }

    var mobileCap = (Number.isFinite(o.mobileMaxDpr) && o.mobileMaxDpr > 0) ? o.mobileMaxDpr : 1.5;
    var mobileMin = (Number.isFinite(o.mobileMinDpr) && o.mobileMinDpr > 0) ? o.mobileMinDpr : 0.5;
    var maxPx = Number(o.maxMobileOutPixels);
    var budget = (Number.isFinite(maxPx) && maxPx > 0) ? Math.sqrt(maxPx / (cssW * cssH)) : Infinity;
    return Math.max(mobileMin, Math.min(mobileCap, safeDpr, budget));
  }

  // レンダリング解像度・出力キャンバス寸法を算出する（既定 outMatchesRender: true で outW=rw, outH=rh）
  function computeCanvasDimensions(opts) {
    var o = opts || {};
    var cssW = Math.max(1, Math.round(Number(o.cssW) || 1));
    var cssH = Math.max(1, Math.round(Number(o.cssH) || 1));
    var raw = Number(o.dpr !== undefined ? o.dpr : o.rawDpr);
    var safeDpr = (Number.isFinite(raw) && raw > 0) ? raw : 1;
    var mobileCap = (Number.isFinite(o.mobileMaxDpr) && o.mobileMaxDpr > 0) ? o.mobileMaxDpr : 1.5;
    var desktopCap = (Number.isFinite(o.desktopMaxDpr) && o.desktopMaxDpr > 0) ? o.desktopMaxDpr : 2.0;
    var baseDpr = Math.min(o.isMobile ? mobileCap : desktopCap, safeDpr);
    var appliedDpr = computeEffectiveDpr(o);
    var scaleRaw = Number(o.renderScale);
    var scale = (Number.isFinite(scaleRaw) && scaleRaw > 0)
      ? Math.max(0.25, Math.min(1.0, scaleRaw))
      : 1.0;
    var fullW = Math.max(1, Math.round(cssW * appliedDpr));
    var fullH = Math.max(1, Math.round(cssH * appliedDpr));
    // Desktop 総画素上限適用時、四捨五入の端数繰り上げで上限を僅かに超過しないよう切り下げ補正する
    var maxDeskPx = !o.isMobile ? Number(o.maxDesktopOutPixels) : Infinity;
    if (!o.isMobile && Number.isFinite(maxDeskPx) && maxDeskPx > 0 && (fullW * fullH) > maxDeskPx) {
      var deskMin = (Number.isFinite(o.desktopMinDpr) && o.desktopMinDpr > 0) ? o.desktopMinDpr : 0.5;
      if (appliedDpr > deskMin + 1e-9) {
        fullW = Math.max(1, Math.floor(cssW * appliedDpr));
        fullH = Math.max(1, Math.floor(cssH * appliedDpr));
      }
    }
    var renW = Math.max(1, Math.round(fullW * scale));
    var renH = Math.max(1, Math.round(fullH * scale));
    var outMatchesRender = o.outMatchesRender !== undefined ? !!o.outMatchesRender : true;
    var outW = outMatchesRender ? renW : fullW;
    var outH = outMatchesRender ? renH : fullH;
    return {
      cssW: cssW,
      cssH: cssH,
      baseDpr: baseDpr,
      appliedDpr: appliedDpr,
      renderScale: scale,
      fullW: fullW,
      fullH: fullH,
      renW: renW,
      renH: renH,
      outW: outW,
      outH: outH,
    };
  }

  var SOFTWARE_RENDERER_RE = /SwiftShader|llvmpipe|Software|Basic Render Driver|Microsoft Basic|Mesa OffScreen|Google SwiftShader/i;
  var LOW_DESKTOP_GPU_RE = /Intel.*(UHD|HD Graphics)|Celeron|Atom|Mali|Adreno(?:\s*\(TM\))?\s*[345]/i;
  var OLD_MOBILE_GPU_RE = /Adreno(?:\s*\(TM\))?\s*[2345]\d{2}|Mali-(?:4\d\d|T\d+|G[35]\d|G7[12]\b)|PowerVR\s*(?:SGX|(?:Rogue\s*)?GE8\d\d)|Apple\s*A(?:[789]|10)\b/i;

  // WebGL2 コンテキストから最大テクスチャサイズ・レンダラ名・ソフトウェアレンダラ判定を安全に取得する
  function detectGpuInfo(gl) {
    var maxTextureSize = 2048;
    var rendererName = '';
    var vendorName = '';
    var unmasked = false;

    if (gl && typeof gl.getParameter === 'function') {
      if (gl.MAX_TEXTURE_SIZE !== undefined) {
        try {
          var mts = Number(gl.getParameter(gl.MAX_TEXTURE_SIZE));
          if (Number.isFinite(mts) && mts > 0) maxTextureSize = mts | 0;
        } catch (_) {}
      }
      if (typeof gl.getExtension === 'function') {
        try {
          var dbg = gl.getExtension('WEBGL_debug_renderer_info');
          if (dbg) {
            if (dbg.UNMASKED_RENDERER_WEBGL !== undefined) {
              var ur = gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL);
              if (ur) {
                rendererName = String(ur);
                unmasked = true;
              }
            }
            if (dbg.UNMASKED_VENDOR_WEBGL !== undefined) {
              var uv = gl.getParameter(dbg.UNMASKED_VENDOR_WEBGL);
              if (uv) vendorName = String(uv);
            }
          }
        } catch (_) {}
      }
      if (!rendererName && gl.RENDERER !== undefined) {
        try {
          var r = gl.getParameter(gl.RENDERER);
          if (r) rendererName = String(r);
        } catch (_) {}
      }
      if (!vendorName && gl.VENDOR !== undefined) {
        try {
          var v = gl.getParameter(gl.VENDOR);
          if (v) vendorName = String(v);
        } catch (_) {}
      }
    }

    return {
      maxTextureSize: maxTextureSize,
      rendererName: rendererName,
      vendorName: vendorName,
      isSoftwareRenderer: SOFTWARE_RENDERER_RE.test(rendererName),
      unmasked: unmasked,
    };
  }

  // 端末・GPU 特性から 4 段階デバイスプロファイル（ultra-low / mobile / low-desktop / high-desktop）を判定する
  function detectDeviceProfile(win, nav, gl, opts) {
    var o = opts || {};
    var w = win || (typeof window !== 'undefined' ? window : null);
    var n = nav || (w && w.navigator) || (typeof navigator !== 'undefined' ? navigator : null);
    var gpu = detectGpuInfo(gl);
    var urlQuality = String(o.urlQuality || '').toLowerCase();
    var isMobile = (o.isMobile !== undefined)
      ? !!o.isMobile
      : detectMobileDevice(w, n, { urlQuality: o.urlQuality, urlMobile: o.urlMobile });
    var ua = String((n && n.userAgent) || '');
    var isChromebook = /CrOS/i.test(ua);
    var rawMem = Number(n && n.deviceMemory);
    var deviceMemory = (Number.isFinite(rawMem) && rawMem > 0) ? rawMem : 0;
    var rawCores = Number(n && n.hardwareConcurrency);
    var hardwareConcurrency = (Number.isFinite(rawCores) && rawCores > 0) ? rawCores : 0;
    var ignoreSw = !!o.ignoreSoftwareRenderer;

    var isUltraLow = !!(gl && ((!ignoreSw && gpu.isSoftwareRenderer) || gpu.maxTextureSize <= 2048));
    var isLowDesktop = !isMobile && (
      isChromebook
      || (deviceMemory > 0 && deviceMemory <= 4)
      || (hardwareConcurrency > 0 && hardwareConcurrency <= 4 && LOW_DESKTOP_GPU_RE.test(gpu.rendererName))
    );

    var profile;
    if (urlQuality === 'ultra-low') {
      profile = 'ultra-low';
    } else if (urlQuality === 'low-desktop') {
      profile = 'low-desktop';
    } else if (urlQuality === 'high-desktop') {
      profile = 'high-desktop';
    } else if (isUltraLow) {
      profile = 'ultra-low';
    } else if (isMobile) {
      profile = 'mobile';
    } else if (isLowDesktop) {
      profile = 'low-desktop';
    } else {
      profile = 'high-desktop';
    }

    var recommendedTier;
    var maxOutPixels;
    var maxDpr;
    var useHighResTextures;
    var preferDefaultPower;
    var cap30Default;

    if (profile === 'ultra-low') {
      recommendedTier = 0;
      maxOutPixels = 650000;
      maxDpr = 1.0;
      useHighResTextures = false;
      preferDefaultPower = true;
      cap30Default = true;
    } else if (profile === 'mobile') {
      var lowMobile = (deviceMemory > 0 && deviceMemory <= 3) || OLD_MOBILE_GPU_RE.test(gpu.rendererName);
      recommendedTier = lowMobile ? 1 : 2;
      maxOutPixels = 1200000;
      maxDpr = 1.5;
      useHighResTextures = false;
      preferDefaultPower = true;
      cap30Default = false;
    } else if (profile === 'low-desktop') {
      recommendedTier = 1;
      maxOutPixels = 1600000;
      maxDpr = 1.5;
      useHighResTextures = false;
      preferDefaultPower = true;
      cap30Default = false;
    } else {
      recommendedTier = 2;
      maxOutPixels = 2800000;
      maxDpr = 2.0;
      useHighResTextures = true;
      preferDefaultPower = false;
      cap30Default = false;
    }

    if (o.urlTier !== null && o.urlTier !== undefined && o.urlTier !== '') {
      var parsedTier = parseInt(String(o.urlTier), 10);
      if (Number.isFinite(parsedTier)) {
        recommendedTier = Math.max(0, parsedTier);
      }
    }

    return {
      profile: profile,
      isMobile: isMobile,
      isChromebook: isChromebook,
      recommendedTier: recommendedTier,
      maxOutPixels: maxOutPixels,
      maxDpr: maxDpr,
      useHighResTextures: useHighResTextures,
      preferDefaultPower: preferDefaultPower,
      cap30Default: cap30Default,
      deviceMemory: deviceMemory,
      hardwareConcurrency: hardwareConcurrency,
      gpu: gpu,
    };
  }

  // gl_resolve の flags 解析（FFI v1 既定: bit0 === 1 で withDepth。invertBit0=true で旧 bit0 意味を吸収）
  function parseGlResolveFlags(flags, invertBit0) {
    var f = flags >>> 0;
    var bit0 = (f & 1) !== 0;
    var withDepth = invertBit0 ? !bit0 : bit0;
    return {
      withDepth: withDepth,
      colorOnly: !withDepth,
      flags: f,
    };
  }

  function buildGlAttempts(attrs) {
    var base = Object.assign({}, DEFAULT_GL_ATTRS, attrs || {});
    var fallbackDefault = Object.assign({}, base, { powerPreference: 'default' });
    var fallbackMinimal = {
      antialias: base.antialias,
      alpha: base.alpha,
      depth: base.depth,
      stencil: base.stencil,
      preserveDrawingBuffer: base.preserveDrawingBuffer,
    };
    return [base, fallbackDefault, fallbackMinimal];
  }

  function tryAcquireOnce(canvas, attempts) {
    if (!canvas || typeof canvas.getContext !== 'function') return null;
    for (var i = 0; i < attempts.length; i++) {
      try {
        var ctx = canvas.getContext('webgl2', attempts[i]);
        if (ctx && (typeof ctx.isContextLost !== 'function' || !ctx.isContextLost())) {
          return ctx;
        }
      } catch (_) {}
    }
    return null;
  }

  // WebGL2 コンテキストを多段属性フォールバック＋最大 maxRetries 回リトライで取得する
  async function acquireWebGL2WithRetry(canvas, attrs, maxRetries) {
    var retries = (Number.isFinite(maxRetries) && maxRetries >= 1) ? Math.floor(maxRetries) : 4;
    var attempts = buildGlAttempts(attrs);
    for (var i = 0; i < retries; i++) {
      var delay = i < DEFAULT_RETRY_DELAYS.length
        ? DEFAULT_RETRY_DELAYS[i]
        : DEFAULT_RETRY_DELAYS[DEFAULT_RETRY_DELAYS.length - 1];
      if (delay > 0) {
        await new Promise(function (resolve) { setTimeout(resolve, delay); });
      }
      var ctx = tryAcquireOnce(canvas, attempts);
      if (ctx) return ctx;
    }
    return null;
  }

  // GPU 事前ベイクを setTimeout(0) で段階実行し、途中中断（isAborted）を安全に扱う
  async function bakeStagesAsync(stageCount, runStage, opts) {
    var o = opts || {};
    var count = Math.max(0, Math.floor(Number(stageCount) || 0));
    var yieldMs = (Number.isFinite(o.yieldMs) && o.yieldMs >= 0) ? o.yieldMs : 0;
    if (typeof o.onPendingChange === 'function') o.onPendingChange(true);
    var completedStages = 0;
    try {
      for (var s = 0; s < count; s++) {
        if (typeof o.isAborted === 'function' && o.isAborted()) {
          return { completed: false, completedStages: completedStages, aborted: true };
        }
        if (typeof o.onStageStart === 'function') o.onStageStart(s, count);
        if (typeof runStage === 'function') {
          await runStage(s);
        }
        completedStages = s + 1;
        if (typeof o.onStageDone === 'function') o.onStageDone(s, count);
        if (s < count - 1) {
          await new Promise(function (resolve) { setTimeout(resolve, yieldMs); });
        }
      }
      return { completed: true, completedStages: completedStages, aborted: false };
    } finally {
      if (typeof o.onPendingChange === 'function') o.onPendingChange(false);
    }
  }

  // FFI v1 WebGL2 ブリッジ生成
  function createWebGLBridge(config) {
    var cfg = config || {};
    var getMemory = (typeof cfg.getMemory === 'function') ? cfg.getMemory : function () { return cfg.memory || null; };
    var getIsMobile = (typeof cfg.isMobile === 'function') ? cfg.isMobile : function () { return !!cfg.isMobile; };
    var onError = (typeof cfg.onError === 'function')
      ? cfg.onError
      : function (msg) {
          if (typeof console !== 'undefined' && console.error) console.error('[blood3d-webgl]', msg);
        };
    var onHostStatus = (typeof cfg.onHostStatus === 'function') ? cfg.onHostStatus : null;
    var onInitGlState = (typeof cfg.onInitGlState === 'function') ? cfg.onInitGlState : null;
    var shouldInvalidateCompositeDepth = (typeof cfg.shouldInvalidateCompositeDepth === 'function')
      ? cfg.shouldInvalidateCompositeDepth
      : function () { return false; };
    var invertResolveBit0 = !!cfg.invertResolveBit0;
    var legacyBakeTargetKinds = !!cfg.legacyBakeTargetKinds;
    var anisotropic1024Override = cfg.anisotropic1024Override || false;
    var mobileMaxSamples = Number.isFinite(cfg.mobileMaxSamples) ? cfg.mobileMaxSamples : 2;
    var desktopMaxSamples = Number.isFinite(cfg.desktopMaxSamples) ? cfg.desktopMaxSamples : 4;
    var clearColor = (Array.isArray(cfg.clearColor) && cfg.clearColor.length >= 4)
      ? cfg.clearColor
      : [0.05, 0.032, 0.018, 1.0];
    var vertexLayout = (Array.isArray(cfg.vertexLayout) && cfg.vertexLayout.length > 0)
      ? cfg.vertexLayout
      : DEFAULT_VERTEX_LAYOUT;
    var vertexStride = (Number.isFinite(cfg.vertexStride) && cfg.vertexStride > 0)
      ? cfg.vertexStride
      : DEFAULT_VERTEX_STRIDE;

    var gl = null;
    var extColorFloat = null;
    var extColorHalf = null;
    var extAniso = null;
    var maxAniso = 1;
    var anisoStatic = 1;
    var anisoPaper = 1;
    var maxSamples = 0;
    var floatLinear = false;
    var halfLinear = false;
    var hdrColorSupported = false;
    var activeSamples = 0;
    var activeHdrFmt = 'RGBA8';
    var emptyVao = null;
    var contextLost = false;
    var restoreCount = 0;
    var currentProg = 0;
    var drawCalls = 0;
    var lastResolvedTarget = 0;
    var compositeInvalidateTarget = 0;
    var supportsUniformSrcOffset = false;

    // WASM 線形メモリビューキャッシュ（メモリ grow 等で buffer 参照または byteLength が変化した時のみ再生成）
    var cachedBuf = null;
    var cachedBufLen = -1;
    var cachedU8 = null;
    var cachedU32 = null;
    var cachedF32 = null;

    var programs = [null];
    var uniformLocs = [null];
    var meshes = [null];
    var textures = [null];
    var targets = [null];
    var staticStrCache = new Map();
    var td = (typeof TextDecoder !== 'undefined') ? new TextDecoder('utf-8') : null;

    function isGlReady() {
      return !!(gl && !contextLost && (typeof gl.isContextLost !== 'function' || !gl.isContextLost()));
    }

    function memBuffer() {
      var mem = getMemory();
      return mem ? mem.buffer : null;
    }

    function ensureCachedBuf() {
      var buf = memBuffer();
      if (!buf) return null;
      var blen = buf.byteLength;
      if (buf !== cachedBuf || blen !== cachedBufLen) {
        cachedBuf = buf;
        cachedBufLen = blen;
        cachedU8 = null;
        cachedU32 = null;
        cachedF32 = null;
      }
      return buf;
    }

    function memU8() {
      var buf = ensureCachedBuf();
      if (!buf) return null;
      if (!cachedU8) cachedU8 = new Uint8Array(buf);
      return cachedU8;
    }

    function memU32() {
      var buf = ensureCachedBuf();
      if (!buf) return null;
      if (!cachedU32) cachedU32 = new Uint32Array(buf);
      return cachedU32;
    }

    function memF32() {
      var buf = ensureCachedBuf();
      if (!buf) return null;
      if (!cachedF32) cachedF32 = new Float32Array(buf);
      return cachedF32;
    }

    // WebGL2 標準の uniform*fv(loc, data, srcOffset, srcLength) ゼロアロケーション転送対応を判定する
    function detectUniformSrcOffsetSupport(ctx) {
      if (cfg.useUniformSrcOffset !== undefined) return !!cfg.useUniformSrcOffset;
      if (!ctx) return false;
      if (typeof WebGL2RenderingContext !== 'undefined' && ctx instanceof WebGL2RenderingContext) {
        return true;
      }
      if (ctx._supportsUniformSrcOffset === true) return true;
      var fn = ctx.uniform1fv;
      if (typeof fn === 'function') {
        if (fn.length >= 4) return true;
        try {
          if (Function.prototype.toString.call(fn).indexOf('[native code]') >= 0) return true;
        } catch (_) {}
      }
      var mfn = ctx.uniformMatrix4fv;
      if (typeof mfn === 'function' && mfn.length >= 5) return true;
      return false;
    }

    function decodeBytes(bytes) {
      if (td) return td.decode(bytes);
      var s = '';
      for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
      return s;
    }

    function readStr(ptr, len) {
      var p = ptr >>> 0;
      var n = len >>> 0;
      return decodeBytes(memU8().subarray(p, p + n));
    }

    // uniform 名など WASM 静的文字列のデコード結果を ptr:len キーでキャッシュする
    function readStaticStr(ptr, len) {
      var p = ptr >>> 0;
      var n = len >>> 0;
      var key = p + ':' + n;
      var s = staticStrCache.get(key);
      if (s === undefined) {
        if (staticStrCache.size > 4096) staticStrCache.clear();
        s = decodeBytes(memU8().subarray(p, p + n));
        staticStrCache.set(key, s);
      }
      return s;
    }

    function compileShader(type, src) {
      if (!isGlReady()) return null;
      var sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        var log = gl.getShaderInfoLog(sh) || 'unknown shader error';
        gl.deleteShader(sh);
        if (isGlReady()) {
          onError((type === gl.VERTEX_SHADER ? 'VS' : 'FS') + ' compile error:\n' + log);
        }
        return null;
      }
      return sh;
    }

    function lookupTex(id) {
      var k = id >>> 0;
      if (k >= 20000) {
        var dt = targets[k - 20000];
        return dt ? dt.depthTex : null;
      }
      if (k >= 10000) {
        var ct = targets[k - 10000];
        return ct ? ct.colorTex : null;
      }
      return textures[k] || null;
    }

    function resetTables() {
      programs.length = 1;
      uniformLocs.length = 1;
      meshes.length = 1;
      textures.length = 1;
      targets.length = 1;
      staticStrCache.clear();
      currentProg = 0;
      drawCalls = 0;
      lastResolvedTarget = 0;
      compositeInvalidateTarget = 0;
    }

    function initGlState(ctx) {
      gl = ctx;
      contextLost = false;
      supportsUniformSrcOffset = detectUniformSrcOffsetSupport(ctx);
      var mobile = getIsMobile();
      extColorFloat = gl.getExtension('EXT_color_buffer_float');
      extColorHalf = gl.getExtension('EXT_color_buffer_half_float');
      floatLinear = !!gl.getExtension('OES_texture_float_linear');
      halfLinear = !!gl.getExtension('OES_texture_half_float_linear');
      extAniso = gl.getExtension('EXT_texture_filter_anisotropic')
        || gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic');
      var hwAniso = extAniso ? (gl.getParameter(extAniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT) || 1) : 1;
      maxAniso = extAniso ? Math.min(mobile ? 4 : 8, hwAniso) : 1;
      anisoStatic = mobile ? Math.min(anisotropic1024Override ? 2 : 4, hwAniso) : Math.min(8, hwAniso);
      anisoPaper = mobile ? Math.min(4, hwAniso) : Math.min(8, hwAniso);
      var hwSamples = (gl.getParameter(gl.MAX_SAMPLES) | 0) || 0;
      maxSamples = Math.min(mobile ? mobileMaxSamples : desktopMaxSamples, Math.max(0, hwSamples));
      hdrColorSupported = !!(extColorFloat || extColorHalf);
      activeSamples = maxSamples;
      activeHdrFmt = extColorFloat ? 'R11F_G11F_B10F' : (hdrColorSupported ? 'RGBA16F' : 'RGBA8');
      resetTables();
      emptyVao = gl.createVertexArray();
      if (onInitGlState) {
        onInitGlState(gl, {
          maxAniso: maxAniso,
          anisoStatic: anisoStatic,
          anisoPaper: anisoPaper,
          maxSamples: maxSamples,
          hdrColorSupported: hdrColorSupported,
          activeHdrFmt: activeHdrFmt,
          maxTextureSize: gl.getParameter(gl.MAX_TEXTURE_SIZE) || 2048,
        });
      }
    }

    function resetGlState() {
      resetTables();
      emptyVao = null;
      gl = null;
      contextLost = false;
      supportsUniformSrcOffset = false;
      cachedBuf = null;
      cachedBufLen = -1;
      cachedU8 = null;
      cachedU32 = null;
      cachedF32 = null;
    }

    function buildHdrCandidates() {
      var list = [];
      if (extColorFloat) {
        list.push({
          name: 'R11F_G11F_B10F',
          isHdr: true,
          fmt: gl.R11F_G11F_B10F,
          texFmt: gl.RGB,
          type: gl.UNSIGNED_INT_10F_11F_11F_REV,
          linearAlways: true,
        });
      }
      if (hdrColorSupported) {
        list.push({
          name: 'RGBA16F',
          isHdr: true,
          fmt: gl.RGBA16F,
          texFmt: gl.RGBA,
          type: gl.HALF_FLOAT,
          linearAlways: false,
        });
      }
      list.push({
        name: 'RGBA8',
        isHdr: false,
        fmt: gl.RGBA8,
        texFmt: gl.RGBA,
        type: gl.UNSIGNED_BYTE,
        linearAlways: false,
      });
      return list;
    }

    function buildSampleCandidates(reqSamples) {
      var hwMax = Math.max(0, (gl.getParameter(gl.MAX_SAMPLES) | 0) || 0);
      if (reqSamples === 1) return [0];
      var top = reqSamples >= 2 ? Math.min(reqSamples, hwMax) : maxSamples;
      var sList = [];
      if (top >= 4) sList.push(4);
      if (top >= 2 && sList.indexOf(2) < 0) sList.push(2);
      if (top >= 2 && top !== 4 && top !== 2) sList.unshift(top);
      sList.push(0);
      return sList;
    }

    function isIntegerUniformType(t) {
      return t === gl.SAMPLER_2D || t === gl.INT || t === gl.BOOL
        || t === gl.SAMPLER_2D_SHADOW || t === gl.INT_SAMPLER_2D || t === gl.UNSIGNED_INT_SAMPLER_2D;
    }

    var imports = {
      gl_program: function (vsPtr, vsLen, fsPtr, fsLen) {
        if (!isGlReady()) return 0;
        var vs = compileShader(gl.VERTEX_SHADER, readStr(vsPtr, vsLen));
        var fs = compileShader(gl.FRAGMENT_SHADER, readStr(fsPtr, fsLen));
        if (!vs || !fs) return 0;
        var p = gl.createProgram();
        gl.attachShader(p, vs);
        gl.attachShader(p, fs);
        gl.linkProgram(p);
        gl.deleteShader(vs);
        gl.deleteShader(fs);
        if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
          var log = gl.getProgramInfoLog(p) || 'link error';
          gl.deleteProgram(p);
          if (isGlReady()) onError('Program link error:\n' + log);
          return 0;
        }
        var id = programs.length;
        programs.push(p);
        var uMap = new Map();
        var numU = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0;
        for (var i = 0; i < numU; i++) {
          var info = gl.getActiveUniform(p, i);
          if (!info) continue;
          var uname = info.name.replace(/\[0\]$/, '');
          uMap.set(uname, {
            loc: gl.getUniformLocation(p, uname),
            isInt: isIntegerUniformType(info.type),
            type: info.type,
          });
        }
        uniformLocs.push(uMap);
        return id;
      },

      gl_use: function (prog) {
        if (!isGlReady()) return;
        var pid = prog >>> 0;
        var p = programs[pid];
        if (!p) return;
        currentProg = pid;
        gl.useProgram(p);
      },

      // 5 引数 (prog, namePtr, nameLen, dataPtr, dataLen) と 4 引数 (namePtr, nameLen, dataPtr, count) の両対応
      gl_floats: function (a0, a1, a2, a3, a4) {
        if (!isGlReady()) return;
        var pid, namePtr, nameLen, dataPtr, dataLen;
        if (arguments.length >= 5) {
          pid = a0 >>> 0;
          namePtr = a1;
          nameLen = a2;
          dataPtr = a3;
          dataLen = a4;
        } else {
          pid = currentProg;
          namePtr = a0;
          nameLen = a1;
          dataPtr = a2;
          dataLen = a3;
        }
        var p = programs[pid];
        if (!p) return;
        var name = readStaticStr(namePtr, nameLen);
        var cache = uniformLocs[pid];
        var entry = cache.get(name);
        if (entry === undefined) {
          entry = { loc: gl.getUniformLocation(p, name), isInt: false, type: 0 };
          cache.set(name, entry);
        }
        if (!entry.loc) return;
        var n = dataLen >>> 0;
        if (n === 0) return;
        var off = (dataPtr >>> 0) >> 2;
        var f32 = memF32();
        if (!f32) return;
        if (entry.isInt) {
          gl.uniform1i(entry.loc, f32[off] | 0);
          return;
        }
        // getActiveUniform の型情報が分かれば配列長に依らず厳密に送出する（float[32] と vec4[28] の衝突を防止）
        // WebGL2 では srcOffset / srcLength により一時 TypedArray 生成なしのゼロアロケーションで送出する
        if (entry.type === gl.FLOAT) {
          if (n === 1) gl.uniform1f(entry.loc, f32[off]);
          else if (supportsUniformSrcOffset) gl.uniform1fv(entry.loc, f32, off, n);
          else gl.uniform1fv(entry.loc, f32.subarray(off, off + n));
        } else if (entry.type === gl.FLOAT_VEC2) {
          if (supportsUniformSrcOffset) gl.uniform2fv(entry.loc, f32, off, n);
          else gl.uniform2fv(entry.loc, f32.subarray(off, off + n));
        } else if (entry.type === gl.FLOAT_VEC3) {
          if (supportsUniformSrcOffset) gl.uniform3fv(entry.loc, f32, off, n);
          else gl.uniform3fv(entry.loc, f32.subarray(off, off + n));
        } else if (entry.type === gl.FLOAT_VEC4) {
          if (supportsUniformSrcOffset) gl.uniform4fv(entry.loc, f32, off, n);
          else gl.uniform4fv(entry.loc, f32.subarray(off, off + n));
        } else if (entry.type === gl.FLOAT_MAT3) {
          if (supportsUniformSrcOffset) gl.uniformMatrix3fv(entry.loc, false, f32, off, n);
          else gl.uniformMatrix3fv(entry.loc, false, f32.subarray(off, off + n));
        } else if (entry.type === gl.FLOAT_MAT4) {
          if (supportsUniformSrcOffset) gl.uniformMatrix4fv(entry.loc, false, f32, off, n);
          else gl.uniformMatrix4fv(entry.loc, false, f32.subarray(off, off + n));
        } else if (n === 1) {
          gl.uniform1f(entry.loc, f32[off]);
        } else if (n === 2) {
          if (supportsUniformSrcOffset) gl.uniform2fv(entry.loc, f32, off, n);
          else gl.uniform2fv(entry.loc, f32.subarray(off, off + n));
        } else if (n === 3) {
          if (supportsUniformSrcOffset) gl.uniform3fv(entry.loc, f32, off, n);
          else gl.uniform3fv(entry.loc, f32.subarray(off, off + n));
        } else if (n === 4) {
          if (supportsUniformSrcOffset) gl.uniform4fv(entry.loc, f32, off, n);
          else gl.uniform4fv(entry.loc, f32.subarray(off, off + n));
        } else if (n === 9) {
          if (supportsUniformSrcOffset) gl.uniformMatrix3fv(entry.loc, false, f32, off, n);
          else gl.uniformMatrix3fv(entry.loc, false, f32.subarray(off, off + n));
        } else if (n === 16) {
          if (supportsUniformSrcOffset) gl.uniformMatrix4fv(entry.loc, false, f32, off, n);
          else gl.uniformMatrix4fv(entry.loc, false, f32.subarray(off, off + n));
        } else if ((n & 3) === 0) {
          if (supportsUniformSrcOffset) gl.uniform4fv(entry.loc, f32, off, n);
          else gl.uniform4fv(entry.loc, f32.subarray(off, off + n));
        } else {
          if (supportsUniformSrcOffset) gl.uniform1fv(entry.loc, f32, off, n);
          else gl.uniform1fv(entry.loc, f32.subarray(off, off + n));
        }
      },

      gl_bind: function (unit, texId) {
        if (!isGlReady()) return;
        gl.activeTexture(gl.TEXTURE0 + (unit >>> 0));
        gl.bindTexture(gl.TEXTURE_2D, lookupTex(texId));
      },

      gl_mesh: function (vertsPtr, vertsLen, idxPtr, idxLen) {
        if (!isGlReady()) return 0;
        var vOff = (vertsPtr >>> 0) >> 2;
        var vCount = vertsLen >>> 0;
        var iOff = (idxPtr >>> 0) >> 2;
        var iCount = idxLen >>> 0;
        var vao = gl.createVertexArray();
        gl.bindVertexArray(vao);
        var vbo = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
        gl.bufferData(gl.ARRAY_BUFFER, memF32().subarray(vOff, vOff + vCount), gl.STATIC_DRAW);
        var ibo = gl.createBuffer();
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, memU32().subarray(iOff, iOff + iCount), gl.STATIC_DRAW);
        for (var i = 0; i < vertexLayout.length; i++) {
          var attr = vertexLayout[i];
          var aIdx = attr.index !== undefined ? attr.index : i;
          gl.enableVertexAttribArray(aIdx);
          gl.vertexAttribPointer(
            aIdx,
            attr.size,
            attr.type || gl.FLOAT,
            !!attr.normalized,
            vertexStride,
            attr.offset || 0
          );
        }
        gl.bindVertexArray(null);
        var id = meshes.length;
        meshes.push({ vao: vao, vbo: vbo, ibo: ibo, count: iCount });
        return id;
      },

      gl_draw: function (meshId, instCount) {
        if (!isGlReady()) return;
        var m = meshes[meshId >>> 0];
        if (!m) return;
        gl.bindVertexArray(m.vao);
        var ic = instCount >>> 0;
        if (ic > 1) gl.drawElementsInstanced(gl.TRIANGLES, m.count, gl.UNSIGNED_INT, 0, ic);
        else gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_INT, 0);
        drawCalls++;
      },

      gl_draw_range: function (meshId, first, count) {
        if (!isGlReady()) return;
        var m = meshes[meshId >>> 0];
        if (!m) return;
        var c = count >>> 0;
        if (c === 0) return;
        gl.bindVertexArray(m.vao);
        gl.drawElements(gl.TRIANGLES, c, gl.UNSIGNED_INT, (first >>> 0) * 4);
        drawCalls++;
      },

      // 6 引数 (texId, w, h, fmt, pxPtr, pxLen) と 4 引数 (w, h, pxPtr, fmt) の両対応
      gl_image: function (a0, a1, a2, a3, a4, a5) {
        if (!isGlReady()) return 0;
        var id, tw, th, mode, pOff, pLen;
        if (arguments.length >= 5) {
          id = a0 >>> 0;
          tw = a1 >>> 0;
          th = a2 >>> 0;
          mode = a3 >>> 0;
          pOff = a4 >>> 0;
          pLen = (arguments.length >= 6) ? (a5 >>> 0) : (tw * th * 4);
        } else {
          id = 0;
          tw = a0 >>> 0;
          th = a1 >>> 0;
          pOff = a2 >>> 0;
          mode = a3 >>> 0;
          pLen = tw * th * 4;
        }
        var bytes = memU8().subarray(pOff, pOff + pLen);
        var tex = id > 0 ? textures[id] : null;
        var isNew = !tex;
        if (isNew) {
          tex = gl.createTexture();
          id = textures.length;
          textures.push(tex);
        }
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
        if (isNew) {
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, tw, th, 0, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
        } else {
          gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, tw, th, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
        }
        if (mode === 2) {
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        } else {
          gl.generateMipmap(gl.TEXTURE_2D);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          var wrap = mode === 0 ? gl.REPEAT : gl.CLAMP_TO_EDGE;
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
          var aniso = anisoStatic;
          if (typeof anisotropic1024Override === 'function') {
            aniso = anisotropic1024Override(tw, th, mode, { anisoStatic: anisoStatic, anisoPaper: anisoPaper, maxAniso: maxAniso });
          } else if (anisotropic1024Override && getIsMobile() && tw === 1024 && th === 1024 && mode === 1) {
            aniso = anisoPaper;
          }
          if (extAniso && aniso > 1) {
            gl.texParameterf(gl.TEXTURE_2D, extAniso.TEXTURE_MAX_ANISOTROPY_EXT, aniso);
          }
        }
        return id;
      },

      // RGBA32F ルックアップテーブル用テクスチャ（5 引数・4 引数両対応）
      gl_table: function (a0, a1, a2, a3, a4) {
        if (!isGlReady()) return 0;
        var id, tw, th, dOff, dLen;
        if (arguments.length >= 5) {
          id = a0 >>> 0;
          tw = a1 >>> 0;
          th = a2 >>> 0;
          dOff = (a3 >>> 0) >> 2;
          dLen = a4 >>> 0;
        } else {
          id = 0;
          tw = a0 >>> 0;
          th = a1 >>> 0;
          dOff = (a2 >>> 0) >> 2;
          dLen = tw * th * 4;
        }
        var floats = memF32().subarray(dOff, dOff + dLen);
        var tex = id > 0 ? textures[id] : null;
        var isNew = !tex;
        if (isNew) {
          tex = gl.createTexture();
          id = textures.length;
          textures.push(tex);
        }
        gl.bindTexture(gl.TEXTURE_2D, tex);
        if (isNew) {
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, tw, th, 0, gl.RGBA, gl.FLOAT, floats);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        } else {
          gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, tw, th, gl.RGBA, gl.FLOAT, floats);
        }
        return id;
      },

      // GPU 事前ベイク専用カラー FBO（kind: 0=HDR env LUT / 1=RGBA8 CLAMP / 2=RGBA8 REPEAT）
      gl_bake_target: function (w, h, kind) {
        if (!isGlReady()) return 0;
        var tw = Math.max(1, w >>> 0);
        var th = Math.max(1, h >>> 0);
        var k = kind >>> 0;
        var fbo = gl.createFramebuffer();
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
        var colorTex = null;
        var ok = false;
        var fmtName = '';
        if (k === 0) {
          var cands = buildHdrCandidates();
          for (var i = 0; i < cands.length; i++) {
            var c = cands[i];
            if (colorTex) { gl.deleteTexture(colorTex); colorTex = null; }
            colorTex = gl.createTexture();
            gl.bindTexture(gl.TEXTURE_2D, colorTex);
            gl.texImage2D(gl.TEXTURE_2D, 0, c.fmt, tw, th, 0, c.texFmt, c.type, null);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, colorTex, 0);
            if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE) {
              ok = true;
              fmtName = c.name;
              break;
            }
          }
        } else {
          colorTex = gl.createTexture();
          gl.bindTexture(gl.TEXTURE_2D, colorTex);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, tw, th, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
          var wrap = k === 2 ? gl.REPEAT : gl.CLAMP_TO_EDGE;
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
          gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, colorTex, 0);
          if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE) {
            ok = true;
            fmtName = 'RGBA8';
          }
        }
        if (!ok) {
          if (colorTex) gl.deleteTexture(colorTex);
          gl.bindFramebuffer(gl.FRAMEBUFFER, null);
          gl.deleteFramebuffer(fbo);
          if (isGlReady()) onError('Bake framebuffer incomplete (kind=' + k + ')');
          return 0;
        }
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        var id = targets.length;
        targets.push({
          fbo: fbo,
          colorTex: colorTex,
          depthTex: null,
          colorRb: null,
          depthRb: null,
          w: tw,
          h: th,
          kind: 16 + k,
          hdrFmt: fmtName,
        });
        return id;
      },

      // オフスクリーン FBO（HDR R11F_G11F_B10F→RGBA16F→RGBA8、MSAA 4→2→0、深度 24→16 多段フォールバック）
      gl_target: function (w, h, kind, samples) {
        if (!isGlReady()) return 0;
        var tw = Math.max(1, w >>> 0);
        var th = Math.max(1, h >>> 0);
        var k = kind >>> 0;
        var reqSamples = (samples === undefined) ? 0 : (samples >>> 0);
        var fbo = gl.createFramebuffer();
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
        var colorTex = null;
        var depthTex = null;
        var colorRb = null;
        var depthRb = null;

        function clearAttachments() {
          gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, null, 0);
          gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, null, 0);
          gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, null);
          gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, null);
          if (colorTex) { gl.deleteTexture(colorTex); colorTex = null; }
          if (depthTex) { gl.deleteTexture(depthTex); depthTex = null; }
          if (colorRb) { gl.deleteRenderbuffer(colorRb); colorRb = null; }
          if (depthRb) { gl.deleteRenderbuffer(depthRb); depthRb = null; }
        }

        var depthCands = [
          { ifmt: gl.DEPTH_COMPONENT24, type: gl.UNSIGNED_INT },
          { ifmt: gl.DEPTH_COMPONENT16, type: gl.UNSIGNED_SHORT },
        ];
        var ok = false;
        var lastSt = 0;

        if (k === 0) {
          for (var di = 0; di < depthCands.length; di++) {
            var dc = depthCands[di];
            clearAttachments();
            depthTex = gl.createTexture();
            gl.bindTexture(gl.TEXTURE_2D, depthTex);
            gl.texImage2D(gl.TEXTURE_2D, 0, dc.ifmt, tw, th, 0, gl.DEPTH_COMPONENT, dc.type, null);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depthTex, 0);
            gl.drawBuffers([gl.NONE]);
            gl.readBuffer(gl.NONE);
            lastSt = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
            if (lastSt === gl.FRAMEBUFFER_COMPLETE) { ok = true; break; }
          }
        } else if (legacyBakeTargetKinds && (k === 4 || k === 5)) {
          // 旧 app18 互換: ベイク用 RGBA8 FBO（kind=4: S REPEAT / kind=5: CLAMP）
          colorTex = gl.createTexture();
          gl.bindTexture(gl.TEXTURE_2D, colorTex);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, tw, th, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, k === 4 ? gl.REPEAT : gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, colorTex, 0);
          lastSt = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
          ok = (lastSt === gl.FRAMEBUFFER_COMPLETE);
        } else if (k === 1) {
          var hdrList = buildHdrCandidates();
          var sampleList = buildSampleCandidates(reqSamples);
          outerMain:
          for (var hi = 0; hi < hdrList.length; hi++) {
            var hc = hdrList[hi];
            for (var si = 0; si < sampleList.length; si++) {
              var sc = sampleList[si];
              for (var dmi = 0; dmi < depthCands.length; dmi++) {
                var mdc = depthCands[dmi];
                clearAttachments();
                if (sc >= 2) {
                  colorRb = gl.createRenderbuffer();
                  gl.bindRenderbuffer(gl.RENDERBUFFER, colorRb);
                  gl.renderbufferStorageMultisample(gl.RENDERBUFFER, sc, hc.fmt, tw, th);
                  gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, colorRb);
                  depthRb = gl.createRenderbuffer();
                  gl.bindRenderbuffer(gl.RENDERBUFFER, depthRb);
                  gl.renderbufferStorageMultisample(gl.RENDERBUFFER, sc, mdc.ifmt, tw, th);
                  gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depthRb);
                } else {
                  var flt = (hc.isHdr && !hc.linearAlways && !halfLinear && !floatLinear) ? gl.NEAREST : gl.LINEAR;
                  colorTex = gl.createTexture();
                  gl.bindTexture(gl.TEXTURE_2D, colorTex);
                  gl.texImage2D(gl.TEXTURE_2D, 0, hc.fmt, tw, th, 0, hc.texFmt, hc.type, null);
                  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, flt);
                  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, flt);
                  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
                  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
                  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, colorTex, 0);
                  depthTex = gl.createTexture();
                  gl.bindTexture(gl.TEXTURE_2D, depthTex);
                  gl.texImage2D(gl.TEXTURE_2D, 0, mdc.ifmt, tw, th, 0, gl.DEPTH_COMPONENT, mdc.type, null);
                  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
                  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
                  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
                  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
                  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depthTex, 0);
                }
                lastSt = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
                if (lastSt === gl.FRAMEBUFFER_COMPLETE) {
                  if (!hc.isHdr) hdrColorSupported = false;
                  activeSamples = sc;
                  activeHdrFmt = hc.name;
                  ok = true;
                  break outerMain;
                }
              }
            }
          }
        } else {
          // Resolved (k===2) / Bloom 等カラー専用 (k===3 以降)
          var fmtList = buildHdrCandidates();
          var needDepth = (k === 2);
          outerSub:
          for (var fi = 0; fi < fmtList.length; fi++) {
            var fc = fmtList[fi];
            var subDepthCands = needDepth ? depthCands : [null];
            for (var sdi = 0; sdi < subDepthCands.length; sdi++) {
              var sdc = subDepthCands[sdi];
              clearAttachments();
              var subFlt = (fc.isHdr && !fc.linearAlways && !halfLinear && !floatLinear) ? gl.NEAREST : gl.LINEAR;
              colorTex = gl.createTexture();
              gl.bindTexture(gl.TEXTURE_2D, colorTex);
              gl.texImage2D(gl.TEXTURE_2D, 0, fc.fmt, tw, th, 0, fc.texFmt, fc.type, null);
              gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, subFlt);
              gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, subFlt);
              gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
              gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
              gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, colorTex, 0);
              if (sdc) {
                depthTex = gl.createTexture();
                gl.bindTexture(gl.TEXTURE_2D, depthTex);
                gl.texImage2D(gl.TEXTURE_2D, 0, sdc.ifmt, tw, th, 0, gl.DEPTH_COMPONENT, sdc.type, null);
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
                gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depthTex, 0);
              }
              lastSt = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
              if (lastSt === gl.FRAMEBUFFER_COMPLETE) {
                if (!fc.isHdr) {
                  hdrColorSupported = false;
                  activeHdrFmt = 'RGBA8';
                } else {
                  activeHdrFmt = fc.name;
                }
                ok = true;
                break outerSub;
              }
            }
          }
        }

        if (!ok && isGlReady()) {
          onError('Framebuffer incomplete (kind=' + k + ', status=0x' + lastSt.toString(16) + ')');
        }
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        var id = targets.length;
        targets.push({
          fbo: fbo,
          colorTex: colorTex,
          depthTex: depthTex,
          colorRb: colorRb,
          depthRb: depthRb,
          w: tw,
          h: th,
          kind: k,
        });
        return id;
      },

      gl_free: function (kind, id) {
        if (!isGlReady()) return;
        var k = kind >>> 0;
        var i = id >>> 0;
        if (k === 0 && targets[i]) {
          var t = targets[i];
          if (t.fbo) gl.deleteFramebuffer(t.fbo);
          if (t.colorTex) gl.deleteTexture(t.colorTex);
          if (t.depthTex) gl.deleteTexture(t.depthTex);
          if (t.colorRb) gl.deleteRenderbuffer(t.colorRb);
          if (t.depthRb) gl.deleteRenderbuffer(t.depthRb);
          targets[i] = null;
        } else if (k === 1 && textures[i]) {
          gl.deleteTexture(textures[i]);
          textures[i] = null;
        } else if (k === 2 && meshes[i]) {
          var m = meshes[i];
          if (m.vao) gl.deleteVertexArray(m.vao);
          if (m.vbo) gl.deleteBuffer(m.vbo);
          if (m.ibo) gl.deleteBuffer(m.ibo);
          meshes[i] = null;
        }
      },

      gl_into: function (targetId, w, h, clearFlags) {
        if (!isGlReady()) return;
        var tid = targetId >>> 0;
        var t = tid === 0 ? null : targets[tid];
        if (t && t.kind === 2) lastResolvedTarget = tid;
        if (!t) {
          compositeInvalidateTarget = shouldInvalidateCompositeDepth() ? lastResolvedTarget : 0;
        }
        gl.bindFramebuffer(gl.FRAMEBUFFER, t ? t.fbo : null);
        var vw = (arguments.length >= 2) ? (w >>> 0) : (t ? t.w : (gl.drawingBufferWidth || 1));
        var vh = (arguments.length >= 3) ? (h >>> 0) : (t ? t.h : (gl.drawingBufferHeight || 1));
        gl.viewport(0, 0, vw, vh);
        var cf = (arguments.length >= 4) ? (clearFlags >>> 0) : 0;
        var mask = 0;
        if (cf & 1) {
          gl.clearColor(clearColor[0], clearColor[1], clearColor[2], clearColor[3]);
          mask |= gl.COLOR_BUFFER_BIT;
        }
        if (cf & 2) {
          gl.depthMask(true);
          gl.clearDepth(1.0);
          mask |= gl.DEPTH_BUFFER_BIT;
        }
        if (mask) gl.clear(mask);
      },

      // 5 引数 (src, dst, w, h, flags) 標準＋3 引数 (src, dst, flags) フォールバック対応
      gl_resolve: function (srcId, dstId, w, h, flags) {
        if (!isGlReady()) return;
        var s = targets[srcId >>> 0];
        var d = targets[dstId >>> 0];
        if (!s || !d) return;
        var tw, th, rawFlags;
        if (arguments.length <= 3) {
          tw = s.w;
          th = s.h;
          rawFlags = (arguments.length === 3) ? w : 0;
        } else {
          tw = (w >>> 0) || s.w;
          th = (h >>> 0) || s.h;
          rawFlags = (arguments.length >= 5) ? flags : 0;
        }
        var parsed = parseGlResolveFlags(rawFlags, invertResolveBit0);
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER, s.fbo);
        gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, d.fbo);
        gl.blitFramebuffer(0, 0, tw, th, 0, 0, tw, th, gl.COLOR_BUFFER_BIT, gl.NEAREST);
        if (parsed.withDepth && (s.depthRb || s.depthTex)) {
          gl.blitFramebuffer(0, 0, tw, th, 0, 0, tw, th, gl.DEPTH_BUFFER_BIT, gl.NEAREST);
        }
        if (s.colorRb && typeof gl.invalidateFramebuffer === 'function') {
          var readAtt = s.depthRb
            ? [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]
            : [gl.COLOR_ATTACHMENT0];
          gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, readAtt);
        }
        // 深度 blit 省略時は DRAW_FRAMEBUFFER 側の深度を破棄し TBDR の無駄な書き戻しを防ぐ
        if (!parsed.withDepth && d.depthTex && typeof gl.invalidateFramebuffer === 'function') {
          gl.invalidateFramebuffer(gl.DRAW_FRAMEBUFFER, [gl.DEPTH_ATTACHMENT]);
        }
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
        gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null);
      },

      gl_bake_mips: function (targetId) {
        if (!isGlReady()) return;
        var t = targets[targetId >>> 0];
        if (!t || !t.colorTex) return;
        // フィードバックループ防止のためミップ生成前に FBO バインドを解除する
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.bindTexture(gl.TEXTURE_2D, t.colorTex);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        if (t.kind === 5) {
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
        } else if (t.kind === 18 && extAniso && anisoStatic > 1) {
          gl.texParameterf(gl.TEXTURE_2D, extAniso.TEXTURE_MAX_ANISOTROPY_EXT, anisoStatic);
        }
        gl.bindTexture(gl.TEXTURE_2D, null);
      },

      gl_state: function (flags) {
        if (!isGlReady()) return;
        var f = flags >>> 0;
        if (f & 1) {
          gl.enable(gl.DEPTH_TEST);
          gl.depthFunc(gl.LEQUAL);
        } else {
          gl.disable(gl.DEPTH_TEST);
        }
        gl.depthMask((f & 2) !== 0);
        if (f & 4) {
          gl.enable(gl.BLEND);
          gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        } else if (f & 8) {
          gl.enable(gl.BLEND);
          gl.blendFunc(gl.ONE, gl.ONE);
        } else {
          gl.disable(gl.BLEND);
        }
        if (f & 16) {
          gl.enable(gl.CULL_FACE);
          gl.cullFace(gl.BACK);
        } else if (f & 32) {
          gl.enable(gl.CULL_FACE);
          gl.cullFace(gl.FRONT);
        } else {
          gl.disable(gl.CULL_FACE);
        }
      },

      gl_full: function () {
        if (!isGlReady()) return;
        gl.bindVertexArray(emptyVao);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        drawCalls++;
        if (compositeInvalidateTarget) {
          var rid = compositeInvalidateTarget;
          compositeInvalidateTarget = 0;
          var rt = targets[rid];
          if (rt && rt.depthTex && shouldInvalidateCompositeDepth() && typeof gl.invalidateFramebuffer === 'function') {
            gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, rt.fbo);
            gl.invalidateFramebuffer(gl.DRAW_FRAMEBUFFER, [gl.DEPTH_ATTACHMENT]);
            gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null);
          }
        }
      },

      host_status: function (code, v0, v1, v2) {
        if (onHostStatus) onHostStatus(code, v0, v1, v2);
      },
    };

    function getStats() {
      return {
        ready: isGlReady(),
        contextLost: contextLost,
        restoreCount: restoreCount,
        drawCalls: drawCalls,
        activeSamples: activeSamples,
        activeHdrFmt: activeHdrFmt,
        hdrColorSupported: hdrColorSupported,
        maxSamples: maxSamples,
        maxAniso: maxAniso,
        anisoStatic: anisoStatic,
        anisoPaper: anisoPaper,
        programs: programs.length - 1,
        meshes: meshes.length - 1,
        textures: textures.length - 1,
        targets: targets.length - 1,
      };
    }

    function resetDrawCalls() {
      drawCalls = 0;
    }

    function getTexture(id) {
      return lookupTex(id);
    }

    function getTarget(id) {
      return targets[id >>> 0] || null;
    }

    function getContext() {
      return gl;
    }

    // webglcontextlost / webglcontextrestored / pageshow（bfcache）監視を取り付ける
    function attachLifecycleListeners(handlers) {
      var h = handlers || {};
      var targetCanvas = h.canvas || cfg.canvas || null;
      var targetWin = h.win || (typeof window !== 'undefined' ? window : null);
      var fallbackMs = Number.isFinite(h.fallbackTimeoutMs) ? h.fallbackTimeoutMs : 4000;
      var fallbackTimer = 0;

      function clearFallbackTimer() {
        if (fallbackTimer) {
          clearTimeout(fallbackTimer);
          fallbackTimer = 0;
        }
      }

      function onLost(e) {
        if (e && typeof e.preventDefault === 'function') e.preventDefault();
        contextLost = true;
        clearFallbackTimer();
        if (typeof h.onContextLost === 'function') h.onContextLost(e);
        if (typeof h.onRestoreTimeout === 'function' && fallbackMs > 0) {
          fallbackTimer = setTimeout(function () {
            fallbackTimer = 0;
            if (contextLost) h.onRestoreTimeout();
          }, fallbackMs);
        }
      }

      function onRestored(e) {
        clearFallbackTimer();
        contextLost = false;
        restoreCount++;
        if (typeof h.onContextRestored === 'function') h.onContextRestored(e, restoreCount);
      }

      function onPageshow(e) {
        if (e && e.persisted && gl && typeof gl.isContextLost === 'function' && gl.isContextLost()) {
          contextLost = true;
          if (typeof h.onPageshowLost === 'function') h.onPageshowLost(e);
          else if (typeof h.onContextLost === 'function') h.onContextLost(e);
        }
      }

      if (targetCanvas && typeof targetCanvas.addEventListener === 'function') {
        targetCanvas.addEventListener('webglcontextlost', onLost);
        targetCanvas.addEventListener('webglcontextrestored', onRestored);
      }
      if (targetWin && typeof targetWin.addEventListener === 'function') {
        targetWin.addEventListener('pageshow', onPageshow);
      }

      var detachInputGuard = null;
      if (h.guardInput) {
        var guardOpts = (typeof h.guardInput === 'object') ? Object.assign({}, h.guardInput) : {};
        if (guardOpts.win === undefined) guardOpts.win = targetWin;
        detachInputGuard = attachCanvasInputGuard(targetCanvas, guardOpts);
      }

      return function detach() {
        clearFallbackTimer();
        if (detachInputGuard) {
          detachInputGuard();
          detachInputGuard = null;
        }
        if (targetCanvas && typeof targetCanvas.removeEventListener === 'function') {
          targetCanvas.removeEventListener('webglcontextlost', onLost);
          targetCanvas.removeEventListener('webglcontextrestored', onRestored);
        }
        if (targetWin && typeof targetWin.removeEventListener === 'function') {
          targetWin.removeEventListener('pageshow', onPageshow);
        }
      };
    }

    function simulateContextLoss() {
      if (!gl || typeof gl.getExtension !== 'function') return null;
      var ext = gl.getExtension('WEBGL_lose_context');
      if (!ext) return null;
      ext.loseContext();
      return function restore() {
        ext.restoreContext();
      };
    }

    return {
      imports: imports,
      initGlState: initGlState,
      resetGlState: resetGlState,
      isGlReady: isGlReady,
      getStats: getStats,
      resetDrawCalls: resetDrawCalls,
      getTexture: getTexture,
      getTarget: getTarget,
      getContext: getContext,
      attachLifecycleListeners: attachLifecycleListeners,
      simulateContextLoss: simulateContextLoss,
    };
  }

  // Canvas への pointerdown でマウス右／中クリック等の非主ボタン押下を弾く判定
  function shouldIgnoreCanvasPointerDown(e) {
    if (!e) return false;
    return e.pointerType === 'mouse' && typeof e.button === 'number' && e.button !== 0;
  }

  // Canvas への右クリック・選択・ドラッグ・条件付き長押しタッチコールアウトを抑止する入力ガード
  function attachCanvasInputGuard(canvas, opts) {
    if (!canvas) {
      return function detachNoop() {};
    }
    var o = opts || {};
    var win = (o.win !== undefined) ? o.win : (typeof window !== 'undefined' ? window : null);
    var isHoldActive = (typeof o.isHoldActive === 'function')
      ? o.isHoldActive
      : function () { return false; };
    var isOverlayOpen = (typeof o.isOverlayOpen === 'function')
      ? o.isOverlayOpen
      : function () { return false; };
    var shouldSuppressTouchStart = (typeof o.shouldSuppressTouchStart === 'function')
      ? o.shouldSuppressTouchStart
      : function () { return !!(isHoldActive() && !isOverlayOpen()); };
    var applyStyles = (o.applyStyles !== undefined) ? !!o.applyStyles : true;

    if (applyStyles && canvas.style) {
      canvas.style.touchAction = 'none';
      canvas.style.userSelect = 'none';
      canvas.style.webkitUserSelect = 'none';
      canvas.style.webkitTouchCallout = 'none';
      canvas.style.webkitTapHighlightColor = 'transparent';
    }

    function onCanvasPrevent(e) {
      if (e && typeof e.preventDefault === 'function') e.preventDefault();
    }

    function onCanvasTouchStart(e) {
      if (shouldSuppressTouchStart() && e && typeof e.preventDefault === 'function') {
        e.preventDefault();
      }
    }

    function onWinContextMenu(e) {
      if (isHoldActive() && e && typeof e.preventDefault === 'function') {
        e.preventDefault();
      }
    }

    if (typeof canvas.addEventListener === 'function') {
      canvas.addEventListener('contextmenu', onCanvasPrevent);
      canvas.addEventListener('selectstart', onCanvasPrevent);
      canvas.addEventListener('dragstart', onCanvasPrevent);
      canvas.addEventListener('touchstart', onCanvasTouchStart, { passive: false });
    }
    if (win && typeof win.addEventListener === 'function') {
      win.addEventListener('contextmenu', onWinContextMenu);
    }

    var detached = false;
    return function detach() {
      if (detached) return;
      detached = true;
      if (typeof canvas.removeEventListener === 'function') {
        canvas.removeEventListener('contextmenu', onCanvasPrevent);
        canvas.removeEventListener('selectstart', onCanvasPrevent);
        canvas.removeEventListener('dragstart', onCanvasPrevent);
        canvas.removeEventListener('touchstart', onCanvasTouchStart);
      }
      if (win && typeof win.removeEventListener === 'function') {
        win.removeEventListener('contextmenu', onWinContextMenu);
      }
    };
  }

  // 削除キー・増減ボタン・ページ送り等で再利用できる汎用長押しリピートコントローラ
  function createHoldRepeatController(opts) {
    var o = opts || {};
    var rawDelay = Number(o.delayMs);
    var delayMs = (o.delayMs !== undefined && Number.isFinite(rawDelay)) ? Math.max(0, rawDelay) : 380;
    var rawInterval = Number(o.intervalMs);
    var intervalMs = (o.intervalMs !== undefined && Number.isFinite(rawInterval)) ? Math.max(16, rawInterval) : 85;
    var rawKeyMin = Number(o.keyRepeatMinMs);
    var keyRepeatMinMs = (o.keyRepeatMinMs !== undefined && Number.isFinite(rawKeyMin)) ? Math.max(0, rawKeyMin) : 70;

    var canStart = (typeof o.canStart === 'function')
      ? o.canStart
      : function () { return true; };
    var canContinue = (typeof o.canContinue === 'function')
      ? o.canContinue
      : canStart;
    var onPress = (typeof o.onPress === 'function') ? o.onPress : null;
    var onRepeat = (typeof o.onRepeat === 'function') ? o.onRepeat : onPress;
    var onRelease = (typeof o.onRelease === 'function') ? o.onRelease : null;
    var onEmptyPress = (typeof o.onEmptyPress === 'function') ? o.onEmptyPress : null;

    var active = false;
    var activePointerId = null;
    var activeCtx = null;
    var delayTimer = null;
    var repeatTimer = null;
    var lastKeyRepeatAt = -Infinity;
    var sessionSeq = 0;

    function callSetTimeout(fn, ms) {
      if (typeof o.setTimeoutFn === 'function') return o.setTimeoutFn(fn, ms);
      if (typeof setTimeout === 'function') return setTimeout(fn, ms);
      return null;
    }

    function callClearTimeout(id) {
      if (id === null || id === undefined) return;
      if (typeof o.clearTimeoutFn === 'function') {
        o.clearTimeoutFn(id);
        return;
      }
      if (typeof clearTimeout === 'function') clearTimeout(id);
    }

    function callSetInterval(fn, ms) {
      if (typeof o.setIntervalFn === 'function') return o.setIntervalFn(fn, ms);
      if (typeof setInterval === 'function') return setInterval(fn, ms);
      return null;
    }

    function callClearInterval(id) {
      if (id === null || id === undefined) return;
      if (typeof o.clearIntervalFn === 'function') {
        o.clearIntervalFn(id);
        return;
      }
      if (typeof clearInterval === 'function') clearInterval(id);
    }

    function callNow() {
      if (typeof o.nowFn === 'function') return Number(o.nowFn());
      return Date.now();
    }

    function clearTimers() {
      if (delayTimer !== null) {
        var dt = delayTimer;
        delayTimer = null;
        callClearTimeout(dt);
      }
      if (repeatTimer !== null) {
        var rt = repeatTimer;
        repeatTimer = null;
        callClearInterval(rt);
      }
    }

    function stop(reason) {
      clearTimers();
      if (!active) return false;
      var prevCtx = activeCtx;
      active = false;
      activePointerId = null;
      activeCtx = null;
      sessionSeq++;
      if (onRelease) {
        onRelease(reason !== undefined ? reason : 'stop', prevCtx);
      }
      return true;
    }

    function startPointer(pointerId, meta) {
      if (active) stop('restart');
      if (!canStart()) {
        if (onEmptyPress) onEmptyPress(meta);
        return false;
      }
      var pid = (pointerId !== undefined) ? pointerId : null;
      var mySeq = ++sessionSeq;
      active = true;
      activePointerId = pid;
      activeCtx = {
        pointerId: pid,
        meta: meta,
        repeatCount: 0,
      };
      if (onPress) onPress(activeCtx);
      if (!active || sessionSeq !== mySeq) return true;
      if (!canContinue()) {
        stop('empty');
        return true;
      }

      function fireRepeat() {
        if (!active || sessionSeq !== mySeq) {
          clearTimers();
          return;
        }
        if (!canContinue()) {
          stop('empty');
          return;
        }
        activeCtx.repeatCount++;
        if (onRepeat) onRepeat(activeCtx);
        if (!active || sessionSeq !== mySeq) return;
        if (!canContinue()) {
          stop('empty');
        }
      }

      delayTimer = callSetTimeout(function () {
        delayTimer = null;
        if (!active || sessionSeq !== mySeq) return;
        fireRepeat();
        if (!active || sessionSeq !== mySeq) return;
        repeatTimer = callSetInterval(fireRepeat, intervalMs);
      }, delayMs);

      return true;
    }

    function isActive() {
      return active;
    }

    function getPointerId() {
      return active ? activePointerId : null;
    }

    function handlePointerMove(pointerId, isStillOnTarget) {
      if (!active) return false;
      if (pointerId !== activePointerId) return false;
      if (!isStillOnTarget) {
        stop('pointer-left');
        return true;
      }
      return false;
    }

    function handlePointerEnd(pointerId, reason) {
      if (!active) return false;
      if (pointerId !== null && pointerId !== undefined && pointerId !== activePointerId) {
        return false;
      }
      stop(reason || 'pointer-end');
      return true;
    }

    function shouldAcceptKeyRepeat(nowMs) {
      if (!canStart() || !canContinue()) return false;
      var now = (typeof nowMs === 'number' && Number.isFinite(nowMs)) ? nowMs : callNow();
      if (now - lastKeyRepeatAt < keyRepeatMinMs) return false;
      lastKeyRepeatAt = now;
      return true;
    }

    function resetKeyRepeat() {
      lastKeyRepeatAt = -Infinity;
    }

    function attachStopListeners(targets) {
      var t = targets || {};
      var canvas = t.canvas || null;
      var win = (t.win !== undefined) ? t.win : (typeof window !== 'undefined' ? window : null);
      var doc = (t.doc !== undefined) ? t.doc : (typeof document !== 'undefined' ? document : null);

      function getEventPointerId(e) {
        return (e && e.pointerId !== undefined) ? e.pointerId : null;
      }

      function onCanvasPointerUp(e) {
        handlePointerEnd(getEventPointerId(e), 'pointerup');
      }
      function onCanvasPointerCancel(e) {
        handlePointerEnd(getEventPointerId(e), 'pointercancel');
      }
      function onCanvasLostCapture(e) {
        handlePointerEnd(getEventPointerId(e), 'lostpointercapture');
      }
      function onWinPointerUp(e) {
        handlePointerEnd(getEventPointerId(e), 'pointerup');
      }
      function onWinPointerCancel(e) {
        handlePointerEnd(getEventPointerId(e), 'pointercancel');
      }
      function onWinBlur() {
        resetKeyRepeat();
        stop('blur');
      }
      function onWinPageHide() {
        resetKeyRepeat();
        stop('pagehide');
      }
      function onDocVisibilityChange() {
        if (doc && doc.hidden) {
          resetKeyRepeat();
          stop('visibilitychange');
        }
      }

      if (canvas && typeof canvas.addEventListener === 'function') {
        canvas.addEventListener('pointerup', onCanvasPointerUp);
        canvas.addEventListener('pointercancel', onCanvasPointerCancel);
        canvas.addEventListener('lostpointercapture', onCanvasLostCapture);
      }
      if (win && typeof win.addEventListener === 'function') {
        win.addEventListener('pointerup', onWinPointerUp);
        win.addEventListener('pointercancel', onWinPointerCancel);
        win.addEventListener('blur', onWinBlur);
        win.addEventListener('pagehide', onWinPageHide);
      }
      if (doc && typeof doc.addEventListener === 'function') {
        doc.addEventListener('visibilitychange', onDocVisibilityChange);
      }

      var detached = false;
      return function detach() {
        if (detached) return;
        detached = true;
        if (canvas && typeof canvas.removeEventListener === 'function') {
          canvas.removeEventListener('pointerup', onCanvasPointerUp);
          canvas.removeEventListener('pointercancel', onCanvasPointerCancel);
          canvas.removeEventListener('lostpointercapture', onCanvasLostCapture);
        }
        if (win && typeof win.removeEventListener === 'function') {
          win.removeEventListener('pointerup', onWinPointerUp);
          win.removeEventListener('pointercancel', onWinPointerCancel);
          win.removeEventListener('blur', onWinBlur);
          win.removeEventListener('pagehide', onWinPageHide);
        }
        if (doc && typeof doc.removeEventListener === 'function') {
          doc.removeEventListener('visibilitychange', onDocVisibilityChange);
        }
      };
    }

    return {
      startPointer: startPointer,
      stop: stop,
      isActive: isActive,
      getPointerId: getPointerId,
      handlePointerMove: handlePointerMove,
      handlePointerEnd: handlePointerEnd,
      shouldAcceptKeyRepeat: shouldAcceptKeyRepeat,
      resetKeyRepeat: resetKeyRepeat,
      attachStopListeners: attachStopListeners,
    };
  }

  var api = {
    DEFAULT_MOBILE_MAX_PIXELS: DEFAULT_MOBILE_MAX_PIXELS,
    MOBILE_MAX_PIXELS_MIN: MOBILE_MAX_PIXELS_MIN,
    MOBILE_MAX_PIXELS_MAX: MOBILE_MAX_PIXELS_MAX,
    DEFAULT_GL_ATTRS: DEFAULT_GL_ATTRS,
    isAppleTouchDevice: isAppleTouchDevice,
    detectMobileDevice: detectMobileDevice,
    resolveMaxMobileOutPixels: resolveMaxMobileOutPixels,
    computeEffectiveDpr: computeEffectiveDpr,
    computeCanvasDimensions: computeCanvasDimensions,
    detectGpuInfo: detectGpuInfo,
    detectDeviceProfile: detectDeviceProfile,
    parseGlResolveFlags: parseGlResolveFlags,
    acquireWebGL2WithRetry: acquireWebGL2WithRetry,
    bakeStagesAsync: bakeStagesAsync,
    createWebGLBridge: createWebGLBridge,
    shouldIgnoreCanvasPointerDown: shouldIgnoreCanvasPointerDown,
    attachCanvasInputGuard: attachCanvasInputGuard,
    createHoldRepeatController: createHoldRepeatController,
  };

  if (root) {
    root.Blood3DHost = root.Blood3DHost || {};
    root.Blood3DHost.webgl = api;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this));
