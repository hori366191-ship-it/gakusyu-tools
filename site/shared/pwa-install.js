/* 学習ツール共通: PWA「ホーム画面に追加」補助モジュール
 *
 * - ポータル各カードの「ホームに追加」ボタン（[data-pwa-install]）をクリック委譲で処理する
 * - アプリ側 URL に ?install=1 が付いたときだけ、端末別の追加手順シートを Shadow DOM で表示する
 * - Service Worker は使わない（キャッシュ不整合を避けるため。Chrome 108/112+ では不要）
 * - 依存ゼロ。純粋関数は window.__GAKUSYU_PWA_INSTALL__ として公開する
 */
(function (global) {
  'use strict';

  var INSTALL_PARAM = 'install';
  var HOST_ID = 'gakusyu-pwa-install-host';

  /* ------------------------------------------------------------------ */
  /* 純粋関数（テスト用に公開する）                                      */
  /* ------------------------------------------------------------------ */

  /** クエリ文字列に install=1 が含まれるか判定する。 */
  function hasInstallParam(search) {
    var q = String(search == null ? '' : search);
    if (q.charAt(0) === '?') q = q.slice(1);
    if (!q) return false;
    var parts = q.split('&');
    for (var i = 0; i < parts.length; i++) {
      var part = parts[i];
      if (!part) continue;
      var eq = part.indexOf('=');
      var key = eq >= 0 ? part.slice(0, eq) : part;
      var value = eq >= 0 ? part.slice(eq + 1) : '';
      var decodedKey = key;
      try { decodedKey = decodeURIComponent(key); } catch (e) {}
      if (decodedKey === INSTALL_PARAM && value === '1') return true;
    }
    return false;
  }

  /** UA / platform / maxTouchPoints から端末・ブラウザ種別を判定する。 */
  function detectInstallEnv(ua, platform, maxTouchPoints) {
    var uaText = String(ua == null ? '' : ua);
    var plat = String(platform == null ? '' : platform);
    var touch = Number(maxTouchPoints) || 0;

    // iPadOS 13+ は Mac を名乗るが、タッチ点数が 2 以上なら iPad と判定する
    var isIPad = /iPad/i.test(uaText) ||
      ((plat === 'MacIntel' || plat === 'Macintosh' || /Macintosh/i.test(uaText)) && touch > 1);
    var isIPhone = !isIPad && (/iPhone|iPod/i.test(uaText) || /iPhone|iPod/i.test(plat));

    var os = 'other';
    if (isIPad) os = 'ipados';
    else if (isIPhone) os = 'ios';
    else if (/Android/i.test(uaText) || /Android/i.test(plat)) os = 'android';

    // LINE / Instagram / Facebook / X(旧Twitter) / WeChat / Yahoo! アプリなどのアプリ内ブラウザ
    var inAppBrowser = /Line\/|FBAN|FBAV|FB_IAB|Instagram|Twitter|MicroMessenger|YJApp|Weibo/i.test(uaText);

    var browser = 'other';
    if (/CriOS/i.test(uaText)) browser = 'chrome';
    else if (/FxiOS/i.test(uaText)) browser = 'firefox';
    else if (/EdgiOS|EdgA|Edg\//i.test(uaText)) browser = 'edge';
    else if (/SamsungBrowser/i.test(uaText)) browser = 'samsung';
    else if (/Chrome\//i.test(uaText)) browser = 'chrome';
    else if (/Firefox\//i.test(uaText)) browser = 'firefox';
    else if (/Safari/i.test(uaText)) browser = 'safari';

    var kind = 'desktop';
    if (inAppBrowser) kind = 'inapp';
    else if (os === 'ios') kind = 'iphone';
    else if (os === 'ipados') kind = 'ipad';
    else if (os === 'android') kind = 'android';

    return { kind: kind, os: os, browser: browser, inAppBrowser: inAppBrowser };
  }

  /** URL から install パラメータだけを除く（他のクエリと #hash は維持）。 */
  function stripInstallParam(input) {
    var raw = String(input == null ? '' : input);
    var hashIdx = raw.indexOf('#');
    var hash = hashIdx >= 0 ? raw.slice(hashIdx) : '';
    var beforeHash = hashIdx >= 0 ? raw.slice(0, hashIdx) : raw;
    var qIdx = beforeHash.indexOf('?');
    var base = qIdx >= 0 ? beforeHash.slice(0, qIdx) : beforeHash;
    var query = qIdx >= 0 ? beforeHash.slice(qIdx + 1) : '';
    if (!query) return base + hash;
    var parts = query.split('&');
    var kept = [];
    for (var i = 0; i < parts.length; i++) {
      var part = parts[i];
      if (!part) continue;
      var eq = part.indexOf('=');
      var key = eq >= 0 ? part.slice(0, eq) : part;
      var decodedKey = key;
      try { decodedKey = decodeURIComponent(key); } catch (e) {}
      if (decodedKey === INSTALL_PARAM) continue;
      kept.push(part);
    }
    return base + (kept.length ? '?' + kept.join('&') : '') + hash;
  }

  /** 既存クエリ・#hash を維持したまま install=1 を付与した URL を返す。 */
  function buildInstallUrl(input) {
    var cleaned = stripInstallParam(input);
    var hashIdx = cleaned.indexOf('#');
    var hash = hashIdx >= 0 ? cleaned.slice(hashIdx) : '';
    var beforeHash = hashIdx >= 0 ? cleaned.slice(0, hashIdx) : cleaned;
    var qIdx = beforeHash.indexOf('?');
    var base = qIdx >= 0 ? beforeHash.slice(0, qIdx) : beforeHash;
    var query = qIdx >= 0 ? beforeHash.slice(qIdx + 1) : '';
    var nextQuery = query ? query + '&' + INSTALL_PARAM + '=1' : INSTALL_PARAM + '=1';
    return base + '?' + nextQuery + hash;
  }

  /** 相対パスのマニフェスト URL を基準 URL から絶対 URL へ解決する。 */
  function resolveManifestUrl(manifestHref, baseHref) {
    var href = String(manifestHref == null ? '' : manifestHref).trim();
    if (!href) return '';
    try {
      if (typeof URL === 'function') {
        var base = baseHref || (typeof location !== 'undefined' && location ? location.href : undefined);
        return base ? new URL(href, base).href : new URL(href).href;
      }
    } catch (e) {}
    return href;
  }

  try {
    global.__GAKUSYU_PWA_INSTALL__ = {
      detectInstallEnv: detectInstallEnv,
      stripInstallParam: stripInstallParam,
      buildInstallUrl: buildInstallUrl,
      resolveManifestUrl: resolveManifestUrl,
      // アプリ側（app19 の iOS 全画面案内など）から任意に手順シートを開けるように公開する。
      // すでにシートを開いているときは showGuideSheet 内で二重生成せずそのまま返す。
      showGuide: showGuideSheet
    };
  } catch (e) {}

  // ブラウザ以外（Node の vm 読み込み等）では UI を初期化しない
  if (typeof document === 'undefined' || !document || typeof document.addEventListener !== 'function') return;

  /* ------------------------------------------------------------------ */
  /* 状態                                                                */
  /* ------------------------------------------------------------------ */

  // beforeinstallprompt は常に裏で捕捉しておく（表示は ?install=1 のときだけ）
  var deferredPrompt = null;
  var currentSheet = null;

  try {
    global.addEventListener('beforeinstallprompt', function (ev) {
      try { ev.preventDefault(); } catch (e) {}
      deferredPrompt = ev;
      if (currentSheet && typeof currentSheet.onPromptAvailable === 'function') {
        currentSheet.onPromptAvailable();
      }
    });
  } catch (e) {}

  /* ------------------------------------------------------------------ */
  /* 共通ヘルパー                                                        */
  /* ------------------------------------------------------------------ */

  function hasNativeInstall() {
    try {
      return !!(global.navigator && typeof global.navigator.install === 'function');
    } catch (e) {
      return false;
    }
  }

  /** すでに単独アプリ（ホーム画面から起動）として動いているかを判定する。 */
  function isStandaloneMode() {
    try {
      if (global.matchMedia && global.matchMedia('(display-mode: standalone)').matches) return true;
    } catch (e) {}
    try {
      if (global.navigator && global.navigator.standalone === true) return true;
    } catch (e) {}
    return false;
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /** 新しいタブで URL を開く。ポップアップブロック時だけ同一タブで開く。 */
  function openInstallTarget(url) {
    var win = null;
    try {
      // feature に noopener を渡すと成功時も null が返りポップアップブロックと区別できないため、
      // いったん参照を取得してから opener を切断する（noopener と同等の隔離）
      win = global.open(url, '_blank');
    } catch (e) {
      win = null;
    }
    if (win) {
      try { win.opener = null; } catch (e) {}
      return true;
    }
    try { global.location.href = url; } catch (e) {}
    return false;
  }

  /* ------------------------------------------------------------------ */
  /* ランチャー（ポータル各カードの「ホームに追加」ボタン）              */
  /* ------------------------------------------------------------------ */

  function openInstallFallback(urlAttr) {
    var target = '';
    var base = '';
    try { base = global.location.href; } catch (e) {}
    var raw = urlAttr || '';
    if (!raw) {
      try { raw = global.location.pathname + global.location.search; } catch (e) {}
    }
    if (base && typeof URL === 'function') {
      try { target = new URL(raw, base).href; } catch (e) { target = raw; }
    } else {
      target = raw;
    }
    if (!target) return;
    openInstallTarget(buildInstallUrl(target));
  }

  function handleInstallClick(btn) {
    var manifestAttr = '';
    var urlAttr = '';
    try {
      manifestAttr = btn.getAttribute('data-pwa-manifest') || '';
      urlAttr = btn.getAttribute('data-pwa-url') || '';
    } catch (e) {}
    var base = '';
    try { base = global.location.href; } catch (e) {}
    var resolvedManifest = resolveManifestUrl(manifestAttr, base);
    var nav = global.navigator || {};

    if (typeof nav.install === 'function' && resolvedManifest) {
      // Web Install API（navigator.install）を優先する
      var result = null;
      try {
        result = nav.install({ manifest: resolvedManifest });
      } catch (err) {
        if (!(err && err.name === 'AbortError')) openInstallFallback(urlAttr);
        return;
      }
      if (result && typeof result.then === 'function') {
        result.then(function () {}, function (err) {
          if (err && err.name === 'AbortError') return; // キャンセルは何もしない
          openInstallFallback(urlAttr);
        });
      }
      return;
    }
    openInstallFallback(urlAttr);
  }

  try {
    document.addEventListener('click', function (ev) {
      var target = ev.target;
      var btn = null;
      if (target && typeof target.closest === 'function') {
        btn = target.closest('[data-pwa-install]');
      }
      if (!btn) return;
      try { ev.preventDefault(); } catch (e) {}
      handleInstallClick(btn);
    });
  } catch (e) {}

  /* ------------------------------------------------------------------ */
  /* ガイドシート（Shadow DOM でアプリ CSS と完全に隔離）                */
  /* ------------------------------------------------------------------ */

  var SHARE_ICON_SVG =
    '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false" ' +
    'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M12 15V3"/><path d="M8 7l4-4 4 4"/>' +
    '<path d="M5 11v8a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19v-8"/></svg>';

  var SHEET_CSS = [
    '*,*::before,*::after{box-sizing:border-box;}',
    '[hidden]{display:none !important;}',
    '.gpi-overlay{position:absolute;inset:0;display:flex;align-items:flex-end;justify-content:center;',
    'background:rgba(15,23,42,.55);font-family:"Zen Kaku Gothic New","Hiragino Kaku Gothic ProN",',
    '"Hiragino Sans","BIZ UDPGothic",system-ui,sans-serif;color:#1f2933;line-height:1.6;',
    'letter-spacing:normal;text-align:left;-webkit-tap-highlight-color:transparent;',
    'animation:gpi-fade .18s ease both;}',
    '.gpi-sheet{position:relative;width:100%;max-width:520px;max-height:86vh;overflow-y:auto;',
    'touch-action:pan-y;background:#ffffff;border-radius:20px 20px 0 0;',
    'padding:14px 18px calc(18px + env(safe-area-inset-bottom,0px));',
    'box-shadow:0 -8px 32px rgba(15,23,42,.28);animation:gpi-rise .24s ease both;',
    '-webkit-user-select:text;user-select:text;}',
    '@media (min-width:640px){.gpi-overlay{align-items:center;}',
    '.gpi-sheet{border-radius:20px;max-width:460px;box-shadow:0 18px 48px rgba(15,23,42,.32);}}',
    '.gpi-head{display:flex;align-items:center;gap:12px;margin:0 0 14px;}',
    '.gpi-icon{width:42px;height:42px;border-radius:10px;flex-shrink:0;display:block;}',
    '.gpi-title{margin:0;font-size:16px;font-weight:800;line-height:1.4;color:#111827;',
    'flex:1;min-width:0;word-break:break-word;}',
    '.gpi-close{appearance:none;border:1px solid #dde3ea;background:#f4f6f9;color:#52607a;',
    'width:34px;height:34px;border-radius:999px;font-size:19px;line-height:1;cursor:pointer;',
    'flex-shrink:0;display:inline-flex;align-items:center;justify-content:center;padding:0;',
    'font-family:inherit;}',
    '.gpi-close:hover{border-color:#94a3b8;color:#1e2a4a;}',
    '.gpi-close:focus-visible{outline:2px solid #4f46e5;outline-offset:2px;}',
    '.gpi-lead{margin:0 0 6px;font-size:15px;font-weight:700;color:#111827;}',
    '.gpi-text{margin:0 0 14px;font-size:14px;color:#4b5563;}',
    '.gpi-note{margin:12px 0 0;font-size:12.5px;line-height:1.7;color:#6b7280;}',
    '.gpi-steps{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px;}',
    '.gpi-step{display:flex;align-items:flex-start;gap:10px;font-size:14.5px;color:#1f2933;}',
    '.gpi-step-num{flex-shrink:0;width:24px;height:24px;border-radius:999px;background:#1e2a4a;',
    'color:#ffffff;font-size:12px;font-weight:700;display:inline-flex;align-items:center;',
    'justify-content:center;margin-top:1px;}',
    '.gpi-step-body{flex:1;min-width:0;}',
    '.gpi-step-body strong{font-weight:800;color:#111827;}',
    '.gpi-share{display:inline-flex;align-items:center;justify-content:center;vertical-align:-4px;',
    'width:28px;height:24px;border:1px solid #dde3ea;border-radius:6px;background:#f8fafc;',
    'color:#1e2a4a;margin:0 2px;}',
    '.gpi-actions{margin-top:14px;display:flex;flex-direction:column;gap:8px;align-items:flex-start;}',
    '.gpi-btn{appearance:none;border:1px solid #1e2a4a;background:#1e2a4a;color:#ffffff;',
    'font-family:inherit;font-size:14px;font-weight:700;line-height:1.2;padding:11px 18px;',
    'border-radius:999px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;',
    'gap:6px;max-width:100%;}',
    '.gpi-btn:hover{filter:brightness(1.1);}',
    '.gpi-btn:focus-visible{outline:2px solid #4f46e5;outline-offset:2px;}',
    '.gpi-btn--ghost{background:#ffffff;color:#1e2a4a;border-color:#cbd5e1;}',
    '.gpi-install-wrap{display:flex;flex-direction:column;gap:6px;align-items:stretch;}',
    '.gpi-install-wrap .gpi-btn{width:100%;padding:13px 18px;font-size:15px;}',
    '.gpi-copied{margin:6px 0 0;font-size:13px;font-weight:700;color:#15803d;}',
    '@keyframes gpi-fade{from{opacity:0;}to{opacity:1;}}',
    '@keyframes gpi-rise{from{opacity:0;transform:translateY(18px);}to{opacity:1;transform:translateY(0);}}',
    '@media (prefers-reduced-motion:reduce){.gpi-overlay,.gpi-sheet{animation:none;}}'
  ].join('');

  /** ページ内のアイコン・アプリ名を取得する。 */
  function getAppMeta() {
    var name = '';
    var icon = '';
    try {
      var titleMeta = document.querySelector('meta[name="apple-mobile-web-app-title"]');
      if (titleMeta) name = String(titleMeta.getAttribute('content') || '').trim();
      if (!name) name = String(document.title || '').trim();
      var touchLink = document.querySelector('link[rel="apple-touch-icon"]');
      if (touchLink) icon = String(touchLink.getAttribute('href') || '').trim();
      if (!icon) {
        var favLink = document.querySelector('link[rel="icon"]');
        if (favLink) icon = String(favLink.getAttribute('href') || '').trim();
      }
    } catch (e) {}
    return { name: name || 'このアプリ', icon: icon };
  }

  function buildBodyHtml(env) {
    if (env.kind === 'inapp') {
      return '' +
        '<p class="gpi-lead">アプリ内ブラウザからは追加できません。</p>' +
        '<p class="gpi-text">右下のメニューなどから「Safari / Chrome で開く」を選んでください。</p>' +
        '<div class="gpi-actions">' +
        '<button type="button" class="gpi-btn gpi-btn--ghost" data-gpi-copy>URLをコピー</button>' +
        '<p class="gpi-copied" data-gpi-copied hidden>コピーしました</p>' +
        '</div>';
    }
    if (env.kind === 'iphone' || env.kind === 'ipad') {
      var position = env.kind === 'ipad' ? '右上' : '下';
      return '' +
        '<ol class="gpi-steps">' +
        '<li class="gpi-step"><span class="gpi-step-num">1</span><span class="gpi-step-body">' +
        '画面<strong>' + position + '</strong>の共有ボタン' +
        '<span class="gpi-share">' + SHARE_ICON_SVG + '</span>をタップ</span></li>' +
        '<li class="gpi-step"><span class="gpi-step-num">2</span><span class="gpi-step-body">' +
        '「ホーム画面に追加」をタップ</span></li>' +
        '<li class="gpi-step"><span class="gpi-step-num">3</span><span class="gpi-step-body">' +
        '右上の「追加」をタップ</span></li>' +
        '</ol>';
    }
    if (env.kind === 'android') {
      return '' +
        '<div class="gpi-install-wrap" data-gpi-install-wrap hidden>' +
        '<button type="button" class="gpi-btn" data-gpi-native>このアプリをインストール</button>' +
        '</div>' +
        '<p class="gpi-note">ボタンが出ない場合：右上のメニュー（⋮）→「アプリをインストール」または「ホーム画面に追加」</p>';
    }
    // PC その他
    return '' +
      '<div class="gpi-install-wrap" data-gpi-install-wrap hidden>' +
      '<button type="button" class="gpi-btn" data-gpi-native>このアプリをインストール</button>' +
      '</div>' +
      '<p class="gpi-note">アドレスバーのインストールアイコン、またはブラウザのメニューから「アプリをインストール」を選んでください。</p>';
  }

  function buildSheetMarkup(env, meta) {
    var iconHtml = meta.icon
      ? '<img class="gpi-icon" src="' + escapeHtml(meta.icon) + '" alt="">'
      : '';
    return '' +
      '<div class="gpi-overlay" data-gpi-overlay>' +
      '<section class="gpi-sheet" role="dialog" aria-modal="true" aria-label="ホーム画面に追加の手順">' +
      '<header class="gpi-head">' +
      iconHtml +
      '<h2 class="gpi-title">' + escapeHtml(meta.name) + '</h2>' +
      '<button type="button" class="gpi-close" data-gpi-close aria-label="閉じる">×</button>' +
      '</header>' +
      '<div class="gpi-body">' + buildBodyHtml(env) + '</div>' +
      '</section>' +
      '</div>';
  }

  function copyTextToClipboard(text) {
    var promise = null;
    try {
      if (global.navigator && global.navigator.clipboard && typeof global.navigator.clipboard.writeText === 'function') {
        promise = global.navigator.clipboard.writeText(text);
      }
    } catch (e) {
      promise = null;
    }
    if (promise && typeof promise.then === 'function') {
      return promise.then(function () { return true; }, function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }

  function legacyCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
      (document.body || document.documentElement).appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      if (ta.parentNode) ta.parentNode.removeChild(ta);
      return !!ok;
    } catch (e) {
      return false;
    }
  }

  function showGuideSheet() {
    if (currentSheet) return;
    var meta = getAppMeta();
    var nav = global.navigator || {};
    var env = detectInstallEnv(nav.userAgent || '', nav.platform || '', nav.maxTouchPoints || 0);

    var host = document.createElement('div');
    host.id = HOST_ID;
    host.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;z-index:2147483000;display:block;';
    if (typeof host.attachShadow !== 'function') return;
    var shadow = host.attachShadow({ mode: 'open' });

    var styleEl = document.createElement('style');
    styleEl.textContent = SHEET_CSS;
    shadow.appendChild(styleEl);

    var root = document.createElement('div');
    root.innerHTML = buildSheetMarkup(env, meta);
    shadow.appendChild(root);

    // ホストは body 直下へ追加し、アプリ側のイベントハンドラへクリック等が漏れないようにする
    (document.body || document.documentElement).appendChild(host);
    ['click', 'pointerdown', 'pointerup', 'touchstart'].forEach(function (type) {
      host.addEventListener(type, function (ev) {
        try { ev.stopPropagation(); } catch (e) {}
      });
    });

    var overlay = root.querySelector('[data-gpi-overlay]');
    var closeBtn = root.querySelector('[data-gpi-close]');
    var installWrap = root.querySelector('[data-gpi-install-wrap]');
    var nativeBtn = root.querySelector('[data-gpi-native]');
    var copyBtn = root.querySelector('[data-gpi-copy]');
    var copiedNote = root.querySelector('[data-gpi-copied]');

    function close() {
      if (!currentSheet) return;
      try { document.removeEventListener('keydown', currentSheet.onKeyDown, true); } catch (e) {}
      try { host.parentNode && host.parentNode.removeChild(host); } catch (e) {
        try { host.remove(); } catch (e2) {}
      }
      currentSheet = null;
    }

    function onKeyDown(ev) {
      if (ev && ev.key === 'Escape') {
        try { ev.preventDefault(); } catch (e) {}
        close();
      }
    }

    function syncInstallButton() {
      if (!installWrap) return;
      installWrap.hidden = !(deferredPrompt || hasNativeInstall());
    }

    if (overlay) {
      overlay.addEventListener('click', function (ev) {
        if (ev.target === overlay) close();
      });
    }
    if (closeBtn) closeBtn.addEventListener('click', close);

    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var href = '';
        try { href = global.location.href; } catch (e) {}
        // install パラメータが残った URL を共有すると開き直しで案内が再表示されるため除く
        copyTextToClipboard(stripInstallParam(href)).then(function (ok) {
          if (ok) {
            if (copiedNote) copiedNote.hidden = false;
            copyBtn.textContent = 'コピーしました';
          } else if (copiedNote) {
            copiedNote.textContent = 'コピーできませんでした。URL を長押ししてコピーしてください。';
            copiedNote.hidden = false;
          }
        });
      });
    }

    if (nativeBtn) {
      nativeBtn.addEventListener('click', function () {
        if (deferredPrompt) {
          var promptEvent = deferredPrompt;
          deferredPrompt = null;
          try {
            promptEvent.prompt();
            if (promptEvent.userChoice && typeof promptEvent.userChoice.then === 'function') {
              promptEvent.userChoice.then(syncInstallButton, syncInstallButton);
            } else {
              syncInstallButton();
            }
          } catch (e) {
            syncInstallButton();
          }
          return;
        }
        var nav2 = global.navigator || {};
        if (typeof nav2.install === 'function') {
          var manifestHref = '';
          try {
            var link = document.querySelector('link[rel="manifest"]');
            if (link) manifestHref = link.getAttribute('href') || '';
          } catch (e) {}
          var base = '';
          try { base = global.location.href; } catch (e) {}
          var resolved = resolveManifestUrl(manifestHref, base);
          try {
            var p = resolved ? nav2.install({ manifest: resolved }) : nav2.install();
            if (p && typeof p.then === 'function') {
              p.then(syncInstallButton, function (err) {
                if (err && err.name === 'AbortError') return;
                syncInstallButton();
              });
            }
          } catch (e) {
            // 失敗しても下の手順案内はそのまま読める
          }
        }
      });
    }

    syncInstallButton();
    document.addEventListener('keydown', onKeyDown, true);

    currentSheet = { host: host, close: close, onKeyDown: onKeyDown, onPromptAvailable: syncInstallButton };
  }

  function init() {
    // すでにホーム画面から起動している（standalone）ときは案内を出さない
    if (isStandaloneMode()) return;
    var search = '';
    try { search = global.location.search || ''; } catch (e) {}
    if (!hasInstallParam(search)) return;

    // install=1 だけを即座に URL から取り除く（他のクエリ・#hash は維持）
    try {
      var pathname = '';
      var hash = '';
      try { pathname = global.location.pathname || ''; } catch (e) {}
      try { hash = global.location.hash || ''; } catch (e) {}
      var cleaned = stripInstallParam(pathname + search + hash);
      if (global.history && typeof global.history.replaceState === 'function') {
        global.history.replaceState(null, '', cleaned);
      }
    } catch (e) {}

    showGuideSheet();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(typeof window !== 'undefined' ? window : this);
