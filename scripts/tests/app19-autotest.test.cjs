'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..', '..');
const TEMPLATE_HTML = fs.readFileSync(path.join(ROOT, 'site-src', 'app19', 'web', 'template.html'), 'utf8');
const BUILT_HTML = fs.readFileSync(path.join(ROOT, 'site', 'app19', 'index.html'), 'utf8');
const { createAutotestServer, parseCliArgs, resolveSafeSitePath, MAX_BODY_BYTES } = require(path.join(ROOT, 'scripts', 'app19', 'autotest-server.cjs'));

function extractFunctionSource(html, signature) {
  const idx = html.indexOf(signature);
  assert.ok(idx >= 0, '関数が見つかる: ' + signature);
  const endMarker = '\n  }';
  const end = html.indexOf(endMarker, idx);
  assert.ok(end > idx, '関数終端が見つかる: ' + signature);
  return html.slice(idx, end + endMarker.length);
}

function loadCanPostAutotestReport(html) {
  const src = extractFunctionSource(html, 'function canPostAutotestReport(origin) {');
  const ctx = vm.createContext({ URL });
  vm.runInContext(src + '\n;globalThis.__canPost = canPostAutotestReport;', ctx);
  return ctx.__canPost;
}

async function startServer(siteDir, outDir) {
  const server = createAutotestServer({ siteDir, outDir, host: '127.0.0.1', port: 0 });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const port = server.address().port;
  return {
    server,
    base: `http://127.0.0.1:${port}`,
    close: () => new Promise((resolve) => server.close(() => resolve())),
  };
}

function makeTempFixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'app19-autotest-'));
  const siteDir = path.join(root, 'site');
  const outDir = path.join(root, 'out');
  fs.mkdirSync(path.join(siteDir, 'app19'), { recursive: true });
  fs.mkdirSync(path.join(siteDir, 'shared'), { recursive: true });
  fs.writeFileSync(path.join(siteDir, 'app19', 'index.html'), '<!doctype html><html><body>app19-marker</body></html>', 'utf8');
  fs.writeFileSync(path.join(siteDir, 'app19', 'data.json'), '{"ok":true}', 'utf8');
  fs.writeFileSync(path.join(siteDir, 'shared', 'x.js'), 'console.log(1);', 'utf8');
  fs.writeFileSync(path.join(root, 'secret.txt'), 'TOP_SECRET_OUTSIDE', 'utf8');
  return { root, siteDir, outDir };
}

test('canPostAutotestReport: ローカル/LAN のみ true、公開オリジン・不正 URL は false', () => {
  for (const html of [TEMPLATE_HTML, BUILT_HTML]) {
    const can = loadCanPostAutotestReport(html);
    // 許可されるローカル / LAN
    assert.equal(can('http://localhost:8790'), true);
    assert.equal(can('https://localhost'), true);
    assert.equal(can('http://127.0.0.1:8790'), true);
    assert.equal(can('http://192.168.1.23:8790'), true);
    assert.equal(can('http://192.168.0.1'), true);
    assert.equal(can('http://10.0.0.5:8790'), true);
    assert.equal(can('http://10.255.255.255'), true);
    assert.equal(can('http://172.16.0.1'), true);
    assert.equal(can('http://172.31.255.254:8790'), true);
    assert.equal(can('http://LOCALHOST:8790'), true);
    // 公開オリジン / 非対象
    assert.equal(can('https://hori366191-ship-it.github.io'), false);
    assert.equal(can('https://hori366191-ship-it.github.io/gakusyu-tools'), false);
    assert.equal(can('https://example.com'), false);
    assert.equal(can('http://localhost.evil.example'), false);
    assert.equal(can('http://192.168.1.1.example.com'), false);
    assert.equal(can('http://127.0.0.2'), false);
    assert.equal(can('http://172.15.255.255'), false);
    assert.equal(can('http://172.32.0.1'), false);
    assert.equal(can('http://192.169.0.1'), false);
    assert.equal(can('http://192.168.1.300'), false);
    assert.equal(can('http://10.0.0.256'), false);
    assert.equal(can('ftp://localhost'), false);
    assert.equal(can('http://localhost:8790/path'), false);
    assert.equal(can('http://localhost:8790/?x=1'), false);
    assert.equal(can('not a url'), false);
    assert.equal(can(''), false);
    assert.equal(can(null), false);
    assert.equal(can(undefined), false);
  }
});

test('静的配信: /app19/ は index.html 解決・no-store・MIME・404', async () => {
  const fx = makeTempFixture();
  const srv = await startServer(fx.siteDir, fx.outDir);
  try {
    let res = await fetch(`${srv.base}/app19/`);
    assert.equal(res.status, 200);
    assert.match(res.headers.get('content-type') || '', /^text\/html/);
    assert.equal(res.headers.get('cache-control'), 'no-store, max-age=0');
    assert.match(await res.text(), /app19-marker/);

    res = await fetch(`${srv.base}/app19/data.json`);
    assert.equal(res.status, 200);
    assert.match(res.headers.get('content-type') || '', /^application\/json/);
    assert.equal(await res.text(), '{"ok":true}');

    res = await fetch(`${srv.base}/shared/x.js`);
    assert.equal(res.status, 200);
    assert.match(res.headers.get('content-type') || '', /^text\/javascript/);

    res = await fetch(`${srv.base}/app19/missing.html`);
    assert.equal(res.status, 404);
  } finally {
    await srv.close();
    fs.rmSync(fx.root, { recursive: true, force: true });
  }
});

test('パストラバーサル防止: サイト外ファイルを配信しない', async () => {
  const fx = makeTempFixture();
  const srv = await startServer(fx.siteDir, fx.outDir);
  try {
    for (const p of [
      '/..%2fsecret.txt',
      '/..%5csecret.txt',
      '/app19/%2e%2e/%2e%2e/secret.txt',
      '/app19/../../secret.txt',
      '/%2e%2e/%2e%2e/secret.txt',
    ]) {
      const res = await fetch(`${srv.base}${p}`);
      assert.notEqual(res.status, 200, 'サイト外ファイルが 200 で返らない: ' + p);
      const body = await res.text();
      assert.equal(body.includes('TOP_SECRET_OUTSIDE'), false, 'サイト外ファイル内容が漏れない: ' + p);
    }
    // 直接関数でもルート外解決を拒否する
    assert.equal(resolveSafeSitePath(fx.siteDir, '/../secret.txt').error, 403);
    assert.equal(resolveSafeSitePath(fx.siteDir, '/%00secret').error, 400);
  } finally {
    await srv.close();
    fs.rmSync(fx.root, { recursive: true, force: true });
  }
});

test('レポート受信: latest.json と report-YYYYMMDD-HHmmss.json を保存し /__autotest_latest で返す', async () => {
  const fx = makeTempFixture();
  const srv = await startServer(fx.siteDir, fx.outDir);
  try {
    // 未保存時は 404
    let res = await fetch(`${srv.base}/__autotest_latest`);
    assert.equal(res.status, 404);

    const report = {
      meta: { platform: 'iPad', innerWidth: 1180, innerHeight: 820, dpr: 2, ua: 'test-ua' },
      phases: [
        { name: 'idle_initial', durationMs: 2000, fpsAvg: 60, elapsedP95: 17.1, startScale: 1, endScale: 1, startTier: 2, endTier: 2 },
        { name: 'zoom_in', durationMs: 3000, fpsAvg: 59.2, elapsedP95: 18.4, startScale: 1, minScale: 0.88, endScale: 0.88, startTier: 2, endTier: 2 },
      ],
      transitions: [
        { tMs: 2400, phase: 'zoom_in', fromStep: 4, toStep: 3, reason: 'drop', scale: 0.88, tier: 2 },
        { tMs: 5200, phase: 'zoom_out', fromStep: 3, toStep: 4, reason: 'recover', scale: 1, tier: 2 },
      ],
      summary: { minScale: 0.88, endScale: 1, minTier: 2, endTier: 2, dropCount: 1, recoverCount: 1, idleStepUpCount: 0, verdict: 'RECOVERED_TO_100' },
    };
    res = await fetch(`${srv.base}/__autotest_report`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(report),
    });
    assert.equal(res.status, 200);
    const savedResp = await res.json();
    assert.equal(savedResp.ok, true);
    assert.equal(typeof savedResp.saved, 'string');
    assert.match(path.basename(savedResp.saved), /^report-\d{8}-\d{6}\.json$/);
    assert.ok(fs.existsSync(path.join(fx.outDir, 'latest.json')));
    assert.ok(fs.existsSync(savedResp.saved));
    const savedReport = JSON.parse(fs.readFileSync(savedResp.saved, 'utf8'));
    assert.deepEqual(savedReport, report);

    res = await fetch(`${srv.base}/__autotest_latest`);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('cache-control'), 'no-store, max-age=0');
    const latest = await res.json();
    assert.deepEqual(latest, report);

    // 不正 JSON は 400
    res = await fetch(`${srv.base}/__autotest_report`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{broken',
    });
    assert.equal(res.status, 400);

    // 2MB 超過は 413
    res = await fetch(`${srv.base}/__autotest_report`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: 'x'.repeat(MAX_BODY_BYTES + 128),
    });
    assert.equal(res.status, 413);

    // GET は 405
    res = await fetch(`${srv.base}/__autotest_report`);
    assert.equal(res.status, 405);
  } finally {
    await srv.close();
    fs.rmSync(fx.root, { recursive: true, force: true });
  }
});

test('CLI 引数パーサーの既定値', () => {
  const args = parseCliArgs([]);
  assert.equal(args.port, 8790);
  assert.equal(args.host, '0.0.0.0');
  assert.match(args.out, /app19-autotest/);
  const parsed = parseCliArgs(['--port', '8899', '--host', '127.0.0.1', '--out', 'C:\\tmp\\out']);
  assert.equal(parsed.port, 8899);
  assert.equal(parsed.host, '127.0.0.1');
  assert.equal(parsed.out, 'C:\\tmp\\out');
});

test('?autotest=1 ランナーの静的契約（完全オプトイン・6フェーズ・レポート項目・安全送信・バナー）', () => {
  for (const html of [TEMPLATE_HTML, BUILT_HTML]) {
    // 完全オプトイン：autotest=1 のときだけ起動・バナー生成
    assert.match(html, /const AUTOTEST_ENABLED = urlParamsInit\.get\('autotest'\) === '1';/);
    assert.match(html, /if \(AUTOTEST_ENABLED\) \{\s*runAutotestScenario\(\);\s*\}/);
    assert.match(html, /function ensureAutotestBanner\(\) \{\s*if \(autotestBanner \|\| !AUTOTEST_ENABLED\) return autotestBanner;/);

    // 6 フェーズのシナリオ
    for (const phase of ['idle_initial', 'zoom_in', 'typing', 'zoom_out', 'desk_tap', 'idle_recover']) {
      assert.ok(html.includes(`mon.beginPhase('${phase}')`), 'フェーズ定義: ' + phase);
    }
    assert.match(html, /mon\.beginPhase\('zoom_in'\);[\s\S]*?markUserInput\(\);[\s\S]*?startPractice\(null, true/);
    assert.match(html, /mon\.beginPhase\('zoom_out'\);[\s\S]*?markUserInput\(\);[\s\S]*?stopPractice\(\);[\s\S]*?autotestWait\(3500\);/);
    assert.match(html, /mon\.beginPhase\('idle_recover'\);[\s\S]*?await autotestWait\(3600\);[\s\S]*?markUserInput\(\);[\s\S]*?startPractice\(null, true/);
    assert.match(html, /window\.innerWidth \* 0\.92/);
    assert.match(html, /window\.innerHeight \* 0\.50/);
    assert.match(html, /for \(let i = 0; i < 10; i\+\+\) \{\s*const ch = word\[i % word\.length\];/);

    // レポート項目
    for (const token of [
      'idle_initial', 'zoom_in', 'typing', 'zoom_out', 'desk_tap', 'idle_recover',
      'elapsedP50', 'elapsedP95', 'elapsedMax', 'cpuAvg', 'cpuMax',
      'startScale', 'minScale', 'endScale', 'startTier', 'minTier', 'endTier',
      'endStep', 'endSlowStreak', 'endFastStreak', 'endCooldown', 'endBackoff',
      'endResting', 'endLoopSleeping',
      'timestamp', 'maxTouchPoints', 'activeHdrFmt', 'activeSamples', 'displayIntervalMs', 'expectedMs', 'diagOpen',
      'window.__app19AutotestResult', 'OK_STAYED_100', 'RECOVERED_TO_100', 'STUCK_BELOW_100',
      'idle_step_up', 'dropCount', 'recoverCount', 'idleStepUpCount',
    ]) {
      assert.ok(html.includes(token), 'レポート/フックの項目が存在: ' + token);
    }

    // 送信は canPostAutotestReport が true のときだけ
    assert.match(html, /function canPostAutotestReport\(origin\) \{/);
    assert.match(html, /const allowed = canPostAutotestReport\(origin\);/);
    assert.match(html, /if \(allowed\) \{[\s\S]*?fetch\(origin \+ '\/__autotest_report', \{[\s\S]*?method: 'POST'/);

    // 完了 UI（実行中/完了・コピー・再実行）
    assert.match(html, /自動計測中/);
    assert.match(html, /結果をコピー/);
    assert.match(html, /再実行/);
    assert.match(html, /function copyAutotestReport\(\)/);
    assert.match(html, /navigator\.clipboard/);
    assert.match(html, /document\.execCommand\('copy'\)/);

    // transition に reason 判定が渡される
    assert.match(html, /applyAdaptiveStep\(adv\.step, adv\.dropped \? 'drop' : \(adv\.recovered \? 'recover' : 'unknown'\), measuredMs\)/);
    assert.match(html, /applyAdaptiveStep\(Math\.min\(4, adaptiveStep \+ 1\), 'idle_step_up'\)/);
    assert.match(html, /if \(autotestMonitor && adaptiveStep !== prevStep\) \{\s*autotestMonitor\.onTransition\(/);
  }
});
