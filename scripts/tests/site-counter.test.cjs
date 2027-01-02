/**
 * 自前ページカウンタ送信スクリプト自動挿入のオフラインテスト
 *
 * 実行: node --test scripts/tests/site-counter.test.cjs
 *
 * 対象:
 *   - scripts/inject-site-counter.cjs
 *   - .github/workflows/pages.yml
 *   - .github/workflows/tests.yml
 */
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..', '..');
const SITE = path.join(ROOT, 'site');
const SCRIPT_PATH = path.join(ROOT, 'scripts', 'inject-site-counter.cjs');
const staging = require(path.join(ROOT, 'scripts', 'app11', 'build-pages-staging.cjs'));
const injector = require(SCRIPT_PATH);

// 計測対象とすべき公開 HTML 全 32 件
const EXPECTED_PUBLIC_HTML = [
  'index.html',
  'credits.html',
  'app1/index.html',
  'app2/index.html',
  'app3/index.html',
  'app4/index.html',
  'app5/index.html',
  'app6/index.html',
  'app7/index.html',
  'app8/index.html',
  'app9/index.html',
  'app10/index.html',
  'app10/ledger.html',
  'app10/memorize.html',
  'app11/index.html',
  'app11/2d/index.html',
  'app11/3d/index.html',
  'app12/index.html',
  'app13/index.html',
  'app14/index.html',
  'app15/index.html',
  'app15/archaeology.html',
  'app15/bio.html',
  'app15/econds.html',
  'app15/mootcourt.html',
  'app15/orgchem.html',
  'app16/index.html',
  'app17/index.html',
  'app18/index.html',
  'app19/index.html',
  'app20/index.html',
  'app21/index.html'
];

const EXCLUDED_HTML = [
  'debug-probe.html',
  'shared/video-player/player-shell.html'
];

const tempDirs = [];

function makeTempDir(prefix) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
}

function countOccurrences(text, needle) {
  let count = 0;
  let pos = 0;
  for (;;) {
    const idx = text.indexOf(needle, pos);
    if (idx === -1) break;
    count += 1;
    pos = idx + needle.length;
  }
  return count;
}

function runCli(args, envOverrides) {
  const env = Object.assign({}, process.env);
  delete env.SITE_COUNTER_ENDPOINT;
  if (envOverrides) {
    for (const [key, value] of Object.entries(envOverrides)) {
      if (value === undefined) {
        delete env[key];
      } else {
        env[key] = value;
      }
    }
  }
  return spawnSync(process.execPath, [SCRIPT_PATH, ...args], {
    cwd: ROOT,
    env,
    encoding: 'utf8'
  });
}

// 挿入済み HTML からインライン script 本体を抽出する
function extractInjectedScript(html) {
  const markerIdx = html.indexOf(injector.MARKER);
  assert.notEqual(markerIdx, -1, 'マーカーが見つからない');
  const scriptOpen = html.indexOf('<script>', markerIdx);
  const scriptClose = html.indexOf('</script>', scriptOpen);
  assert.notEqual(scriptOpen, -1, '<script> 開始タグが見つからない');
  assert.notEqual(scriptClose, -1, '</script> 終了タグが見つからない');
  return html.slice(scriptOpen + '<script>'.length, scriptClose);
}

// 注入 JS をモックブラウザ環境で実行するヘルパー
function runInjectedScript(jsCode, opts) {
  const storage = new Map(Object.entries((opts && opts.initialStorage) || {}));
  const beaconCalls = [];
  const fetchCalls = [];
  const xhrCalls = [];
  const replaceCalls = [];
  const appendedNodes = [];
  const timers = [];
  const domListeners = [];

  const body = {
    appendChild(node) {
      node.parentNode = body;
      appendedNodes.push(node);
    },
    removeChild(node) {
      const idx = appendedNodes.indexOf(node);
      if (idx !== -1) appendedNodes.splice(idx, 1);
      node.parentNode = null;
    }
  };

  // XMLHttpRequest の軽量モック
  function MockXMLHttpRequest() {
    this._record = { method: null, url: null, async: null, headers: {}, body: null };
  }
  MockXMLHttpRequest.prototype.open = function open(method, url, isAsync) {
    this._record.method = method;
    this._record.url = url;
    this._record.async = isAsync;
  };
  MockXMLHttpRequest.prototype.setRequestHeader = function setRequestHeader(name, value) {
    this._record.headers[name] = value;
  };
  MockXMLHttpRequest.prototype.send = function send(data) {
    this._record.body = data;
    xhrCalls.push(this._record);
  };

  const sandbox = {
    URLSearchParams,
    Blob,
    location: {
      pathname: (opts && opts.pathname) || '/gakusyu-tools/app1/',
      search: (opts && opts.search) || '',
      hash: (opts && opts.hash) || ''
    },
    localStorage: {
      getItem(k) { return storage.has(k) ? storage.get(k) : null; },
      setItem(k, v) { storage.set(k, String(v)); },
      removeItem(k) { storage.delete(k); }
    },
    history: {
      replaceState(state, title, url) {
        replaceCalls.push(url);
      }
    },
    document: {
      readyState: (opts && opts.readyState) || 'complete',
      body: (opts && opts.readyState === 'loading') ? null : body,
      createElement(tag) {
        return { tagName: tag.toUpperCase(), textContent: '', style: { cssText: '' }, parentNode: null };
      },
      addEventListener(type, fn) {
        domListeners.push({ type, fn });
      }
    },
    navigator: opts && opts.noSendBeacon
      ? {}
      : {
          sendBeacon(url, blob) {
            beaconCalls.push({ url, blob });
            return true;
          }
        },
    setTimeout(fn, ms) {
      timers.push({ fn, ms });
      return timers.length;
    }
  };

  if (!(opts && opts.noFetch)) {
    sandbox.fetch = function mockFetch(url, init) {
      fetchCalls.push({ url, init });
      if (opts && opts.fetchReject) {
        return Promise.reject(new Error('network error'));
      }
      return Promise.resolve();
    };
  }

  if (!(opts && opts.noXhr)) {
    sandbox.XMLHttpRequest = MockXMLHttpRequest;
  }

  vm.runInNewContext(jsCode, sandbox);
  return {
    storage,
    beaconCalls,
    fetchCalls,
    xhrCalls,
    replaceCalls,
    appendedNodes,
    timers,
    domListeners,
    body,
    document: sandbox.document
  };
}

test.after(() => {
  for (const dir of tempDirs) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('[staging] 実配信物へ全 32 件挿入され、除外 2 件とローカル site/ は無改変・冪等性あり', () => {
  assert.equal(
    injector.DEFAULT_ENDPOINT,
    'https://olivekitchen83.sakura.ne.jp/lab/wp-json/kcl/v1/sync'
  );
  assert.equal(injector.MARKER, '<!-- kcl-page-sync -->');

  const base = makeTempDir('site-counter-staging-');
  const pagesDir = path.join(base, 'pages');
  staging.buildStaging(pagesDir);

  const result = injector.injectSiteCounter({ dir: pagesDir });
  assert.equal(result.endpoint, injector.DEFAULT_ENDPOINT);
  assert.equal(result.injected, EXPECTED_PUBLIC_HTML.length);
  assert.equal(result.skipped, 0);
  assert.equal(result.excluded, EXCLUDED_HTML.length);
  assert.equal(result.total, EXPECTED_PUBLIC_HTML.length + EXCLUDED_HTML.length);

  const expectedSnippet = injector.buildSnippet(injector.DEFAULT_ENDPOINT);

  for (const rel of EXPECTED_PUBLIC_HTML) {
    const abs = path.join(pagesDir, ...rel.split('/'));
    assert.ok(fs.existsSync(abs), '公開 HTML が存在しない: ' + rel);
    const html = fs.readFileSync(abs, 'utf8');
    assert.equal(
      countOccurrences(html, expectedSnippet),
      1,
      rel + ' にカウンタスニペットが 1 回だけ含まれること'
    );
    assert.equal(
      countOccurrences(html, injector.MARKER),
      1,
      rel + ' に二重挿入防止マーカーが 1 回だけ含まれること'
    );
    assert.equal(
      countOccurrences(html, injector.DEFAULT_ENDPOINT),
      1,
      rel + ' に送信先エンドポイントが 1 回だけ含まれること'
    );
    assert.ok(
      html.includes(expectedSnippet + '\n</head>'),
      rel + ' で </head> の直前にスニペットが配置されていること'
    );
  }

  for (const rel of EXCLUDED_HTML) {
    const abs = path.join(pagesDir, ...rel.split('/'));
    assert.ok(fs.existsSync(abs), '除外 HTML が存在しない: ' + rel);
    const html = fs.readFileSync(abs, 'utf8');
    assert.equal(html.includes(injector.MARKER), false, rel + ' にはマーカーを入れない');
    assert.equal(html.includes(injector.DEFAULT_ENDPOINT), false, rel + ' にはエンドポイントを入れない');
  }

  // ローカルの site/ 配下は変更されていないこと
  for (const rel of [...EXPECTED_PUBLIC_HTML, ...EXCLUDED_HTML]) {
    const siteHtml = fs.readFileSync(path.join(SITE, ...rel.split('/')), 'utf8');
    assert.equal(siteHtml.includes(injector.MARKER), false, 'site/' + rel + ' は無改変');
    assert.equal(siteHtml.includes(injector.DEFAULT_ENDPOINT), false, 'site/' + rel + ' は無改変');
  }

  // 冪等性: 同じディレクトリへ 2 回目を実行すると全件スキップされ重複しない
  const second = injector.injectSiteCounter({ dir: pagesDir });
  assert.equal(second.injected, 0);
  assert.equal(second.skipped, EXPECTED_PUBLIC_HTML.length);
  assert.equal(second.excluded, EXCLUDED_HTML.length);

  for (const rel of EXPECTED_PUBLIC_HTML) {
    const html = fs.readFileSync(path.join(pagesDir, ...rel.split('/')), 'utf8');
    assert.equal(countOccurrences(html, injector.MARKER), 1, rel + ' でマーカーが重複しない');
    assert.equal(countOccurrences(html, injector.DEFAULT_ENDPOINT), 1, rel + ' でエンドポイントが重複しない');
  }
});

test('[script] 広告ブロッカー NG ワード非含有・構文正当性・動作仕様の確認', async () => {
  const snippet = injector.buildSnippet(injector.DEFAULT_ENDPOINT);
  const lowerSnippet = snippet.toLowerCase();

  // 広告ブロッカー NG ワード（ping / beacon / sendBeacon を含む）が一切含まれないこと
  for (const ngWord of [
    'cloudflareinsights',
    'google-analytics',
    'gtag',
    'analytics',
    'track',
    'stats',
    'ping',
    'beacon',
    'sendbeacon'
  ]) {
    assert.equal(lowerSnippet.includes(ngWord), false, 'スニペットに NG ワードが含まれている: ' + ngWord);
  }

  // 抽出したインライン JS が new Function で構文エラーなくパースできること
  const html = '<!doctype html><html><head></head><body></body></html>';
  const dir = makeTempDir('site-counter-parse-');
  const htmlPath = path.join(dir, 'index.html');
  fs.writeFileSync(htmlPath, html, 'utf8');
  injector.injectSiteCounter({ dir });
  const jsCode = extractInjectedScript(fs.readFileSync(htmlPath, 'utf8'));
  assert.doesNotThrow(() => new Function(jsCode), 'インライン JS が構文エラーなくパースできること');

  // 動作 1: 通常訪問時は sendBeacon を使わず fetch(no-cors, keepalive, text/plain) で送信する
  const normal = runInjectedScript(jsCode, { pathname: '/gakusyu-tools/app3/' });
  assert.equal(normal.beaconCalls.length, 0);
  assert.equal(normal.xhrCalls.length, 0);
  assert.equal(normal.fetchCalls.length, 1);
  assert.equal(normal.fetchCalls[0].url, injector.DEFAULT_ENDPOINT);
  assert.equal(normal.fetchCalls[0].init.method, 'POST');
  assert.equal(normal.fetchCalls[0].init.mode, 'no-cors');
  assert.equal(normal.fetchCalls[0].init.keepalive, true);
  assert.equal(normal.fetchCalls[0].init.headers['Content-Type'], 'text/plain');
  assert.equal(
    normal.fetchCalls[0].init.body,
    JSON.stringify({ s: 'pages', p: '/gakusyu-tools/app3/' })
  );

  // 動作 1b: fetch が reject しても .catch() で握りつぶされ未処理拒否にならないこと
  const rejected = runInjectedScript(jsCode, {
    pathname: '/gakusyu-tools/app4/',
    fetchReject: true
  });
  assert.equal(rejected.fetchCalls.length, 1);
  assert.equal(rejected.beaconCalls.length, 0);
  assert.equal(rejected.xhrCalls.length, 0);
  await new Promise((resolve) => setImmediate(resolve));

  // 動作 2: fetch 未対応時は sendBeacon を使わず XMLHttpRequest でフォールバック送信する
  const fallback = runInjectedScript(jsCode, { pathname: '/gakusyu-tools/', noFetch: true });
  assert.equal(fallback.beaconCalls.length, 0);
  assert.equal(fallback.fetchCalls.length, 0);
  assert.equal(fallback.xhrCalls.length, 1);
  assert.equal(fallback.xhrCalls[0].method, 'POST');
  assert.equal(fallback.xhrCalls[0].url, injector.DEFAULT_ENDPOINT);
  assert.equal(fallback.xhrCalls[0].async, true);
  assert.equal(fallback.xhrCalls[0].headers['Content-Type'], 'text/plain');
  assert.equal(fallback.xhrCalls[0].body, JSON.stringify({ s: 'pages', p: '/gakusyu-tools/' }));

  // 動作 3: kcl_ignore=1 で除外保存・URL 除去・確認トースト表示・未送信
  const optOut = runInjectedScript(jsCode, {
    pathname: '/gakusyu-tools/',
    search: '?foo=1&kcl_ignore=1&bar=2',
    hash: '#sec',
    readyState: 'loading'
  });
  assert.equal(optOut.storage.get('kcl_no_count'), '1');
  assert.deepEqual(optOut.replaceCalls, ['/gakusyu-tools/?foo=1&bar=2#sec']);
  assert.equal(optOut.beaconCalls.length, 0);
  assert.equal(optOut.fetchCalls.length, 0);
  assert.equal(optOut.xhrCalls.length, 0);
  assert.equal(optOut.domListeners.length, 1);
  assert.equal(optOut.domListeners[0].type, 'DOMContentLoaded');
  optOut.document.body = optOut.body;
  optOut.domListeners[0].fn();
  assert.equal(optOut.appendedNodes.length, 1);
  assert.equal(optOut.appendedNodes[0].textContent, 'このブラウザを計測から除外しました');
  assert.equal(optOut.timers.length, 1);
  assert.equal(optOut.timers[0].ms, 3000);
  optOut.timers[0].fn();
  assert.equal(optOut.appendedNodes.length, 0);

  // 動作 4: kcl_no_count=1 保存済みなら送信しない
  const ignored = runInjectedScript(jsCode, { initialStorage: { kcl_no_count: '1' } });
  assert.equal(ignored.beaconCalls.length, 0);
  assert.equal(ignored.fetchCalls.length, 0);
  assert.equal(ignored.xhrCalls.length, 0);

  // 動作 5: kcl_ignore=0 で除外解除・URL 除去・確認トースト表示・この回は未送信
  const optIn = runInjectedScript(jsCode, {
    pathname: '/gakusyu-tools/',
    search: '?kcl_ignore=0',
    initialStorage: { kcl_no_count: '1' }
  });
  assert.equal(optIn.storage.has('kcl_no_count'), false);
  assert.deepEqual(optIn.replaceCalls, ['/gakusyu-tools/']);
  assert.equal(optIn.beaconCalls.length, 0);
  assert.equal(optIn.fetchCalls.length, 0);
  assert.equal(optIn.xhrCalls.length, 0);
  assert.equal(optIn.appendedNodes.length, 1);
  assert.equal(optIn.appendedNodes[0].textContent, 'このブラウザの計測除外を解除しました');
});

test('[endpoint] 不正エンドポイントの拒否と CLI / 環境変数の優先順位', () => {
  const dir = makeTempDir('site-counter-endpoint-');
  const htmlPath = path.join(dir, 'index.html');
  const original = '<!doctype html>\n<html><head></head><body>ok</body></html>\n';
  fs.writeFileSync(htmlPath, original, 'utf8');

  const invalidEndpoints = [
    '',
    'http://olivekitchen83.sakura.ne.jp/lab/wp-json/kcl/v1/sync',
    'javascript:alert(1)',
    'https://example.com/sync?a="quote"',
    "https://example.com/sync?a='quote'",
    'https://example.com/sync\nhttps://evil.example',
    'https://example.com/sync\r\nX: 1',
    'https://example.com/sync with space',
    ' https://example.com/sync',
    'https://example.com/sync</script>',
    'https://'
  ];

  for (const bad of invalidEndpoints) {
    assert.throws(
      () => injector.injectSiteCounter({ dir, endpoint: bad }),
      /エンドポイント URL/
    );
    const cli = runCli(['--dir', dir, '--endpoint', bad]);
    assert.equal(cli.status, 1, '不正エンドポイントで CLI が失敗すること: ' + JSON.stringify(bad));
  }
  assert.equal(fs.readFileSync(htmlPath, 'utf8'), original);

  // 環境変数フォールバック
  const envEndpoint = 'https://example.com/custom-env-sync';
  const cliEnv = runCli(['--dir', dir], { SITE_COUNTER_ENDPOINT: envEndpoint });
  assert.equal(cliEnv.status, 0, cliEnv.stderr);
  assert.ok(cliEnv.stdout.includes('injected=1'));
  assert.ok(fs.readFileSync(htmlPath, 'utf8').includes(envEndpoint));

  // --endpoint は環境変数より優先される
  fs.writeFileSync(htmlPath, original, 'utf8');
  const argEndpoint = 'https://example.com/custom-arg-sync';
  const cliArg = runCli(['--dir', dir, '--endpoint', argEndpoint], { SITE_COUNTER_ENDPOINT: envEndpoint });
  assert.equal(cliArg.status, 0, cliArg.stderr);
  const updated = fs.readFileSync(htmlPath, 'utf8');
  assert.ok(updated.includes(argEndpoint));
  assert.equal(updated.includes(envEndpoint), false);
});

test('[head-guard] </head> が 0 回または 2 回の HTML はエラー終了する', () => {
  const dirZero = makeTempDir('site-counter-nohead-');
  fs.writeFileSync(path.join(dirZero, 'bad.html'), '<html><body>no head</body></html>', 'utf8');
  assert.throws(
    () => injector.injectSiteCounter({ dir: dirZero }),
    /<\/head>/
  );

  const dirTwo = makeTempDir('site-counter-twohead-');
  fs.writeFileSync(
    path.join(dirTwo, 'dup.html'),
    '<html><head></head><head></head><body>dup</body></html>',
    'utf8'
  );
  assert.throws(
    () => injector.injectSiteCounter({ dir: dirTwo }),
    /<\/head>/
  );
});

test('[safety] リポジトリ直下・祖先・site/・その中・.git・シンボリックリンクを拒否する', (t) => {
  assert.throws(() => injector.injectSiteCounter({ dir: ROOT }), /リポジトリ直下/);
  assert.throws(() => injector.injectSiteCounter({ dir: path.dirname(ROOT) }), /祖先/);
  assert.throws(() => injector.injectSiteCounter({ dir: SITE }), /site\//);
  assert.throws(() => injector.injectSiteCounter({ dir: path.join(SITE, 'app1') }), /site\//);
  assert.throws(() => injector.injectSiteCounter({ dir: path.join(ROOT, '.git') }), /\.git/);
  assert.throws(() => injector.injectSiteCounter({ dir: path.join(ROOT, '.git', 'hooks') }), /\.git/);

  // 存在しないディレクトリ・ファイルも拒否
  const missing = path.join(makeTempDir('site-counter-missing-'), 'does-not-exist');
  assert.throws(() => injector.injectSiteCounter({ dir: missing }), /存在しない/);

  const fileDir = makeTempDir('site-counter-file-');
  const filePath = path.join(fileDir, 'plain.txt');
  fs.writeFileSync(filePath, 'x', 'utf8');
  assert.throws(() => injector.injectSiteCounter({ dir: filePath }), /ディレクトリではない/);

  // シンボリックリンク（対象自体および配下。作成できる環境のみ）
  const linkBase = makeTempDir('site-counter-symlink-');
  const realDir = path.join(linkBase, 'real');
  const linkDir = path.join(linkBase, 'link');
  const parentDir = path.join(linkBase, 'parent');
  const nestedLink = path.join(parentDir, 'nested');
  fs.mkdirSync(realDir);
  fs.mkdirSync(parentDir);
  try {
    fs.symlinkSync(realDir, linkDir, 'junction');
    fs.symlinkSync(realDir, nestedLink, 'junction');
  } catch (_) {
    t.skip('シンボリックリンクを作成できない環境');
    return;
  }
  assert.throws(() => injector.injectSiteCounter({ dir: linkDir }), /シンボリックリンク/);
  assert.throws(() => injector.injectSiteCounter({ dir: parentDir }), /シンボリックリンク/);
});

test('[workflow] pages.yml と tests.yml のステップ順・paths 整合性', () => {
  const pagesYml = fs.readFileSync(path.join(ROOT, '.github', 'workflows', 'pages.yml'), 'utf8');
  assert.ok(pagesYml.includes("- 'scripts/inject-site-counter.cjs'"));
  assert.ok(pagesYml.includes('name: Inject self-hosted page counter'));
  assert.ok(pagesYml.includes('node scripts/inject-site-counter.cjs --dir _pages'));
  assert.equal(pagesYml.includes('inject-cf-analytics.cjs'), false, 'pages.yml に旧スクリプト参照が残らないこと');
  assert.equal(pagesYml.includes('CF_WEB_ANALYTICS_TOKEN'), false, 'pages.yml に旧トークン参照が残らないこと');

  const idxBuild = pagesYml.indexOf('node scripts/app11/build-pages-staging.cjs --out _pages');
  const idxInject = pagesYml.indexOf('node scripts/inject-site-counter.cjs --dir _pages');
  const idxSetupPages = pagesYml.indexOf('uses: actions/configure-pages@v5');
  const idxUpload = pagesYml.indexOf('uses: actions/upload-pages-artifact@v3');
  assert.ok(idxBuild !== -1 && idxInject !== -1 && idxSetupPages !== -1 && idxUpload !== -1);
  assert.ok(idxBuild < idxInject, 'ビルドステージングの後にカウンタ挿入が来ること');
  assert.ok(idxInject < idxSetupPages, 'Setup Pages の前にカウンタ挿入が来ること');
  assert.ok(idxInject < idxUpload, 'Upload artifact の前にカウンタ挿入が来ること');

  const testsYml = fs.readFileSync(path.join(ROOT, '.github', 'workflows', 'tests.yml'), 'utf8');
  assert.equal(testsYml.includes('inject-cf-analytics.cjs'), false, 'tests.yml に旧スクリプト参照が残らないこと');
  const pushSectionStart = testsYml.indexOf('push:');
  const prSectionStart = testsYml.indexOf('pull_request:');
  const permsStart = testsYml.indexOf('permissions:');
  assert.ok(pushSectionStart !== -1 && prSectionStart !== -1 && permsStart !== -1);

  const pushSection = testsYml.slice(pushSectionStart, prSectionStart);
  const prSection = testsYml.slice(prSectionStart, permsStart);
  assert.ok(
    pushSection.includes("- 'scripts/inject-site-counter.cjs'"),
    'tests.yml の push.paths に scripts/inject-site-counter.cjs があること'
  );
  assert.ok(
    prSection.includes("- 'scripts/inject-site-counter.cjs'"),
    'tests.yml の pull_request.paths に scripts/inject-site-counter.cjs があること'
  );
});
