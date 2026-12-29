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

    // 6 フェーズのシナリオ + 7 番目の傾きテストフェーズ gyro_tilt
    for (const phase of ['idle_initial', 'zoom_in', 'typing', 'zoom_out', 'desk_tap', 'idle_recover', 'gyro_tilt']) {
      assert.ok(html.includes(`mon.beginPhase('${phase}')`), 'フェーズ定義: ' + phase);
    }
    // gyro_tilt は idle_recover の直後（既存 6 フェーズの順序は不変）
    assert.match(
      html,
      /mon\.beginPhase\('idle_recover'\);[\s\S]*?mon\.endPhase\(\);[\s\S]*?mon\.beginPhase\('gyro_tilt'\);[\s\S]*?app_set_gyro_tilt_xy\(appHandle, 0, 0\)[\s\S]*?await autotestWait\(400\);[\s\S]*?mon\.endPhase\(\);/
    );
    // 擬似傾きスイープ：縦 ±5° / 横 ±3° / 斜め → 0/0（24〜32 ステップ）
    assert.match(html, /const tiltSweepDeg = \[\];/);
    assert.match(html, /tiltSweepDeg\.push\(\[k \* GYRO_CLAMP_DEG, 0\]\)/);
    assert.match(html, /tiltSweepDeg\.push\(\[0, k \* GYRO_YAW_CLAMP_DEG\]\)/);
    assert.match(html, /tiltSweepDeg\.push\(\[GYRO_CLAMP_DEG, GYRO_YAW_CLAMP_DEG\]\)/);
    assert.match(html, /tiltSweepDeg\.push\(\[-GYRO_CLAMP_DEG, -GYRO_YAW_CLAMP_DEG\]\)/);
    assert.match(html, /for \(const step of tiltSweepDeg\) \{/);
    assert.match(html, /await autotestWait\(90\);/);
    // 送信ごとの集計
    assert.match(html, /wasmExports\.app_is_busy\(appHandle\) !== 0\) gs\.simBusyCount\+\+;/);
    assert.match(html, /gs\.simStepsSent\+\+;/);
    assert.match(html, /if \(pitchRad < gs\.simPitchMinRad\) gs\.simPitchMinRad = pitchRad;/);
    assert.match(html, /if \(yawRad > gs\.simYawMaxRad\) gs\.simYawMaxRad = yawRad;/);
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

    // report.gyro（傾き計測レポート）のスキーマトークン
    for (const token of [
      'gyro: gyroReport', 'report.gyro', 'gyroDrop=', 'gyroP95=',
      'supported', 'requiresPermission', 'permissionAttempted', 'listenerActive',
      'reducedMotion', 'screenAngle', 'realEventsReceived', 'realLastBeta', 'realLastGamma',
      'simStepsSent', 'simPitchMinRad', 'simPitchMaxRad', 'simYawMinRad', 'simYawMaxRad', 'simBusyCount',
      'phaseFrames', 'phaseDrewFrames', 'phaseFpsAvg', 'phaseElapsedP95', 'phaseDropCount',
    ]) {
      assert.ok(html.includes(token), 'report.gyro の項目が存在: ' + token);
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


test('レポート受信: gyro フィールド付きレポートを保存し printReportSummary が要約 1 行を出力（旧レポートもエラーなし）', async () => {
  const fx = makeTempFixture();
  const srv = await startServer(fx.siteDir, fx.outDir);
  const logged = [];
  const origLog = console.log;
  console.log = (...args) => { logged.push(args.join(' ')); };
  try {
    const report = {
      meta: { platform: 'iPad', innerWidth: 1180, innerHeight: 820, dpr: 2, ua: 'test-ua' },
      phases: [
        { name: 'idle_initial', durationMs: 2000, fpsAvg: 60, elapsedP95: 17.1, startScale: 1, endScale: 1, startTier: 2, endTier: 2 },
        { name: 'gyro_tilt', durationMs: 3200, frames: 190, drewFrames: 190, fpsAvg: 59.4, elapsedP95: 18.9, elapsedP50: 16.8, elapsedMax: 25.1, cpuAvg: 1.2, cpuMax: 3.0, startScale: 1, minScale: 1, endScale: 1, startTier: 2, minTier: 2, endTier: 2, endStep: 4, endSlowStreak: 0, endFastStreak: 3, endCooldown: 0, endBackoff: 0, endResting: false, endLoopSleeping: false },
      ],
      transitions: [
        { tMs: 900, phase: 'gyro_tilt', fromStep: 4, toStep: 3, reason: 'drop', scale: 0.88, tier: 2 },
        { tMs: 1900, phase: 'gyro_tilt', fromStep: 3, toStep: 4, reason: 'recover', scale: 1, tier: 2 },
      ],
      summary: { minScale: 1, endScale: 1, minTier: 2, endTier: 2, dropCount: 1, recoverCount: 1, idleStepUpCount: 0, verdict: 'OK_STAYED_100' },
      gyro: {
        supported: true,
        requiresPermission: false,
        permissionAttempted: false,
        listenerActive: true,
        reducedMotion: false,
        screenAngle: 90,
        realEventsReceived: 42,
        realLastBeta: 12.5,
        realLastGamma: -3.25,
        simStepsSent: 28,
        simPitchMinRad: -0.0872665,
        simPitchMaxRad: 0.0872665,
        simYawMinRad: -0.0523599,
        simYawMaxRad: 0.0523599,
        simBusyCount: 21,
        phaseFrames: 190,
        phaseDrewFrames: 190,
        phaseFpsAvg: 59.4,
        phaseElapsedP95: 18.9,
        phaseDropCount: 1,
      },
    };
    let res = await fetch(`${srv.base}/__autotest_report`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(report),
    });
    assert.equal(res.status, 200);
    const savedResp = await res.json();
    assert.equal(savedResp.ok, true);
    assert.equal(savedResp.mode, 'autotest');
    assert.match(path.basename(savedResp.saved), /^report-\d{8}-\d{6}\.json$/);
    const savedReport = JSON.parse(fs.readFileSync(savedResp.saved, 'utf8'));
    assert.deepEqual(savedReport.gyro, report.gyro);
    const latest = await (await fetch(`${srv.base}/__autotest_latest`)).json();
    assert.deepEqual(latest.gyro, report.gyro);

    // printReportSummary が gyro 要約 1 行を出力する
    const gyroLine = logged.filter((l) => l.includes('gyro: supported='));
    assert.equal(gyroLine.length, 1, 'gyro 要約行が 1 行出力される');
    assert.match(gyroLine[0], /supported=true listener=true realEvents=42 simSteps=28 busy=21/);
    assert.match(gyroLine[0], /pitch=\[-0\.0873,0\.0873\]/);
    assert.match(gyroLine[0], /yaw=\[-0\.0524,0\.0524\]/);
    assert.match(gyroLine[0], /p95=18\.9 drops=1/);

    // report.gyro が無い旧レポートでもエラーにならない（gyro 行は出ない）
    logged.length = 0;
    const legacy = { meta: { platform: 'iPad' }, phases: [], transitions: [], summary: { verdict: 'OK_STAYED_100' } };
    res = await fetch(`${srv.base}/__autotest_report`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(legacy),
    });
    assert.equal(res.status, 200);
    assert.equal(logged.filter((l) => l.includes('gyro: supported=')).length, 0, '旧レポートでは gyro 行を出さない');
    assert.ok(logged.some((l) => l.includes('レポート受信')), '旧レポートでも要約本体は出力される');
  } finally {
    console.log = origLog;
    await srv.close();
    fs.rmSync(fx.root, { recursive: true, force: true });
  }
});

test('?autotest=bench レポート受信: bench-<stamp>.json / latest-bench.json に保存し既存 report 系を汚さない', async () => {
  const fx = makeTempFixture();
  const srv = await startServer(fx.siteDir, fx.outDir);
  try {
    let res = await fetch(`${srv.base}/__autotest_latest_bench`);
    assert.equal(res.status, 404, '未保存時は 404');

    const bench = {
      mode: 'bench',
      meta: { platform: 'iPad', innerWidth: 1180, innerHeight: 820, dpr: 2, ua: 'bench-ua', activeHdrFmt: 'R11F_G11F_B10F', activeSamples: 2 },
      steps: [
        { name: 'full_t2_msaa2', durationMs: 1250, frames: 60, fpsAvg: 23.8, elapsedAvg: 42, elapsedP50: 42, elapsedP95: 55, elapsedMax: 70, cpuAvg: 3.1, cpuMax: 5, outW: 1180, outH: 820, renW: 1180, renH: 820, activeSamples: 2, activeHdrFmt: 'R11F_G11F_B10F', hist: { le18: 3, b19_24: 5, b25_30: 8, b31_36: 12, gt36: 32 } },
        { name: 'no_tw', durationMs: 1240, frames: 90, fpsAvg: 50, elapsedAvg: 20, elapsedP50: 20, elapsedP95: 24, elapsedMax: 30, cpuAvg: 2.6, cpuMax: 4, outW: 1180, outH: 820, renW: 1180, renH: 820, activeSamples: 2, activeHdrFmt: 'R11F_G11F_B10F', hist: { le18: 40, b19_24: 40, b25_30: 8, b31_36: 2, gt36: 0 } },
      ],
      baselineP50: 42,
      baselineCpuAvg: 3.1,
    };
    res = await fetch(`${srv.base}/__autotest_report`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(bench),
    });
    assert.equal(res.status, 200);
    const savedResp = await res.json();
    assert.equal(savedResp.ok, true);
    assert.equal(savedResp.mode, 'bench');
    assert.match(path.basename(savedResp.saved), /^bench-\d{8}-\d{6}\.json$/);
    assert.equal(savedResp.latest, path.join(fx.outDir, 'latest-bench.json'));
    assert.ok(fs.existsSync(path.join(fx.outDir, 'latest-bench.json')));
    assert.ok(fs.existsSync(savedResp.saved));
    assert.equal(fs.existsSync(path.join(fx.outDir, 'latest.json')), false, 'bench は既存 latest.json を作らない');
    const savedObj = JSON.parse(fs.readFileSync(savedResp.saved, 'utf8'));
    assert.deepEqual(savedObj, bench);

    res = await fetch(`${srv.base}/__autotest_latest_bench`);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('cache-control'), 'no-store, max-age=0');
    assert.deepEqual(await res.json(), bench);

    // 既存 ?autotest=1 レポートの受信は従来どおり report-* / latest.json
    const legacy = { meta: { platform: 'iPad' }, phases: [], transitions: [], summary: { verdict: 'OK_STAYED_100' } };
    res = await fetch(`${srv.base}/__autotest_report`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(legacy),
    });
    assert.equal(res.status, 200);
    const legacyResp = await res.json();
    assert.equal(legacyResp.mode, 'autotest');
    assert.match(path.basename(legacyResp.saved), /^report-\d{8}-\d{6}\.json$/);
    assert.ok(fs.existsSync(path.join(fx.outDir, 'latest.json')));
  } finally {
    await srv.close();
    fs.rmSync(fx.root, { recursive: true, force: true });
  }
});

test('?autotest=bench 静的契約（独立オプトイン・固定条件・12 ステップ・集計項目・復帰）', () => {
  const wasmEntry = fs.readFileSync(path.join(ROOT, 'site-src', 'app19', 'wasm', 'src', 'wasm_entry.blood'), 'utf8');
  const renderer = fs.readFileSync(path.join(ROOT, 'site-src', 'app19', 'core', 'src', 'renderer.blood'), 'utf8');
  const app = fs.readFileSync(path.join(ROOT, 'site-src', 'app19', 'core', 'src', 'app.blood'), 'utf8');

  // WASM エクスポート窓口
  assert.match(wasmEntry, /@export\("app_set_bench_mask"\)\s*\npub fn app_set_bench_mask\(handle: u32, mask: i32\)/);
  assert.match(wasmEntry, /@export\("app_set_bench_msaa"\)\s*\npub fn app_set_bench_msaa\(handle: u32, samples: i32\)/);
  assert.match(app, /pub fn app_set_bench_mask\(mut s: AppState, mask: i32\)/);
  assert.match(app, /pub fn app_set_bench_msaa\(mut s: AppState, samples: i32\)/);
  assert.match(renderer, /pub bench_mask: u32/);
  assert.match(renderer, /pub bench_msaa: i32/);
  assert.match(renderer, /bench_mask: 0,/);
  assert.match(renderer, /bench_msaa: -1,/);
  assert.match(renderer, /pub fn render_set_bench_mask\(mut r: RenderState, mask: i32\)/);
  assert.match(renderer, /pub fn render_set_bench_msaa\(mut r: RenderState, samples: i32\)/);
  // ビット定義（1=shadow / 2=bloom / 4=trans / 8=desk / 16=tw / 32=props / 64=clear only）
  assert.match(renderer, /if \(r\.bench_mask & 64\) != 0 \{\s*\n\s*app19\.host\.Gl\.into\(0, r\.out_w, r\.out_h, 1\)/);
  assert.match(renderer, /let do_shadow: bool = if \(r\.bench_mask & 1\) != 0 \{\s*\n\s*false/);
  assert.match(renderer, /let no_bloom: bool = \(r\.bench_mask & 2\) != 0/);
  assert.match(renderer, /if r\.quality_tier >= 2 && !no_bloom \{/);
  assert.match(renderer, /if \(r\.bench_mask & 4\) == 0 \{/);
  assert.match(renderer, /if !is_shadow && \(r\.bench_mask & 8\) == 0 \{/);
  assert.match(renderer, /if \(r\.bench_mask & 16\) == 0 \{/);
  assert.match(renderer, /if \(r\.bench_mask & 32\) == 0 \{/);
  // MSAA 強制オフ
  assert.match(renderer, /priv fn msaa_enabled\(r: RenderState\) -> bool \{\s*\n\s*r\.quality_tier >= 1 && r\.bench_msaa != 0\s*\n\}/);

  for (const html of [TEMPLATE_HTML, BUILT_HTML]) {
    // 既存 ?autotest=1 の独立オプトイン契約は不変
    assert.match(html, /const AUTOTEST_ENABLED = urlParamsInit\.get\('autotest'\) === '1';/);
    assert.match(html, /if \(AUTOTEST_ENABLED\) \{\s*runAutotestScenario\(\);\s*\}/);
    // bench は独立した判定・起動
    assert.match(html, /const AUTOTEST_BENCH_ENABLED = urlParamsInit\.get\('autotest'\) === 'bench';/);
    assert.match(html, /if \(AUTOTEST_BENCH_ENABLED\) \{\s*runAutotestBenchScenario\(\);\s*\}/);
    assert.match(html, /function runAutotestBenchScenario\(\) \{/);
    // 固定条件・デバウンス値
    assert.match(html, /const AUTOTEST_BENCH_WARMUP_FRAMES = 8;/);
    assert.match(html, /const AUTOTEST_BENCH_MIN_MS = 1200;/);
    assert.match(html, /const AUTOTEST_BENCH_MIN_FRAMES = 20;/);
    assert.match(html, /const AUTOTEST_BENCH_MAX_MS = 2500;/);
    assert.match(html, /let benchActive = false;/);
    // 12 ステップの順序と設定
    const names = ['full_t2_msaa2', 'no_shadow', 'no_bloom', 'no_trans', 'no_desk', 'no_tw', 'no_props', 'no_msaa', 'full_no_hud', 'direct_clear_only', 'clear_no_hud', 'full_scale_050'];
    let prev = -1;
    for (const nm of names) {
      const idx = html.indexOf(`name: '${nm}'`);
      assert.ok(idx > prev, 'ステップ順序: ' + nm);
      prev = idx;
    }
    assert.match(html, /const AUTOTEST_BENCH_STEPS = \[[\s\S]*\{ name: 'full_t2_msaa2', mask: 0, msaa: -1, scale: 1\.0, hide: false \}[\s\S]*\{ name: 'no_msaa', mask: 0, msaa: 0, scale: 1\.0, hide: false \}[\s\S]*\{ name: 'full_no_hud', mask: 0, msaa: -1, scale: 1\.0, hide: true \}[\s\S]*\{ name: 'direct_clear_only', mask: 64, msaa: -1, scale: 1\.0, hide: false \}[\s\S]*\{ name: 'clear_no_hud', mask: 64, msaa: -1, scale: 1\.0, hide: true \}[\s\S]*\{ name: 'full_scale_050', mask: 0, msaa: -1, scale: 0\.5, hide: false \},?\s*\n\s*\];/);
    // WASM 呼び出し
    assert.match(html, /wasmExports\.app_set_bench_mask\(appHandle, step\.mask \| 0\)/);
    assert.match(html, /wasmExports\.app_set_bench_msaa\(appHandle, \(step\.msaa === undefined \? -1 : step\.msaa\) \| 0\)/);
    // ベンチ中の動的スケール/Tier・静止スリープ停止
    assert.match(html, /if \(!benchActive\) \{\s*\n\s*const adv = evaluateAdaptiveFrame\(/);
    assert.match(html, /const want30 = !benchActive && /);
    assert.match(html, /if \(!benchActive\) \{\s*\n\s*if \(!diagOpen && \(drew === 0 \|\| \(anySheetOpen\(\) && resting\)\)\) \{/);
    assert.match(html, /if \(benchActive && wasmExports && appHandle\) \{/);
    // オーバーレイ全非表示（display:none）と復帰
    assert.match(html, /function benchSetOverlaysHidden\(hidden\) \{/);
    assert.match(html, /el\.style\.display = 'none';/);
    // 集計項目（必須フィールド）
    for (const field of ['durationMs', 'frames', 'fpsAvg', 'elapsedAvg', 'elapsedP50', 'elapsedP95', 'elapsedMax', 'cpuAvg', 'cpuMax', 'outW', 'outH', 'renW', 'renH', 'activeSamples', 'activeHdrFmt']) {
      assert.ok(html.includes(field), '集計項目: ' + field);
    }
    assert.match(html, /const hist = \{ le18: 0, b19_24: 0, b25_30: 0, b31_36: 0, gt36: 0 \};/);
    // 完了後の復帰（mask=0 / msaa=-1 / オーバーレイ表示）
    assert.match(html, /app_set_bench_mask\(appHandle, 0\)/);
    assert.match(html, /app_set_bench_msaa\(appHandle, -1\)/);
    assert.match(html, /benchSetOverlaysHidden\(false\)/);
    // 結果保存・送信・結果カード
    assert.match(html, /mode: 'bench',/);
    assert.match(html, /window\.__app19BenchResult = result;/);
    assert.match(html, /baselineP50,/);
    assert.match(html, /function showBenchResultCard\(result\) \{/);
    assert.match(html, /function createBenchMonitor\(\) \{/);
    assert.match(html, /function applyBenchStep\(step\) \{/);
  }
});
