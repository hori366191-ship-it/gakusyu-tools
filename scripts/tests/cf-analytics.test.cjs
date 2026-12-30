/**
 * Cloudflare Web Analytics ビーコン自動挿入スクリプトのオフラインテスト
 *
 * 実行: node --test scripts/tests/cf-analytics.test.cjs
 *
 * 対象:
 *   - scripts/inject-cf-analytics.cjs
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

const ROOT = path.resolve(__dirname, '..', '..');
const SITE = path.join(ROOT, 'site');
const SCRIPT_PATH = path.join(ROOT, 'scripts', 'inject-cf-analytics.cjs');
const staging = require(path.join(ROOT, 'scripts', 'app11', 'build-pages-staging.cjs'));
const injector = require(SCRIPT_PATH);

const DUMMY_TOKEN = '0123456789abcdef0123456789abcdef';

// 計測対象とすべき公開 HTML 全 30 件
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
  'app19/index.html'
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
  delete env.CF_WEB_ANALYTICS_TOKEN;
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

test.after(() => {
  for (const dir of tempDirs) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('[staging] 実配信物へ全 30 件挿入され、除外 2 件とローカル site/ は無改変', () => {
  const base = makeTempDir('cf-analytics-staging-');
  const pagesDir = path.join(base, 'pages');
  staging.buildStaging(pagesDir);

  const result = injector.injectAnalytics({ dir: pagesDir, token: DUMMY_TOKEN });
  assert.equal(result.skippedAll, false);
  assert.equal(result.injected, EXPECTED_PUBLIC_HTML.length);
  assert.equal(result.skipped, 0);
  assert.equal(result.excluded, EXCLUDED_HTML.length);
  assert.equal(result.total, EXPECTED_PUBLIC_HTML.length + EXCLUDED_HTML.length);

  const expectedSnippet = injector.buildSnippet(DUMMY_TOKEN);

  for (const rel of EXPECTED_PUBLIC_HTML) {
    const abs = path.join(pagesDir, ...rel.split('/'));
    assert.ok(fs.existsSync(abs), '公開 HTML が存在しない: ' + rel);
    const html = fs.readFileSync(abs, 'utf8');
    assert.equal(
      countOccurrences(html, expectedSnippet),
      1,
      rel + ' にビーコンスニペットが 1 回だけ含まれること'
    );
    assert.equal(
      countOccurrences(html, injector.BEACON_MARKER),
      1,
      rel + ' にビーコン URL が 1 回だけ含まれること'
    );
    assert.ok(
      html.includes(expectedSnippet + '\n</head>'),
      rel + ' で </head> の直前にビーコンが配置されていること'
    );
  }

  for (const rel of EXCLUDED_HTML) {
    const abs = path.join(pagesDir, ...rel.split('/'));
    assert.ok(fs.existsSync(abs), '除外 HTML が存在しない: ' + rel);
    const html = fs.readFileSync(abs, 'utf8');
    assert.equal(html.includes(injector.BEACON_MARKER), false, rel + ' にはビーコンを入れない');
    assert.equal(html.includes('Cloudflare Web Analytics'), false, rel + ' にはコメントも入れない');
  }

  // ローカルの site/ 配下は変更されていないこと
  const siteIndex = fs.readFileSync(path.join(SITE, 'index.html'), 'utf8');
  assert.equal(siteIndex.includes(injector.BEACON_MARKER), false, 'site/index.html は無改変');
  for (const rel of EXPECTED_PUBLIC_HTML) {
    const siteHtml = fs.readFileSync(path.join(SITE, ...rel.split('/')), 'utf8');
    assert.equal(siteHtml.includes(injector.BEACON_MARKER), false, 'site/' + rel + ' は無改変');
  }

  // 冪等性: 同じディレクトリへ 2 回目を実行すると全件スキップされ重複しない
  const second = injector.injectAnalytics({ dir: pagesDir, token: DUMMY_TOKEN });
  assert.equal(second.skippedAll, false);
  assert.equal(second.injected, 0);
  assert.equal(second.skipped, EXPECTED_PUBLIC_HTML.length);
  assert.equal(second.excluded, EXCLUDED_HTML.length);

  for (const rel of EXPECTED_PUBLIC_HTML) {
    const html = fs.readFileSync(path.join(pagesDir, ...rel.split('/')), 'utf8');
    assert.equal(countOccurrences(html, injector.BEACON_MARKER), 1, rel + ' でタグが重複しない');
  }
});

test('[missing-token] トークン未設定時はスキップして HTML 無改変、strict 時はエラー', () => {
  const dir = makeTempDir('cf-analytics-notoken-');
  const htmlPath = path.join(dir, 'index.html');
  const original = '<!doctype html>\n<html><head><title>t</title></head><body>ok</body></html>\n';
  fs.writeFileSync(htmlPath, original, 'utf8');

  for (const opts of [
    { dir, token: '' },
    { dir, token: '   \t\n ' },
    { dir, env: {} }
  ]) {
    const res = injector.injectAnalytics(opts);
    assert.equal(res.skippedAll, true);
    assert.equal(res.injected, 0);
    assert.equal(fs.readFileSync(htmlPath, 'utf8'), original);
  }

  assert.throws(
    () => injector.injectAnalytics({ dir, token: '', strict: true }),
    /未設定/
  );
  assert.throws(
    () => injector.injectAnalytics({ dir, env: {}, strict: true }),
    /未設定/
  );

  // CLI: 未設定時は終了コード 0、--strict 指定時は終了コード 1
  const cliSkip = runCli(['--dir', dir]);
  assert.equal(cliSkip.status, 0, cliSkip.stderr);
  assert.ok(cliSkip.stdout.includes('スキップ'));
  assert.equal(fs.readFileSync(htmlPath, 'utf8'), original);

  const cliStrict = runCli(['--dir', dir, '--strict']);
  assert.equal(cliStrict.status, 1);
  assert.ok(cliStrict.stderr.includes('未設定'));
});

test('[validation] 不正トークンを拒否し、CLI 出力へトークン本体を漏洩させない', () => {
  const dir = makeTempDir('cf-analytics-invalid-');
  const htmlPath = path.join(dir, 'index.html');
  const original = '<!doctype html>\n<html><head></head><body>ok</body></html>\n';
  fs.writeFileSync(htmlPath, original, 'utf8');

  const invalidTokens = [
    'short123',
    'a'.repeat(129),
    '0123456789abcdef"injected',
    "0123456789abcdef'injected",
    '0123456789abcdef with space',
    '0123456789abcdef<script>',
    '0123456789abcdef;alert(1)'
  ];

  for (const bad of invalidTokens) {
    assert.throws(
      () => injector.injectAnalytics({ dir, token: bad }),
      /トークン形式が不正/
    );
    const cli = runCli(['--dir', dir, '--token', bad]);
    assert.equal(cli.status, 1);
    assert.equal(cli.stdout.includes(bad), false, 'stdout に不正トークン本体を出さない');
    assert.equal(cli.stderr.includes(bad), false, 'stderr に不正トークン本体を出さない');
  }

  assert.equal(fs.readFileSync(htmlPath, 'utf8'), original);

  // 正常時も CLI 出力へトークン本体を出さない（前後空白トリム＋環境変数フォールバック確認含む）
  const cliOk = runCli(['--dir', dir], { CF_WEB_ANALYTICS_TOKEN: '  ' + DUMMY_TOKEN + '  ' });
  assert.equal(cliOk.status, 0, cliOk.stderr);
  assert.equal(cliOk.stdout.includes(DUMMY_TOKEN), false, 'stdout にトークン本体を出さない');
  assert.equal(cliOk.stderr.includes(DUMMY_TOKEN), false, 'stderr にトークン本体を出さない');
  assert.ok(cliOk.stdout.includes('injected=1'));
  assert.ok(fs.readFileSync(htmlPath, 'utf8').includes(DUMMY_TOKEN));
});

test('[head-guard] </head> が 0 回または 2 回の HTML はエラー終了する', () => {
  const dirZero = makeTempDir('cf-analytics-nohead-');
  fs.writeFileSync(path.join(dirZero, 'bad.html'), '<html><body>no head</body></html>', 'utf8');
  assert.throws(
    () => injector.injectAnalytics({ dir: dirZero, token: DUMMY_TOKEN }),
    /<\/head>/
  );

  const dirTwo = makeTempDir('cf-analytics-twohead-');
  fs.writeFileSync(
    path.join(dirTwo, 'dup.html'),
    '<html><head></head><head></head><body>dup</body></html>',
    'utf8'
  );
  assert.throws(
    () => injector.injectAnalytics({ dir: dirTwo, token: DUMMY_TOKEN }),
    /<\/head>/
  );
});

test('[safety] リポジトリ直下・祖先・site/・その中・.git・シンボリックリンクを拒否する', (t) => {
  assert.throws(() => injector.injectAnalytics({ dir: ROOT, token: DUMMY_TOKEN }), /リポジトリ直下/);
  assert.throws(
    () => injector.injectAnalytics({ dir: path.dirname(ROOT), token: DUMMY_TOKEN }),
    /祖先/
  );
  assert.throws(() => injector.injectAnalytics({ dir: SITE, token: DUMMY_TOKEN }), /site\//);
  assert.throws(
    () => injector.injectAnalytics({ dir: path.join(SITE, 'app1'), token: DUMMY_TOKEN }),
    /site\//
  );
  assert.throws(
    () => injector.injectAnalytics({ dir: path.join(ROOT, '.git'), token: DUMMY_TOKEN }),
    /\.git/
  );
  assert.throws(
    () => injector.injectAnalytics({ dir: path.join(ROOT, '.git', 'hooks'), token: DUMMY_TOKEN }),
    /\.git/
  );

  // 存在しないディレクトリ・ファイルも拒否
  const missing = path.join(makeTempDir('cf-analytics-missing-'), 'does-not-exist');
  assert.throws(() => injector.injectAnalytics({ dir: missing, token: DUMMY_TOKEN }), /存在しない/);

  const fileDir = makeTempDir('cf-analytics-file-');
  const filePath = path.join(fileDir, 'plain.txt');
  fs.writeFileSync(filePath, 'x', 'utf8');
  assert.throws(
    () => injector.injectAnalytics({ dir: filePath, token: DUMMY_TOKEN }),
    /ディレクトリではない/
  );

  // シンボリックリンク（作成できる環境のみ）
  const linkBase = makeTempDir('cf-analytics-symlink-');
  const realDir = path.join(linkBase, 'real');
  const linkDir = path.join(linkBase, 'link');
  fs.mkdirSync(realDir);
  try {
    fs.symlinkSync(realDir, linkDir, 'junction');
  } catch (error) {
    t.skip('シンボリックリンクを作成できない環境');
    return;
  }
  assert.throws(
    () => injector.injectAnalytics({ dir: linkDir, token: DUMMY_TOKEN }),
    /シンボリックリンク/
  );
});

test('[workflow] pages.yml と tests.yml のステップ順・paths 整合性', () => {
  const pagesYml = fs.readFileSync(path.join(ROOT, '.github', 'workflows', 'pages.yml'), 'utf8');
  assert.ok(pagesYml.includes("- 'scripts/inject-cf-analytics.cjs'"));
  assert.ok(pagesYml.includes('name: Inject Cloudflare Web Analytics beacon'));
  assert.ok(
    pagesYml.includes('CF_WEB_ANALYTICS_TOKEN: ${{ vars.CF_WEB_ANALYTICS_TOKEN || secrets.CF_WEB_ANALYTICS_TOKEN }}')
  );
  assert.ok(pagesYml.includes('node scripts/inject-cf-analytics.cjs --dir _pages'));

  const idxBuild = pagesYml.indexOf('node scripts/app11/build-pages-staging.cjs --out _pages');
  const idxInject = pagesYml.indexOf('node scripts/inject-cf-analytics.cjs --dir _pages');
  const idxSetupPages = pagesYml.indexOf('uses: actions/configure-pages@v5');
  const idxUpload = pagesYml.indexOf('uses: actions/upload-pages-artifact@v3');
  assert.ok(idxBuild !== -1 && idxInject !== -1 && idxSetupPages !== -1 && idxUpload !== -1);
  assert.ok(idxBuild < idxInject, 'ビルドステージングの後にビーコン挿入が来ること');
  assert.ok(idxInject < idxSetupPages, 'Setup Pages の前にビーコン挿入が来ること');
  assert.ok(idxInject < idxUpload, 'Upload artifact の前にビーコン挿入が来ること');

  const testsYml = fs.readFileSync(path.join(ROOT, '.github', 'workflows', 'tests.yml'), 'utf8');
  const pushSectionStart = testsYml.indexOf('push:');
  const prSectionStart = testsYml.indexOf('pull_request:');
  const permsStart = testsYml.indexOf('permissions:');
  assert.ok(pushSectionStart !== -1 && prSectionStart !== -1 && permsStart !== -1);

  const pushSection = testsYml.slice(pushSectionStart, prSectionStart);
  const prSection = testsYml.slice(prSectionStart, permsStart);
  assert.ok(
    pushSection.includes("- 'scripts/inject-cf-analytics.cjs'"),
    'tests.yml の push.paths に scripts/inject-cf-analytics.cjs があること'
  );
  assert.ok(
    prSection.includes("- 'scripts/inject-cf-analytics.cjs'"),
    'tests.yml の pull_request.paths に scripts/inject-cf-analytics.cjs があること'
  );
});
