#!/usr/bin/env node
/*
 * app16「学問小話」ヘッドレス Chrome 多時点自動検証（ガイドライン ゲート4 相当）
 *
 *   node scripts/app16/verify-frames.cjs
 *
 * - ローカル簡易 HTTP サーバーで site/ を配信し、http://127.0.0.1:<port>/app16/index.html を開く
 * - 起動画面のカード見出し切れ・モバイル縦 390x844 のレイアウト崩れを検査
 * - 全 30 ステップを p=0.06 / 0.50 / 0.90 へシークし、JS/コンソールエラー 0 件、
 *   各ステップ p=0.90 で fillText 描画 > 0 を確認
 * - 重要同期ポイントの fillText 自動アサート（発話前 p=0.04 非表示 → 発話後 p=0.88 表示）
 * - 代表 10 フレームの Canvas PNG（1280x720）を
 *   C:/Users/hori3/AppData/Local/Temp/opencode/app16-frames/ へ保存
 */
'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

let puppeteer;
try {
  puppeteer = require('puppeteer-core');
} catch (e) {
  puppeteer = require('C:/Users/hori3/AppData/Local/Temp/opencode/shot/node_modules/puppeteer-core');
}

const ROOT = path.resolve(__dirname, '..', '..');
const SITE_DIR = path.join(ROOT, 'site');
const PAUSES_JSON = path.join(ROOT, 'docs', 'app16-scripts', '02-kierkegaard-pauses.json');
const FRAME_DIR = 'C:/Users/hori3/AppData/Local/Temp/opencode/app16-frames';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8',
  '.mp3': 'audio/mpeg',
  '.png': 'image/png'
};

const failures = [];
function fail(msg) { failures.push(msg); console.error('  NG  ' + msg); }
function ok(msg) { console.log('  OK  ' + msg); }

function startServer() {
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent((req.url || '/').split('?')[0]);
    if (p.endsWith('/')) p += 'index.html';
    const f = path.normalize(path.join(SITE_DIR, p));
    if (!f.startsWith(SITE_DIR)) { res.writeHead(403); res.end('forbidden'); return; }
    fs.readFile(f, (err, data) => {
      if (err) { res.writeHead(404); res.end('not found'); return; }
      res.writeHead(200, {
        'Content-Type': MIME[path.extname(f).toLowerCase()] || 'application/octet-stream',
        'Accept-Ranges': 'bytes',
        'Cache-Control': 'no-store'
      });
      res.end(data);
    });
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

function buildTimeline(pz) {
  const steps = pz.steps.map((s) => {
    const pad = s.is_scene_end ? 1750 : 1050;
    return { id: s.id, scene: s.scene, audioMs: s.audio_ms, slotMs: s.slot_ms || (s.audio_ms + pad) };
  });
  let t = 0;
  for (const s of steps) { s.startMs = t; t += s.slotMs; }
  return { steps, totalMs: t, byId: Object.fromEntries(steps.map((s) => [s.id, s])) };
}

async function settle(page, frames = 2) {
  await page.evaluate((n) => new Promise((resolve) => {
    let k = 0;
    function tick() { k++; if (k >= n) resolve(); else requestAnimationFrame(tick); }
    requestAnimationFrame(tick);
  }), frames);
}

async function seekStep(page, tl, id, p) {
  const st = tl.byId[id];
  if (!st) throw new Error('unknown step ' + id);
  const ms = st.startMs + p * st.slotMs;
  await page.evaluate((sec) => {
    window.__kgFill = [];
    const sl = document.getElementById('seekRange');
    sl.value = String(sec);
    sl.dispatchEvent(new Event('input', { bubbles: true }));
    sl.dispatchEvent(new Event('change', { bubbles: true }));
  }, ms / 1000);
  await settle(page, 3);
  return page.evaluate(() => {
    const arr = window.__kgFill || [];
    return Array.from(new Set(arr));
  });
}

async function checkStartScreen(browser, baseUrl) {
  console.log('[verify] 起動画面（PC 1280x800 / モバイル 390x844）');

  /* PC */
  const pc = await browser.newPage();
  await pc.setViewport({ width: 1280, height: 800 });
  await pc.goto(baseUrl, { waitUntil: 'networkidle2' });
  await settle(pc, 3);
  const pcInfo = await pc.evaluate(() => {
    const card = document.querySelector('.unit-card[data-unit="kierkegaard"]');
    const name = card && card.querySelector('.unit-card__name');
    const sub = card && card.querySelector('.unit-card__sub');
    const cardR = card ? card.getBoundingClientRect() : null;
    const nameR = name ? name.getBoundingClientRect() : null;
    return {
      hasCard: !!card,
      nameText: name ? name.textContent : '',
      nameScrollW: name ? name.scrollWidth : 0,
      nameClientW: name ? name.clientWidth : 0,
      nameH: nameR ? nameR.height : 0,
      nameCS: name ? getComputedStyle(name).textOverflow : '',
      subText: sub ? sub.textContent : '',
      cardRect: cardR ? { top: cardR.top, bottom: cardR.bottom, left: cardR.left, right: cardR.right } : null,
      innerW: window.innerWidth, innerH: window.innerHeight,
      scrollW: document.documentElement.scrollWidth,
      overlayVisible: (() => { const s = document.getElementById('start'); return s && !s.hidden; })()
    };
  });
  if (!pcInfo.hasCard) fail('PC: unit card for kierkegaard not found');
  else {
    if (pcInfo.nameText.indexOf('キルケゴール『死に至る病』') < 0) {
      fail('PC: card title text is not キルケゴール『死に至る病』 (got: ' + pcInfo.nameText + ')');
    }
    if (pcInfo.nameScrollW > pcInfo.nameClientW + 1) {
      fail('PC: card title overflows (' + pcInfo.nameScrollW + ' > ' + pcInfo.nameClientW + ')');
    }
    if (pcInfo.nameCS === 'ellipsis') fail('PC: card title still uses ellipsis');
    if (pcInfo.scrollW > pcInfo.innerW + 1) fail('PC: horizontal overflow (' + pcInfo.scrollW + ' > ' + pcInfo.innerW + ')');
    if (pcInfo.cardRect && (pcInfo.cardRect.top < 0 || pcInfo.cardRect.bottom > pcInfo.innerH + 1)) {
      fail('PC: card clipped vertically');
    }
    ok('PC start screen: title fits (' + pcInfo.nameText + ' / ' + pcInfo.nameScrollW + '<= ' + pcInfo.nameClientW + ')');
  }
  await pc.close();

  /* Mobile 390x844 */
  const mob = await browser.newPage();
  await mob.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  await mob.goto(baseUrl, { waitUntil: 'networkidle2' });
  await settle(mob, 3);
  const mInfo = await mob.evaluate(() => {
    const card = document.querySelector('.unit-card[data-unit="kierkegaard"]');
    const name = card && card.querySelector('.unit-card__name');
    const start = document.getElementById('start');
    const cardBox = start ? start.querySelector('.overlay__card') : null;
    const stage = document.getElementById('stageBox');
    const cr = card ? card.getBoundingClientRect() : null;
    const sr = start ? start.getBoundingClientRect() : null;
    const br = cardBox ? cardBox.getBoundingClientRect() : null;
    const str = stage ? stage.getBoundingClientRect() : null;
    const h2 = start ? start.querySelector('h2') : null;
    const h2r = h2 ? h2.getBoundingClientRect() : null;
    return {
      nameText: name ? name.textContent : '',
      nameScrollW: name ? name.scrollWidth : 0,
      nameClientW: name ? name.clientWidth : 0,
      nameCS: name ? getComputedStyle(name).textOverflow : '',
      innerW: window.innerWidth, innerH: window.innerHeight,
      scrollW: document.documentElement.scrollWidth,
      scrollH: document.documentElement.scrollHeight,
      cardRect: cr ? { top: cr.top, bottom: cr.bottom, left: cr.left, right: cr.right } : null,
      startRect: sr ? { top: sr.top, bottom: sr.bottom, left: sr.left, right: sr.right } : null,
      boxRect: br ? { top: br.top, bottom: br.bottom, left: br.left, right: br.right } : null,
      stageRect: str ? { top: str.top, bottom: str.bottom, left: str.left, right: str.right } : null,
      h2Rect: h2r ? { top: h2r.top, bottom: h2r.bottom, left: h2r.left, right: h2r.right } : null,
      stageRadius: stage ? getComputedStyle(stage).borderRadius : '',
      overlayOpen: (() => { const s = document.getElementById('start'); return s && !s.hidden; })()
    };
  });
  if (mInfo.scrollW > mInfo.innerW + 1) fail('Mobile: horizontal overflow (' + mInfo.scrollW + ' > ' + mInfo.innerW + ')');
  if (mInfo.nameScrollW > mInfo.nameClientW + 1) fail('Mobile: card title overflows (' + mInfo.nameScrollW + ' > ' + mInfo.nameClientW + ')');
  if (mInfo.nameText.indexOf('キルケゴール『死に至る病』') < 0) fail('Mobile: card title text mismatch (' + mInfo.nameText + ')');
  if (mInfo.nameCS === 'ellipsis') fail('Mobile: card title still uses ellipsis');
  if (mInfo.h2Rect && mInfo.h2Rect.top < 8) fail('Mobile: heading touches top edge (top=' + mInfo.h2Rect.top.toFixed(1) + ')');
  if (mInfo.cardRect) {
    if (mInfo.cardRect.top < 12) fail('Mobile: card top margin too small (' + mInfo.cardRect.top.toFixed(1) + ')');
    if (mInfo.cardRect.bottom > mInfo.innerH - 12) fail('Mobile: card bottom too close to edge (' + mInfo.cardRect.bottom.toFixed(1) + ' vs ' + mInfo.innerH + ')');
    if (mInfo.cardRect.bottom > mInfo.innerH + 1) fail('Mobile: card clipped bottom');
  }
  if (mInfo.stageRect && mInfo.cardRect) {
    /* フルスクリーンの選択画面では 16:9 ステージ枠の丸角に押し込まれない */
    if (mInfo.cardRect.bottom > mInfo.stageRect.bottom + 1) fail('Mobile: start overlay still clipped by 16:9 stage box');
  }
  if (!mInfo.overlayOpen) fail('Mobile: start overlay not visible');
  ok('Mobile start screen: title fits, heading top=' + (mInfo.h2Rect ? mInfo.h2Rect.top.toFixed(1) : '?') +
    ', card bottom=' + (mInfo.cardRect ? mInfo.cardRect.bottom.toFixed(1) : '?') + ' / ' + mInfo.innerH +
    ', scrollW=' + mInfo.scrollW);
  await mob.screenshot({ path: path.join('C:/Users/hori3/AppData/Local/Temp/opencode', 'app16-mobile-start.png') });
  await mob.close();
}

async function main() {
  const pz = JSON.parse(fs.readFileSync(PAUSES_JSON, 'utf8'));
  const tl = buildTimeline(pz);
  console.log('[verify] steps=' + tl.steps.length + ' totalMs=' + tl.totalMs);

  fs.mkdirSync(FRAME_DIR, { recursive: true });
  const server = await startServer();
  const port = server.address().port;
  const baseUrl = 'http://127.0.0.1:' + port + '/app16/index.html';
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: 'new',
    args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required', '--window-size=1280,800', '--hide-scrollbars']
  });

  const errors = [];
  try {
    await checkStartScreen(browser, baseUrl);

    /* 本検証用ページ（fillText フック注入） */
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 800 });
    page.on('pageerror', (e) => errors.push('PAGEERROR: ' + e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push('CONSOLE: ' + m.text()); });
    await page.evaluateOnNewDocument(() => {
      window.__kgFill = [];
      const orig = CanvasRenderingContext2D.prototype.fillText;
      CanvasRenderingContext2D.prototype.fillText = function (text, x, y, maxW) {
        try { (window.__kgFill || (window.__kgFill = [])).push(String(text)); } catch (e) {}
        return orig.apply(this, arguments);
      };
    });
    await page.goto(baseUrl, { waitUntil: 'networkidle2' });
    await settle(page, 3);
    const card = await page.$('.unit-card[data-unit="kierkegaard"]');
    if (!card) { fail('unit card not found on desktop page'); }
    else { await card.click(); }
    await settle(page, 4);

    /* シーク整合（TL 合計とスライダー最大値） */
    const maxSec = await page.evaluate(() => parseFloat(document.getElementById('seekRange').max));
    if (!(Math.abs(maxSec * 1000 - tl.totalMs) <= 3000)) {
      fail('timeline total mismatch: slider max=' + maxSec + 's vs computed=' + (tl.totalMs / 1000) + 's');
    } else {
      ok('timeline total matches (' + (tl.totalMs / 1000).toFixed(1) + 's)');
    }
    /* 再生開始でオーバーレイが消える流れの確認（一時停止状態） */
    const overlayHidden = await page.evaluate(() => {
      const s = document.getElementById('start');
      const stage = document.getElementById('stageBox');
      return { hidden: !s || s.hidden, canvasVisible: !!document.getElementById('stage'), overlayOpen: stage ? stage.classList.contains('overlay-open') : false };
    });
    if (!overlayHidden.hidden) fail('start overlay did not hide after selecting episode');
    else ok('start overlay hides after selection (stage shown)');

    /* 全 30 ステップ × 3 時点 */
    console.log('[verify] 全 30 ステップ x p=0.06/0.50/0.90');
    let drawnStates = 0;
    const emptyLate = [];
    for (const st of tl.steps) {
      for (const p of [0.06, 0.50, 0.90]) {
        const texts = await seekStep(page, tl, st.id, p);
        drawnStates++;
        if (!texts.length) fail(st.id + ' @p=' + p + ': fillText count = 0');
        if (p === 0.90 && !texts.length) emptyLate.push(st.id);
      }
    }
    if (!emptyLate.length) ok('90 states drawn: no empty canvas at p=0.90 (' + drawnStates + ' states)');
    else fail('empty at p=0.90: ' + emptyLate.join(','));

    /* 重要同期ポイントの自動アサート */
    console.log('[verify] 重要同期ポイントの fillText アサート');
    async function assertSync(label, id, pBefore, forbidden, pAfter, required) {
      const before = (await seekStep(page, tl, id, pBefore)).join('\n');
      const after = (await seekStep(page, tl, id, pAfter)).join('\n');
      let bad = false;
      for (const f of forbidden) {
        if (before.indexOf(f) >= 0) { fail(label + ': "' + f + '" appears before speech (@p=' + pBefore + ')'); bad = true; }
      }
      for (const r of required) {
        if (after.indexOf(r) < 0) { fail(label + ': "' + r + '" missing after speech (@p=' + pAfter + ')'); bad = true; }
      }
      if (!bad) ok(label + ': pre(' + pBefore + ') hidden -> post(' + pAfter + ') shown');
    }
    await assertSync('kg1-text4 書誌', 'kg1-text4', 0.04, ['1849', 'Sygdommen'], 0.88, ['1849', 'Sygdommen']);
    await assertSync('kg3-two-axes 結論要素', 'kg3-two-axes', 0.04, ['自力で自分であろうとする', '土台に逆らって'], 0.88, ['自力で自分であろうとする', '変えられない与えられた土台']);
    await assertSync('kg5-house 二階', 'kg5-house', 0.05, ['二階'], 0.85, ['二階']);
    /* 念のため 0.88 では二階のラベルまで出るか（参考アサート） */
    {
      const t88 = (await seekStep(page, tl, 'kg5-house', 0.88)).join('\n');
      if (t88.indexOf('二階：精神') < 0) fail('kg5-house: 二階ラベルが p=0.88 に無い');
      else ok('kg5-house: 二階ラベル表示 @p=0.88');
    }
    await assertSync('kg6-formula 公式重要語', 'kg6-formula', 0.04, ['透明'], 0.88, ['透明', '根拠づいている']);

    /* 代表 10 フレーム PNG（1280x720 Canvas 素の描画） */
    console.log('[verify] 代表 10 フレーム撮影');
    const frames = [
      ['kg1-text1', 0.85], ['kg1-text4', 0.92], ['kg2-mirror', 0.85], ['kg3-author', 0.82],
      ['kg3-two-axes', 0.85], ['kg4-unable-to-die', 0.85], ['kg5-house', 0.82],
      ['kg5-coin', 0.82], ['kg6-formula', 0.85], ['kg7-reread', 0.85]
    ];
    const saved = [];
    for (const [id, p] of frames) {
      await seekStep(page, tl, id, p);
      await new Promise((r) => setTimeout(r, 80));
      await settle(page, 2);
      const dataUrl = await page.evaluate(() => {
        const cv = document.getElementById('stage');
        const out = document.createElement('canvas');
        out.width = 1280; out.height = 720;
        const c = out.getContext('2d');
        c.fillStyle = '#0B1325';
        c.fillRect(0, 0, 1280, 720);
        c.drawImage(cv, 0, 0, 1280, 720);
        return out.toDataURL('image/png');
      });
      const b64 = dataUrl.replace(/^data:image\/png;base64,/, '');
      const outPath = path.join(FRAME_DIR, id + '.png');
      fs.writeFileSync(outPath, Buffer.from(b64, 'base64'));
      saved.push(outPath);
    }
    ok('saved ' + saved.length + ' PNG frames to ' + FRAME_DIR);

    /* エラー 0 件 */
    if (errors.length) {
      fail('JS/console errors: ' + errors.length);
      for (const e of errors) console.error('    ' + e);
    } else {
      ok('JS / console errors: 0');
    }

    console.log('\n[verify] frames:');
    for (const s of saved) console.log('  ' + s.replace(/\\/g, '/'));
  } finally {
    await browser.close();
    server.close();
  }

  if (failures.length) {
    console.error('\n[verify] FAILED (' + failures.length + ')');
    process.exit(1);
  }
  console.log('\n[verify] ALL PASSED');
  process.exit(0);
}

main().catch((e) => { console.error(e); process.exit(1); });
