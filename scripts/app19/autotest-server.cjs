#!/usr/bin/env node
'use strict';

// app19 実機自動計測（?autotest=1）用のローカル配信＆レポート受信サーバ。
// 依存ゼロ（Node.js 標準モジュールのみ）。CLI 直接起動と require の両方に対応。

const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const MAX_BODY_BYTES = 2 * 1024 * 1024;
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.wasm': 'application/wasm',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.map': 'application/json; charset=utf-8',
};

function mimeTypeFor(filePath) {
  return MIME_TYPES[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
}

function pad2(n) {
  return String(n).padStart(2, '0');
}

function timestampStamp(d) {
  const dt = d instanceof Date ? d : new Date();
  return `${dt.getFullYear()}${pad2(dt.getMonth() + 1)}${pad2(dt.getDate())}-${pad2(dt.getHours())}${pad2(dt.getMinutes())}${pad2(dt.getSeconds())}`;
}

function sendJson(res, status, obj) {
  const body = Buffer.from(JSON.stringify(obj), 'utf8');
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': body.length,
    'Cache-Control': 'no-store, max-age=0',
  });
  res.end(body);
}

function sendText(res, status, text) {
  const body = Buffer.from(String(text), 'utf8');
  res.writeHead(status, {
    'Content-Type': 'text/plain; charset=utf-8',
    'Content-Length': body.length,
    'Cache-Control': 'no-store, max-age=0',
  });
  res.end(body);
}

function formatNum(v, digits) {
  const n = Number(v);
  if (!Number.isFinite(n)) return '?';
  return digits === undefined ? String(n) : n.toFixed(digits);
}

function printBenchSummary(report, savedPaths) {
  const meta = report.meta || {};
  const steps = Array.isArray(report.steps) ? report.steps : [];
  const baseStep = steps.find((s) => s && s.name === 'full_t2_msaa2');
  const baseline = Number(report.baselineP50) || (baseStep ? Number(baseStep.elapsedP50) || 0 : 0);
  const line = '='.repeat(64);
  console.log(`\n${line}`);
  console.log('[autotest] BENCH レポート受信（?autotest=bench）');
  console.log(`  端末: ${meta.platform || '?'} / ${meta.innerWidth || '?'}x${meta.innerHeight || '?'} dpr=${meta.dpr || '?'} touch=${meta.maxTouchPoints || 0} mobile=${meta.isMobile} simple=${meta.simpleMode} standalone=${meta.standalone}`);
  console.log(`  UA: ${meta.ua || '?'}`);
  console.log(`  FBO: ${meta.activeHdrFmt || '?'} ${meta.activeSamples || '?'}x / Out ${meta.outW || '?'}x${meta.outH || '?'} / Res ${meta.renW || '?'}x${meta.renH || '?'} / display=${formatNum(meta.displayIntervalMs, 2)}ms expect=${formatNum(meta.expectedMs, 2)}ms`);
  console.log('  --- steps ---');
  console.log('  ' + 'name'.padEnd(18) + ' p50(ms)   Δ(ms)  p95(ms)  cpuAvg    fps  hist(<=18 / 19-24 / 25-30 / 31-36 / >36)');
  for (const s of steps) {
    const p50 = Number(s.elapsedP50) || 0;
    const delta = p50 - baseline;
    const h = s.hist || {};
    console.log(
      `  ${String(s.name || '?').padEnd(18)} ${formatNum(p50, 2).padStart(7)} ${((delta >= 0 ? '+' : '') + delta.toFixed(2)).padStart(8)} ${formatNum(s.elapsedP95, 2).padStart(8)} ` +
      `${formatNum(s.cpuAvg, 2).padStart(7)} ${formatNum(s.fpsAvg, 1).padStart(6)}  ` +
      `${h.le18 || 0}/${h.b19_24 || 0}/${h.b25_30 || 0}/${h.b31_36 || 0}/${h.gt36 || 0}`
    );
  }
  console.log(`  baseline p50=${formatNum(baseline, 2)}ms cpuAvg=${formatNum(report.baselineCpuAvg, 2)}ms steps=${steps.length}`);
  if (report.error) console.log(`  error: ${report.error}`);
  if (Array.isArray(savedPaths)) {
    console.log(`  保存: ${savedPaths.join(' / ')}`);
  }
  console.log(`${line}\n`);
}

function printReportSummary(report, savedPaths) {
  const meta = report.meta || {};
  const summary = report.summary || {};
  const phases = Array.isArray(report.phases) ? report.phases : [];
  const transitions = Array.isArray(report.transitions) ? report.transitions : [];
  const line = '='.repeat(64);
  console.log(`\n${line}`);
  console.log('[autotest] レポート受信');
  console.log(`  端末: ${meta.platform || '?'} / ${meta.innerWidth || '?'}x${meta.innerHeight || '?'} dpr=${meta.dpr || '?'} touch=${meta.maxTouchPoints || 0} mobile=${meta.isMobile} simple=${meta.simpleMode} standalone=${meta.standalone}`);
  console.log(`  UA: ${meta.ua || '?'}`);
  console.log(`  FBO: ${meta.activeHdrFmt || '?'} ${meta.activeSamples || '?'}x / Out ${meta.outW || '?'}x${meta.outH || '?'} / Res ${meta.renW || '?'}x${meta.renH || '?'} / display=${formatNum(meta.displayIntervalMs, 2)}ms expect=${formatNum(meta.expectedMs, 2)}ms`);
  console.log('  --- phases ---');
  for (const p of phases) {
    console.log(
      `  [${String(p.name || '?').padEnd(12)}] dur=${p.durationMs || 0}ms frames=${p.frames || 0}(draw=${p.drewFrames || 0},rest=${p.restFrames || 0}) ` +
      `fpsAvg=${formatNum(p.fpsAvg, 1)} fpsMin=${formatNum(p.fpsMin, 1)} p50=${formatNum(p.elapsedP50, 1)} p95=${formatNum(p.elapsedP95, 1)} max=${formatNum(p.elapsedMax, 1)} ` +
      `cpuAvg=${formatNum(p.cpuAvg, 2)} cpuMax=${formatNum(p.cpuMax, 2)} ` +
      `scale=${p.startScale}->${p.minScale}->${p.endScale} tier=${p.startTier}->${p.minTier}->${p.endTier} ` +
      `step=${p.endStep} slow=${p.endSlowStreak} fast=${p.endFastStreak} cd=${p.endCooldown} backoff=${p.endBackoff} ` +
      `resting=${p.endResting} sleep=${p.endLoopSleeping}`
    );
  }
  console.log(`  --- transitions (${transitions.length}) ---`);
  for (const t of transitions) {
    console.log(
      `  t=${t.tMs}ms phase=${t.phase || '?'} step ${t.fromStep}->${t.toStep} (${t.reason || '?'}) ` +
      `scale=${t.scale} tier=${t.tier} elapsed=${formatNum(t.elapsedMs, 2)}ms slow=${t.slowStreak} fast=${t.fastStreak} cd=${t.cooldown} backoff=${t.backoff}`
    );
  }
  console.log('  --- summary ---');
  console.log(
    `  verdict=${summary.verdict || '?'} minScale=${summary.minScale} endScale=${summary.endScale} ` +
    `minTier=${summary.minTier} endTier=${summary.endTier} drop=${summary.dropCount || 0} recover=${summary.recoverCount || 0} idleStepUp=${summary.idleStepUpCount || 0}`
  );
  if (report.gyro && typeof report.gyro === 'object') {
    const g = report.gyro;
    console.log(
      `  gyro: supported=${!!g.supported} listener=${!!g.listenerActive} realEvents=${Number(g.realEventsReceived) || 0} ` +
      `simSteps=${Number(g.simStepsSent) || 0} busy=${Number(g.simBusyCount) || 0} ` +
      `pitch=[${formatNum(g.simPitchMinRad, 4)},${formatNum(g.simPitchMaxRad, 4)}] ` +
      `yaw=[${formatNum(g.simYawMinRad, 4)},${formatNum(g.simYawMaxRad, 4)}] ` +
      `p95=${formatNum(g.phaseElapsedP95, 1)} drops=${Number(g.phaseDropCount) || 0}`
    );
  }
  if (Array.isArray(savedPaths)) {
    console.log(`  保存: ${savedPaths.join(' / ')}`);
  }
  console.log(`${line}\n`);
}

function resolveSafeSitePath(root, pathname) {
  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch (_) {
    return { error: 400 };
  }
  if (decoded.indexOf('\0') >= 0) return { error: 400 };
  const rel = decoded.replace(/^\/+/, '');
  const abs = path.resolve(root, rel);
  if (abs !== root && !abs.startsWith(root + path.sep)) return { error: 403 };
  return { abs };
}

function createAutotestServer(options) {
  const opts = options || {};
  const rootDir = path.resolve(opts.siteDir || path.join(__dirname, '..', '..', 'site'));
  const outDir = path.resolve(opts.outDir || path.join(os.tmpdir(), 'app19-autotest'));
  const host = opts.host || '0.0.0.0';
  const port = opts.port === undefined || opts.port === null ? 8790 : Number(opts.port);

  const latestPath = path.join(outDir, 'latest.json');
  const latestBenchPath = path.join(outDir, 'latest-bench.json');

  const server = http.createServer((req, res) => {
    const method = (req.method || 'GET').toUpperCase();
    const urlRaw = req.url || '/';
    const qIdx = urlRaw.indexOf('?');
    const pathname = qIdx >= 0 ? urlRaw.slice(0, qIdx) : urlRaw;

    if (pathname === '/__autotest_latest' || pathname === '/__autotest_latest_bench') {
      if (method !== 'GET') { sendJson(res, 405, { ok: false, error: 'method_not_allowed' }); return; }
      const latestTargetPath = pathname === '/__autotest_latest_bench' ? latestBenchPath : latestPath;
      fs.readFile(latestTargetPath, 'utf8', (err, text) => {
        if (err) {
          sendJson(res, 404, { ok: false, error: 'not_found' });
          return;
        }
        const body = Buffer.from(text, 'utf8');
        res.writeHead(200, {
          'Content-Type': 'application/json; charset=utf-8',
          'Content-Length': body.length,
          'Cache-Control': 'no-store, max-age=0',
        });
        res.end(body);
      });
      return;
    }

    if (pathname === '/__autotest_report') {
      if (method !== 'POST') { sendJson(res, 405, { ok: false, error: 'method_not_allowed' }); return; }
      const chunks = [];
      let total = 0;
      let tooLarge = false;
      req.on('data', (chunk) => {
        if (tooLarge) return;
        total += chunk.length;
        if (total > MAX_BODY_BYTES) {
          tooLarge = true;
          sendJson(res, 413, { ok: false, error: 'payload_too_large' });
          req.resume();
          return;
        }
        chunks.push(chunk);
      });
      req.on('end', () => {
        if (tooLarge) return;
        const raw = Buffer.concat(chunks).toString('utf8');
        let report;
        try {
          report = JSON.parse(raw);
        } catch (_) {
          sendJson(res, 400, { ok: false, error: 'invalid_json' });
          return;
        }
        if (!report || typeof report !== 'object' || Array.isArray(report)) {
          sendJson(res, 400, { ok: false, error: 'invalid_report' });
          return;
        }
        try {
          fs.mkdirSync(outDir, { recursive: true });
          const stamp = timestampStamp(new Date());
          const isBench = report.mode === 'bench';
          const reportPath = path.join(outDir, `${isBench ? 'bench' : 'report'}-${stamp}.json`);
          const latestOutPath = isBench ? latestBenchPath : latestPath;
          const pretty = JSON.stringify(report, null, 2);
          fs.writeFileSync(reportPath, pretty, 'utf8');
          fs.writeFileSync(latestOutPath, pretty, 'utf8');
          if (isBench) printBenchSummary(report, [latestOutPath, reportPath]);
          else printReportSummary(report, [latestOutPath, reportPath]);
          sendJson(res, 200, { ok: true, mode: isBench ? 'bench' : 'autotest', saved: reportPath, latest: latestOutPath });
        } catch (err) {
          console.error('[autotest] 保存に失敗:', err && err.message ? err.message : err);
          sendJson(res, 500, { ok: false, error: 'save_failed' });
        }
      });
      req.on('error', () => {
        try { sendJson(res, 400, { ok: false, error: 'request_error' }); } catch (_) {}
      });
      return;
    }

    if (method !== 'GET' && method !== 'HEAD') {
      sendJson(res, 405, { ok: false, error: 'method_not_allowed' });
      return;
    }

    const resolved = resolveSafeSitePath(rootDir, pathname);
    if (resolved.error) {
      sendText(res, resolved.error, resolved.error === 403 ? 'Forbidden' : 'Bad Request');
      return;
    }
    let filePath = resolved.abs;
    fs.stat(filePath, (statErr, stat) => {
      if (!statErr && stat.isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      }
      fs.readFile(filePath, (readErr, data) => {
        if (readErr) {
          sendText(res, 404, 'Not Found');
          return;
        }
        const headers = {
          'Content-Type': mimeTypeFor(filePath),
          'Content-Length': data.length,
          'Cache-Control': 'no-store, max-age=0',
        };
        res.writeHead(200, headers);
        if (method === 'HEAD') res.end();
        else res.end(data);
      });
    });
  });

  server.siteDir = rootDir;
  server.outDir = outDir;
  server.host = host;
  server.port = port;
  return server;
}

function networkLanIpv4Addrs() {
  const out = [];
  const ifaces = os.networkInterfaces();
  for (const name of Object.keys(ifaces || {})) {
    for (const info of ifaces[name] || []) {
      if (!info) continue;
      const family = typeof info.family === 'string' ? info.family : (info.family === 4 ? 'IPv4' : '');
      if (family !== 'IPv4' && info.family !== 4) continue;
      if (info.internal) continue;
      if (!info.address) continue;
      out.push({ name, address: info.address });
    }
  }
  return out;
}

function parseCliArgs(argv) {
  const args = { port: 8790, out: path.join(os.tmpdir(), 'app19-autotest'), host: '0.0.0.0', site: path.join(__dirname, '..', '..', 'site') };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--port' && argv[i + 1] !== undefined) { args.port = Number(argv[++i]); }
    else if (a === '--out' && argv[i + 1] !== undefined) { args.out = argv[++i]; }
    else if (a === '--host' && argv[i + 1] !== undefined) { args.host = argv[++i]; }
    else if (a === '--site' && argv[i + 1] !== undefined) { args.site = argv[++i]; }
    else if (a === '--help' || a === '-h') { args.help = true; }
  }
  return args;
}

if (require.main === module) {
  const args = parseCliArgs(process.argv.slice(2));
  if (args.help) {
    console.log('Usage: node scripts/app19/autotest-server.cjs [--port 8790] [--out <dir>] [--host 0.0.0.0] [--site <dir>]');
    process.exit(0);
  }
  if (!Number.isFinite(args.port) || args.port <= 0) {
    console.error('[autotest] invalid --port:', args.port);
    process.exit(1);
  }
  const server = createAutotestServer({ siteDir: args.site, outDir: args.out, host: args.host, port: args.port });
  server.listen(args.port, args.host, () => {
    const lan = networkLanIpv4Addrs();
    console.log('[autotest] ローカル自動計測サーバを起動しました');
    console.log(`  site: ${server.siteDir}`);
    console.log(`  out : ${server.outDir}`);
    console.log(`  local: http://localhost:${args.port}/app19/?autotest=1`);
    console.log(`  bench: http://localhost:${args.port}/app19/?autotest=bench`);
    if (lan.length) {
      console.log('  LAN (iPad / スマホから同じ URL を開いてください):');
      for (const item of lan) {
        console.log(`    http://${item.address}:${args.port}/app19/?autotest=1  (${item.name})`);
      }
      if (lan.length) {
        console.log(`    http://${lan[0].address}:${args.port}/app19/?autotest=bench  (${lan[0].name} bench)`);
      }
    } else {
      console.log('  LAN IPv4 アドレスが見つかりませんでした（同一端末の localhost のみ利用可能）');
    }
    console.log(`  保存先: ${server.outDir}`);
    console.log(`  最新結果: http://localhost:${args.port}/__autotest_latest`);
    console.log('  終了: Ctrl+C');
  });
  server.on('error', (err) => {
    console.error('[autotest] サーバエラー:', err && err.message ? err.message : err);
    process.exitCode = 1;
  });
}

module.exports = { createAutotestServer, networkLanIpv4Addrs, parseCliArgs, resolveSafeSitePath, MAX_BODY_BYTES };
