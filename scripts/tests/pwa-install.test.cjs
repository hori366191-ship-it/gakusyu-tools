/**
 * PWA インストール対応のオフライン回帰テスト
 * 実行: node --test scripts/tests/pwa-install.test.cjs
 *
 * - 21 件のマニフェスト（site/pwa/<slug>/manifest.webmanifest）と PNG アイコンの整合
 * - ポータル＋全 20 アプリの <head>（manifest / apple-touch-icon / pwa-install.js）
 * - ポータルカードの card-slot 構造（a 内に button をネストしない）
 * - site/shared/pwa-install.js の純粋関数（detectInstallEnv / stripInstallParam / buildInstallUrl）
 */
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..', '..');
const SITE = path.join(ROOT, 'site');
const INSTALL_JS_PATH = path.join(SITE, 'shared', 'pwa-install.js');
const INSTALL_JS = fs.readFileSync(INSTALL_JS_PATH, 'utf8');
const SLUGS = ['portal'].concat(Array.from({ length: 20 }, (_, i) => 'app' + (i + 1)));

function readSite(rel) {
  return fs.readFileSync(path.join(SITE, rel), 'utf8');
}

function headOf(html) {
  const i = html.indexOf('</head>');
  return i >= 0 ? html.slice(0, i) : '';
}

function loadApi() {
  const windowObj = { addEventListener() {} };
  const ctx = vm.createContext({ window: windowObj, URL: URL });
  vm.runInContext(INSTALL_JS, ctx);
  return windowObj.__GAKUSYU_PWA_INSTALL__;
}

test('[静的] 21 件のマニフェストが仕様どおりで、解決済み id が一意', () => {
  const resolvedIds = new Map();
  for (const slug of SLUGS) {
    const manifestPath = path.join(SITE, 'pwa', slug, 'manifest.webmanifest');
    assert.ok(fs.existsSync(manifestPath), slug + ': マニフェストがある');
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

    assert.equal(manifest.display, 'standalone', slug + ': display');
    assert.equal(manifest.lang, 'ja', slug + ': lang');
    assert.ok(typeof manifest.id === 'string' && manifest.id.length > 0, slug + ': id');
    assert.ok(typeof manifest.start_url === 'string' && manifest.start_url.length > 0, slug + ': start_url');
    assert.ok(typeof manifest.scope === 'string' && manifest.scope.length > 0, slug + ': scope');
    assert.ok(typeof manifest.name === 'string' && manifest.name.length > 0, slug + ': name');
    assert.ok(typeof manifest.short_name === 'string' && manifest.short_name.length > 0, slug + ': short_name');
    assert.match(manifest.theme_color, /^#[0-9a-fA-F]{6}$/, slug + ': theme_color');
    assert.match(manifest.background_color, /^#[0-9a-fA-F]{6}$/, slug + ': background_color');

    assert.ok(Array.isArray(manifest.icons), slug + ': icons は配列');
    for (const size of [192, 512]) {
      const icon = manifest.icons.find((it) => it.sizes === size + 'x' + size);
      assert.ok(icon, slug + ': ' + size + ' アイコン定義');
      assert.equal(icon.type, 'image/png', slug + ': ' + size + ' は PNG');
      assert.equal(icon.purpose, 'any', slug + ': ' + size + ' の purpose');
      const iconPath = path.resolve(path.dirname(manifestPath), icon.src);
      assert.ok(fs.existsSync(iconPath), slug + ': ' + size + ' PNG が実在 (' + icon.src + ')');
      const buf = fs.readFileSync(iconPath);
      assert.equal(buf.slice(0, 8).toString('hex'), '89504e470d0a1a0a', slug + ': PNG 署名');
      assert.equal(buf.readUInt32BE(16), size, slug + ': PNG 幅');
      assert.equal(buf.readUInt32BE(20), size, slug + ': PNG 高さ');
    }
    // apple-touch-icon 用 180 PNG も実在する
    const touchIcon = path.join(SITE, 'pwa', 'icons', slug + '-180.png');
    assert.ok(fs.existsSync(touchIcon), slug + ': 180 PNG が実在');

    // 解決済み id の一意性（相対 id をマニフェスト URL 基準で解決）
    const base = 'https://example.test/gakusyu-tools/pwa/' + slug + '/manifest.webmanifest';
    const resolved = new URL(manifest.id, base).href;
    assert.ok(!resolvedIds.has(resolved), slug + ': 解決済み id が重複 (' + resolved + ')');
    resolvedIds.set(resolved, slug);
  }
  assert.equal(resolvedIds.size, SLUGS.length);
  assert.equal(resolvedIds.get('https://example.test/gakusyu-tools/'), 'portal');
  assert.equal(resolvedIds.get('https://example.test/gakusyu-tools/app19/index.html'), 'app19');

  // 教室タブレット用（app19 shared）マニフェストと app19 用マニフェストの整合
  const sharedManifestPath = path.join(SITE, 'pwa', 'app19-shared', 'manifest.webmanifest');
  assert.ok(fs.existsSync(sharedManifestPath), 'app19-shared: マニフェストがある');
  const sharedManifest = JSON.parse(fs.readFileSync(sharedManifestPath, 'utf8'));
  assert.equal(sharedManifest.id, '../../app19/index.html?shared=1');
  assert.equal(sharedManifest.start_url, '../../app19/index.html?shared=1');
  assert.equal(sharedManifest.scope, '../../app19/');
  assert.equal(sharedManifest.name, 'レトロタイプライター英単語 (教室タブレット用)');
  assert.equal(sharedManifest.short_name, '英単語(教室)');
  assert.equal(sharedManifest.display, 'standalone');
  assert.equal(sharedManifest.lang, 'ja');
  assert.match(sharedManifest.theme_color, /^#[0-9a-fA-F]{6}$/);
  assert.match(sharedManifest.background_color, /^#[0-9a-fA-F]{6}$/);
  assert.ok(Array.isArray(sharedManifest.icons));
  for (const size of [192, 512]) {
    const icon = sharedManifest.icons.find((it) => it.sizes === size + 'x' + size);
    assert.ok(icon, 'app19-shared: ' + size + ' アイコン定義');
    assert.equal(icon.type, 'image/png');
    const iconPath = path.resolve(path.dirname(sharedManifestPath), icon.src);
    assert.ok(fs.existsSync(iconPath), 'app19-shared: ' + size + ' PNG が実在 (' + icon.src + ')');
    const buf = fs.readFileSync(iconPath);
    assert.equal(buf.slice(0, 8).toString('hex'), '89504e470d0a1a0a');
    assert.equal(buf.readUInt32BE(16), size);
    assert.equal(buf.readUInt32BE(20), size);
  }
  const sharedResolved = new URL(sharedManifest.id, 'https://example.test/gakusyu-tools/pwa/app19-shared/manifest.webmanifest').href;
  assert.equal(sharedResolved, 'https://example.test/gakusyu-tools/app19/index.html?shared=1');
  assert.ok(!resolvedIds.has(sharedResolved), 'app19-shared の解決済み id は他と重複しない');

  const appManifestSharedPath = path.join(SITE, 'app19', 'app-manifest-shared.json');
  assert.ok(fs.existsSync(appManifestSharedPath), 'site/app19/app-manifest-shared.json がある');
  const appManifestShared = JSON.parse(fs.readFileSync(appManifestSharedPath, 'utf8'));
  assert.equal(appManifestShared.id, './index.html?shared=1');
  assert.equal(appManifestShared.start_url, './index.html?shared=1');
  assert.equal(appManifestShared.scope, './');
  assert.equal(appManifestShared.name, 'レトロタイプライター英単語 (教室タブレット用)');
  assert.equal(appManifestShared.short_name, '英単語(教室)');
  assert.equal(appManifestShared.display, 'standalone');
  assert.ok(Array.isArray(appManifestShared.icons) && appManifestShared.icons.length >= 1);
});

test('[静的] ポータルと全 20 アプリの head に manifest / apple-touch-icon / pwa-install.js がある', () => {
  const portalHead = headOf(readSite('index.html'));
  assert.match(portalHead, /<link rel="manifest" href="\.\/pwa\/portal\/manifest\.webmanifest">/);
  assert.match(portalHead, /<link rel="apple-touch-icon" href="\.\/pwa\/icons\/portal-180\.png">/);
  assert.match(portalHead, /<script defer src="\.\/shared\/pwa-install\.js"><\/script>/);
  assert.match(portalHead, /<meta name="theme-color" content="#1e2a4a">/);
  assert.match(portalHead, /name="apple-mobile-web-app-capable" content="yes"/);
  assert.match(portalHead, /name="apple-mobile-web-app-title" content="学習ツール"/);

  for (let n = 1; n <= 20; n++) {
    const app = 'app' + n;
    const head = headOf(readSite(app + '/index.html'));
    // pwa-install.js は defer で 1 回だけ読み込む
    assert.equal((head.match(/pwa-install\.js/g) || []).length, 1, app + ': pwa-install.js は 1 回');
    assert.match(head, /<script defer src="\.\.\/shared\/pwa-install\.js"><\/script>/, app + ': pwa-install.js');
    assert.match(
      head,
      new RegExp('<link rel="apple-touch-icon" href="\\.\\./pwa/icons/' + app + '-180\\.png">'),
      app + ': apple-touch-icon'
    );
    if (n === 19) {
      // app19 は既存の ./app-manifest.json を維持する
      assert.match(head, /<link rel="manifest" href="\.\/app-manifest\.json">/, 'app19: 既存 manifest を維持');
    } else {
      assert.match(
        head,
        new RegExp('<link rel="manifest" href="\\.\\./pwa/' + app + '/manifest\\.webmanifest">'),
        app + ': manifest'
      );
    }
    assert.match(head, /name="theme-color"/, app + ': theme-color');
    assert.match(head, /name="apple-mobile-web-app-capable" content="yes"/, app + ': capable');
    assert.match(head, /name="apple-mobile-web-app-title"/, app + ': title');
  }

  // ビルド生成元・テンプレートも同期している
  const app14Build = fs.readFileSync(path.join(SITE, 'app14', 'build.mjs'), 'utf8');
  assert.match(app14Build, /\.\.\/pwa\/app14\/manifest\.webmanifest/);
  assert.match(app14Build, /\.\.\/pwa\/icons\/app14-180\.png/);
  assert.match(app14Build, /\.\.\/shared\/pwa-install\.js/);

  const app16Build = fs.readFileSync(path.join(SITE, 'app16', 'build.mjs'), 'utf8');
  assert.match(app16Build, /\.\.\/pwa\/app16\/manifest\.webmanifest/);
  assert.match(app16Build, /\.\.\/pwa\/icons\/app16-180\.png/);
  assert.match(app16Build, /\.\.\/shared\/pwa-install\.js/);

  const template = fs.readFileSync(path.join(ROOT, 'site-src', 'app19', 'web', 'template.html'), 'utf8');
  const templateHead = headOf(template);
  assert.match(templateHead, /<link rel="manifest" href="\.\/app-manifest\.json">/);
  assert.match(templateHead, /<link rel="apple-touch-icon" href="\.\.\/pwa\/icons\/app19-180\.png">/);
  assert.match(templateHead, /<script defer src="\.\.\/shared\/pwa-install\.js"><\/script>/);
  // ?shared=1 起動時は pwa-install.js より前に共有端末用マニフェストへ差し替える
  const manifestLinkAt = templateHead.indexOf('<link rel="manifest" href="./app-manifest.json">');
  const sharedSwitchAt = templateHead.indexOf("setAttribute('href', './app-manifest-shared.json')");
  const installScriptAt = templateHead.indexOf('<script defer src="../shared/pwa-install.js"></script>');
  assert.ok(manifestLinkAt >= 0 && sharedSwitchAt > manifestLinkAt && installScriptAt > sharedSwitchAt, 'manifest 差し替えスクリプトの位置');
  assert.match(templateHead, /params\.get\('shared'\) !== '1'/);

  // app19 の既存 app-manifest.json に id と PNG アイコンが追加されている
  const app19Manifest = JSON.parse(readSite('app19/app-manifest.json'));
  assert.equal(app19Manifest.id, './index.html');
  assert.equal(app19Manifest.display, 'standalone');
  assert.equal(app19Manifest.start_url, './index.html');
  assert.ok(Array.isArray(app19Manifest.icons) && app19Manifest.icons.length >= 1);
  assert.ok(app19Manifest.icons.some((i) => i.src === '../pwa/icons/app19-192.png' && i.sizes === '192x192' && i.type === 'image/png'));
  assert.ok(app19Manifest.icons.some((i) => i.src === '../pwa/icons/app19-512.png' && i.sizes === '512x512' && i.type === 'image/png'));
});

test('[静的] ポータル全カードが card-slot で包まれ、兄弟に「ホームに追加」ボタンがある', () => {
  const html = readSite('index.html');
  const cardRe = /<a class="card (subj--\w+)" href="\.\/(app\d+)\/" target="_blank" rel="noopener">[\s\S]*?<\/a>/g;
  const cards = [...html.matchAll(cardRe)];
  assert.equal(cards.length, 19, '通常カードは 19 枚');

  for (const m of cards) {
    const app = m[2];
    const start = m.index;
    // カードの直前に <div class="card-slot"> がある（間は空白のみ）
    const slotOpen = html.lastIndexOf('<div class="card-slot">', start);
    assert.ok(slotOpen >= 0, app + ': card-slot で包まれている');
    assert.match(html.slice(slotOpen + '<div class="card-slot">'.length, start), /^\s*$/, app + ': card-slot 直下にカード');

    // </a> の直後に「ホームに追加」ボタンがあり、その直後で card-slot を閉じる
    const afterCard = html.slice(m.index + m[0].length);
    const btnRe = /^\s*<button type="button" class="card-install-btn" data-pwa-install data-pwa-url="\.\/(app\d+)\/" data-pwa-manifest="\.\/pwa\/(app\d+)\/manifest\.webmanifest" data-pwa-name="([^"]+)" aria-label="([^"]+)">[\s\S]*?<\/button>\s*<\/div>/;
    const btn = btnRe.exec(afterCard);
    assert.ok(btn, app + ': 直後に card-install-btn がある');
    assert.equal(btn[1], app, app + ': data-pwa-url');
    assert.equal(btn[2], app, app + ': data-pwa-manifest');
    assert.ok(btn[3].length > 0, app + ': data-pwa-name');
    assert.equal(btn[4], btn[3] + 'をホーム画面に追加', app + ': aria-label');
    assert.ok(btn[0].includes('ホームに追加'), app + ': ボタン文言');
    assert.ok(btn[0].includes('<svg'), app + ': ボタンに SVG アイコン');

    // <a> 内に <button> をネストしない（HTML 仕様違反の回避）
    assert.ok(!/<button\b/.test(m[0]), app + ': カード内に button が無い');
  }

  const slotCount = (html.match(/<div class="card-slot">/g) || []).length;
  const btnCount = (html.match(/class="card-install-btn"/g) || []).length;
  assert.equal(slotCount, 20, 'card-slot は 20 個（通常カード19枚＋教室タブレット用別カード）');
  assert.equal(btnCount, 20, 'card-install-btn は 20 個');
  assert.ok(!/<a\b[^>]*>(?:(?!<\/a>)[\s\S])*?<button\b/.test(html), '<a> 内に <button> をネストしない');

  // 教室タブレット用（?shared=1）の別カードが app19 カード直後に追加されている
  const sharedCardRe = /<div class="card-slot">\s*<a class="card subj--eng" href="\.\/app19\/\?shared=1" target="_blank" rel="noopener">[\s\S]*?<h3 class="card__title">レトロタイプライター英単語 \(教室タブレット用\)<\/h3>[\s\S]*?<\/a>\s*<button type="button" class="card-install-btn" data-pwa-install data-pwa-url="\.\/app19\/\?shared=1" data-pwa-manifest="\.\/pwa\/app19-shared\/manifest\.webmanifest" data-pwa-name="レトロタイプライター英単語 \(教室タブレット用\)" aria-label="レトロタイプライター英単語 \(教室タブレット用\)をホーム画面に追加"[\s\S]*?>[\s\S]*?ホームに追加<\/button>\s*<\/div>/;
  const sharedCard = sharedCardRe.exec(html);
  assert.ok(sharedCard, '教室タブレット用の別カード・PWAボタンがある');
  const firstApp19CardAt = html.indexOf('<a class="card subj--eng" href="./app19/" target="_blank" rel="noopener">');
  assert.ok(firstApp19CardAt >= 0 && sharedCard.index > firstApp19CardAt, 'app19 カードより後に配置');
  assert.ok(!/<button\b/.test(sharedCard[0].slice(0, sharedCard[0].indexOf('</a>'))), '共有端末カードの <a> 内に button が無い');

  // 3 テーマとも card-slot / card-install-btn のスタイルを持つ
  assert.match(html, /\.card-slot \{/);
  assert.match(html, /\.card-install-btn \{/);
  const pop = readSite('themes/pop.css');
  const forest = readSite('themes/forest.css');
  assert.match(pop, /html\[data-theme="pop"\] \.cards > \.card-slot > \.card:hover/);
  assert.match(pop, /html\[data-theme="pop"\] \.card-install-btn \{/);
  assert.match(forest, /html\[data-theme="forest"\] \.cards > \.card-slot > \.card:hover/);
  assert.match(forest, /html\[data-theme="forest"\] \.card-install-btn \{/);
});

test('[静的] Service Worker を作成しない', () => {
  assert.doesNotMatch(INSTALL_JS, /serviceWorker/);
  for (const slug of SLUGS) {
    assert.ok(!fs.existsSync(path.join(SITE, 'pwa', slug, 'sw.js')), slug + ': sw.js なし');
  }
});

test('[vm] detectInstallEnv は端末・アプリ内ブラウザを判別する', () => {
  const api = loadApi();
  assert.equal(typeof api.detectInstallEnv, 'function');

  const iphone = api.detectInstallEnv(
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',
    'iPhone',
    5
  );
  assert.equal(iphone.kind, 'iphone');
  assert.equal(iphone.os, 'ios');
  assert.equal(iphone.browser, 'safari');
  assert.equal(iphone.inAppBrowser, false);

  // iPadOS 13+ は MacIntel + タッチ数 2 以上で iPad と判定する
  const ipad = api.detectInstallEnv(
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15',
    'MacIntel',
    5
  );
  assert.equal(ipad.kind, 'ipad');
  assert.equal(ipad.os, 'ipados');

  // タッチ非対応の Mac は iPad と誤判定しない
  const mac = api.detectInstallEnv(
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36',
    'MacIntel',
    0
  );
  assert.equal(mac.kind, 'desktop');
  assert.equal(mac.browser, 'chrome');

  const android = api.detectInstallEnv(
    'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36',
    'Linux armv81',
    5
  );
  assert.equal(android.kind, 'android');
  assert.equal(android.browser, 'chrome');

  const line = api.detectInstallEnv(
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Safari/604.1 Line/14.6.0',
    'iPhone',
    5
  );
  assert.equal(line.kind, 'inapp');
  assert.equal(line.inAppBrowser, true);

  const instagram = api.detectInstallEnv(
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 331.0.0.0',
    'iPhone',
    5
  );
  assert.equal(instagram.kind, 'inapp');

  const windows = api.detectInstallEnv(
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36 Edg/126.0.0.0',
    'Win32',
    0
  );
  assert.equal(windows.kind, 'desktop');
  assert.equal(windows.browser, 'edge');
});

test('[vm] stripInstallParam / buildInstallUrl / resolveManifestUrl', () => {
  const api = loadApi();
  assert.equal(typeof api.stripInstallParam, 'function');
  assert.equal(typeof api.buildInstallUrl, 'function');
  assert.equal(typeof api.resolveManifestUrl, 'function');

  // install=1 のみ除去し、他クエリと hash は保持する
  assert.equal(api.stripInstallParam('/gakusyu-tools/app1/?install=1'), '/gakusyu-tools/app1/');
  assert.equal(
    api.stripInstallParam('/gakusyu-tools/app1/?theme=pop&install=1&foo=2#sec'),
    '/gakusyu-tools/app1/?theme=pop&foo=2#sec'
  );
  assert.equal(api.stripInstallParam('?install=1#top'), '#top');
  assert.equal(
    api.stripInstallParam('https://example.test/g/app1/?install=1&theme=forest#x'),
    'https://example.test/g/app1/?theme=forest#x'
  );
  assert.equal(api.stripInstallParam('/g/app1/?theme=pop'), '/g/app1/?theme=pop');
  assert.equal(api.stripInstallParam('/g/app1/?theme=pop#call'), '/g/app1/?theme=pop#call');
  // 教室タブレット用 shared=1 は install 除去後も保持される
  assert.equal(api.stripInstallParam('/g/app19/?shared=1&install=1'), '/g/app19/?shared=1');

  // install=1 を付与（既存クエリ・hash を維持し、重複させない）
  assert.equal(api.buildInstallUrl('/g/app1/'), '/g/app1/?install=1');
  assert.equal(api.buildInstallUrl('/g/app1/?theme=pop#sec'), '/g/app1/?theme=pop&install=1#sec');
  assert.equal(api.buildInstallUrl('/g/app1/?install=1&theme=pop'), '/g/app1/?theme=pop&install=1');
  assert.equal(api.buildInstallUrl(api.buildInstallUrl('/g/app1/?theme=pop')), '/g/app1/?theme=pop&install=1');
  assert.equal(api.buildInstallUrl('/g/app19/?shared=1'), '/g/app19/?shared=1&install=1');

  // 相対マニフェスト URL を基準 URL から解決する
  assert.equal(
    api.resolveManifestUrl('./pwa/app1/manifest.webmanifest', 'https://example.test/gakusyu-tools/'),
    'https://example.test/gakusyu-tools/pwa/app1/manifest.webmanifest'
  );
  assert.equal(api.resolveManifestUrl('', 'https://example.test/'), '');
});

test('[vm] __GAKUSYU_PWA_INSTALL__.showGuide の公開と二重起動防止', () => {
  const api = loadApi();
  assert.equal(typeof api.showGuide, 'function', 'showGuide が公開されている');

  // 最小の DOM モックで showGuide を 2 回呼んでもシートが 1 枚しか作られないこと
  const appended = [];
  const docListeners = [];
  function makeEl(tag) {
    const el = {
      tagName: String(tag || '').toUpperCase(),
      style: {},
      children: [],
      id: '',
      textContent: '',
      innerHTML: '',
      attachShadow() {
        return { appendChild(child) { el.children.push(child); } };
      },
      querySelector() { return null; },
      addEventListener() {},
      appendChild(child) { el.children.push(child); appended.push(child); return child; },
      removeChild() {},
    };
    return el;
  }
  const fakeDocument = {
    readyState: 'complete',
    title: 'テストアプリ',
    createElement: makeEl,
    querySelector() { return null; },
    addEventListener(type, fn) { docListeners.push({ type, fn }); },
    removeEventListener() {},
    body: { appendChild(child) { appended.push(child); return child; } },
    documentElement: { appendChild(child) { appended.push(child); return child; } },
  };
  const windowObj = {
    navigator: {
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15',
      platform: 'MacIntel',
      maxTouchPoints: 5,
    },
    location: { search: '', pathname: '/', href: 'http://example.test/app19/' },
    addEventListener() {},
    matchMedia() { return { matches: false }; },
  };
  const ctx = vm.createContext({ window: windowObj, document: fakeDocument, URL: URL });
  vm.runInContext(INSTALL_JS, ctx);
  const api2 = windowObj.__GAKUSYU_PWA_INSTALL__;
  assert.equal(typeof api2.showGuide, 'function', 'DOM 環境でも showGuide が公開されている');

  assert.equal(appended.length, 0, '?install=1 なしでは自動表示されない');
  api2.showGuide();
  assert.equal(appended.length, 1, 'showGuide でシートを 1 回だけ追加する');
  const host = appended[0];
  assert.equal(host.id, 'gakusyu-pwa-install-host');
  const keydownBefore = docListeners.filter((l) => l.type === 'keydown').length;
  api2.showGuide();
  assert.equal(appended.length, 1, '二重呼び出しでもシートを増やさない');
  assert.equal(
    docListeners.filter((l) => l.type === 'keydown').length,
    keydownBefore,
    '二重呼び出しで keydown リスナーも重複登録しない'
  );
});
