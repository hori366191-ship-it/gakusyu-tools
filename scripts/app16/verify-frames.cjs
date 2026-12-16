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
 * - 重要同期ポイントの fillText 自動アサート（発話前 非表示 → 発話後 表示）
 * - 拡大表示ボタン初期アイコン（エピソード選択直後・全画面押下前）の描画確認
 * - スマホ 390x844 タッチ HUD の 1 タップ目非一時停止・HUD 表示・再生ボタン・HUD 表示中の左右ダブルタップ ±5 秒・ボタン外タップ閉じ確認
 * - 絵付き脚本モード（PC 1280x800 / モバイル 390x844）の DOM・画像描画・はみ出し・エラー・動画復帰確認
 * - 代表フレームの Canvas PNG（1280x720）とスクリーンショットを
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

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

function wireErrors(page, errors, tag) {
  page.on('pageerror', (e) => errors.push(tag + ' PAGEERROR: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(tag + ' CONSOLE: ' + m.text()); });
}

async function currentPlayState(page) {
  return page.evaluate(() => {
    const hud = document.getElementById('stageCenterHud');
    const centerPlay = document.getElementById('stageCenterPlay');
    const playBtn = document.getElementById('play');
    const canvas = document.getElementById('stage');
    const r = canvas ? canvas.getBoundingClientRect() : null;
    return {
      hudShown: !!(hud && hud.classList.contains('is-show')),
      centerPlayLabel: centerPlay ? centerPlay.getAttribute('aria-label') : '',
      stagePlayLabel: (() => { const b = document.getElementById('stagePlay'); return b ? b.getAttribute('aria-label') : ''; })(),
      playPressed: playBtn ? playBtn.getAttribute('aria-pressed') : '',
      rect: r ? { left: r.left, top: r.top, width: r.width, height: r.height } : null,
      innerW: window.innerWidth,
      scrollW: document.documentElement.scrollWidth
    };
  });
}

async function readPlayPos(page) {
  return page.evaluate(() => {
    const sl = document.getElementById('seekRange');
    const fb = document.getElementById('stageSkipFb');
    return {
      pos: sl ? parseFloat(sl.value) : NaN,
      skipFb: !!(fb && fb.classList.contains('is-show')),
      skipFbText: fb ? fb.textContent : ''
    };
  });
}

async function waitVisibleScriptImages(page, timeoutMs) {
  const limit = timeoutMs || 15000;
  const started = Date.now();
  let last = null;
  while (Date.now() - started < limit) {
    last = await page.evaluate(() => {
      const imgs = Array.from(document.querySelectorAll('#scriptView .script-frame img'));
      const vis = imgs.filter((img) => {
        const r = img.getBoundingClientRect();
        return r.bottom > 0 && r.top < window.innerHeight && r.right > 0 && r.left < window.innerWidth;
      });
      return {
        total: imgs.length,
        visible: vis.length,
        loaded: vis.filter((img) => img.complete && img.naturalWidth > 0).length
      };
    });
    if (last.visible > 0 && last.loaded === last.visible) return last;
    await sleep(150);
  }
  return last || { total: 0, visible: 0, loaded: 0 };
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

async function assertFsButtonReady(page, label) {
  const info = await page.evaluate(() => {
    const btn = document.getElementById('stageFsBtn');
    const icon = document.getElementById('stageFsIcon');
    const path = icon ? icon.querySelector('path') : null;
    const br = btn ? btn.getBoundingClientRect() : null;
    const pr = path ? path.getBoundingClientRect() : null;
    const cs = btn ? getComputedStyle(btn) : null;
    return {
      hasBtn: !!btn,
      hidden: btn ? btn.hidden : true,
      display: cs ? cs.display : '',
      visibility: cs ? cs.visibility : '',
      btnW: br ? br.width : 0,
      btnH: br ? br.height : 0,
      hasPath: !!path,
      pathW: pr ? pr.width : 0,
      pathH: pr ? pr.height : 0
    };
  });
  let bad = false;
  if (!info.hasBtn || info.hidden || info.display === 'none' || info.visibility === 'hidden' || !(info.btnW > 0 && info.btnH > 0)) {
    fail(label + ': #stageFsBtn not visible immediately after selection (' + JSON.stringify(info) + ')');
    bad = true;
  }
  if (!info.hasPath || !(info.pathW > 0)) {
    fail(label + ': #stageFsIcon path missing or zero width (' + JSON.stringify(info) + ')');
    bad = true;
  }
  if (!bad) ok(label + ': #stageFsBtn visible with rendered initial icon (path ' + info.pathW.toFixed(1) + 'x' + info.pathH.toFixed(1) + ')');
}

async function checkMobileHud(browser, baseUrl, errors) {
  console.log('[verify] スマホタッチ HUD (390x844, hasTouch)');
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  wireErrors(page, errors, 'MOBILE-HUD');
  await page.goto(baseUrl, { waitUntil: 'networkidle2' });
  await settle(page, 3);
  await page.click('.unit-card[data-unit="kierkegaard"]');
  await settle(page, 4);
  await page.evaluate(() => document.getElementById('stageBox').scrollIntoView({ block: 'center' }));
  await settle(page, 2);
  await sleep(120);

  const st0 = await currentPlayState(page);
  if (st0.scrollW > st0.innerW + 1) fail('Mobile HUD page: horizontal overflow (' + st0.scrollW + ' > ' + st0.innerW + ')');
  if (st0.hudShown) fail('Mobile HUD: HUD already shown before first tap');
  if (st0.centerPlayLabel !== '一時停止' || st0.playPressed !== 'true') {
    fail('Mobile HUD: playback not playing after selection (' + JSON.stringify(st0) + ')');
  } else {
    ok('Mobile HUD: playing after selection, HUD hidden');
  }
  await assertFsButtonReady(page, 'Mobile HUD fs icon');

  /* 1 タップ目：中央 */
  const cx = st0.rect.left + st0.rect.width * 0.5;
  const cy = st0.rect.top + st0.rect.height * 0.5;
  await page.touchscreen.tap(cx, cy);
  await sleep(100);
  const st1 = await currentPlayState(page);
  if (st1.playPressed !== 'true' || st1.centerPlayLabel !== '一時停止') {
    fail('Mobile HUD: first center tap changed playback state (' + st1.centerPlayLabel + '/' + st1.playPressed + ')');
  } else {
    ok('Mobile HUD: first center tap keeps playing');
  }
  if (!st1.hudShown) fail('Mobile HUD: center tap did not show #stageCenterHud.is-show');
  else ok('Mobile HUD: center tap shows HUD');

  /* 350ms 後に #stageCenterPlay で一時停止 */
  await sleep(350);
  const playCenter = await page.evaluate(() => {
    const b = document.getElementById('stageCenterPlay');
    const r = b.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  });
  await page.touchscreen.tap(playCenter.x, playCenter.y);
  await sleep(100);
  const st2 = await currentPlayState(page);
  if (st2.centerPlayLabel !== '再生' || st2.playPressed !== 'false') {
    fail('Mobile HUD: #stageCenterPlay did not switch to paused (' + st2.centerPlayLabel + '/' + st2.playPressed + ')');
  } else {
    ok('Mobile HUD: #stageCenterPlay switches to paused');
  }

  /* HUD 表示中にボタン外（中央上部余白）1 タップで閉じる */
  const bgX = st0.rect.left + st0.rect.width * 0.5;
  const bgY = st0.rect.top + st0.rect.height * 0.16;
  await page.touchscreen.tap(bgX, bgY);
  await sleep(120);
  const st3 = await currentPlayState(page);
  if (st3.hudShown) fail('Mobile HUD: outside-button tap did not close HUD');
  else ok('Mobile HUD: outside-button tap closes HUD');

  /* 再生状態に戻してから、左端 1 タップ目 */
  const stagePlayCenter = await page.evaluate(() => {
    const b = document.getElementById('stagePlay');
    const r = b.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, hidden: b.hidden };
  });
  if (stagePlayCenter.hidden) fail('Mobile HUD: #stagePlay hidden while paused');
  await page.touchscreen.tap(stagePlayCenter.x, stagePlayCenter.y);
  await sleep(120);
  const st4 = await currentPlayState(page);
  if (st4.playPressed !== 'true' || st4.centerPlayLabel !== '一時停止') {
    fail('Mobile HUD: could not resume playback for left-edge test (' + st4.centerPlayLabel + '/' + st4.playPressed + ')');
  }

  const lx = st4.rect.left + st4.rect.width * 0.16;
  const ly = st4.rect.top + st4.rect.height * 0.5;
  await page.touchscreen.tap(lx, ly);
  await sleep(420);
  const st5 = await currentPlayState(page);
  if (st5.playPressed !== 'true' || st5.centerPlayLabel !== '一時停止') {
    fail('Mobile HUD: first left-edge tap changed playback state (' + st5.centerPlayLabel + '/' + st5.playPressed + ')');
  } else {
    ok('Mobile HUD: first left-edge tap keeps playing');
  }
  if (!st5.hudShown) fail('Mobile HUD: left-edge first tap did not show HUD');
  else ok('Mobile HUD: left-edge first tap shows HUD');

  /* HUD 表示中の右側ダブルタップ → +5 秒 */
  const rx = st5.rect.left + st5.rect.width * 0.84;
  const ry = st5.rect.top + st5.rect.height * 0.5;
  const posR0 = await readPlayPos(page);
  await page.touchscreen.tap(rx, ry);
  await sleep(90);
  await page.touchscreen.tap(rx, ry);
  await sleep(70);
  const posR1 = await readPlayPos(page);
  const stR = await currentPlayState(page);
  const dR = posR1.pos - posR0.pos;
  if (!(dR >= 4.0 && dR <= 6.5)) {
    fail('Mobile HUD: right double-tap while HUD shown did not skip +5s (delta ' + dR.toFixed(2) + 's)');
  } else {
    ok('Mobile HUD: right double-tap while HUD shown skips +5s (delta +' + dR.toFixed(2) + 's)');
  }
  if (!posR1.skipFb || posR1.skipFbText.indexOf('+5') < 0) {
    fail('Mobile HUD: right double-tap skip feedback missing (' + JSON.stringify(posR1) + ')');
  } else {
    ok('Mobile HUD: right double-tap shows skip feedback (' + posR1.skipFbText + ')');
  }
  if (stR.playPressed !== 'true' || stR.centerPlayLabel !== '一時停止') {
    fail('Mobile HUD: right double-tap changed playback state (' + stR.centerPlayLabel + '/' + stR.playPressed + ')');
  }
  if (!stR.hudShown) fail('Mobile HUD: right double-tap unexpectedly closed HUD');
  else ok('Mobile HUD: HUD stays shown after right double-tap');

  await page.screenshot({ path: path.join(FRAME_DIR, 'player-mobile-hud.png') });
  ok('saved player-mobile-hud.png');

  /* HUD 表示中の左側ダブルタップ → -5 秒 */
  const lx2 = stR.rect.left + stR.rect.width * 0.16;
  const ly2 = stR.rect.top + stR.rect.height * 0.5;
  const posL0 = await readPlayPos(page);
  await page.touchscreen.tap(lx2, ly2);
  await sleep(90);
  await page.touchscreen.tap(lx2, ly2);
  await sleep(70);
  const posL1 = await readPlayPos(page);
  const stL = await currentPlayState(page);
  const dL = posL1.pos - posL0.pos;
  if (!(dL <= -4.0 && dL >= -6.5)) {
    fail('Mobile HUD: left double-tap while HUD shown did not skip -5s (delta ' + dL.toFixed(2) + 's)');
  } else {
    ok('Mobile HUD: left double-tap while HUD shown skips -5s (delta ' + dL.toFixed(2) + 's)');
  }
  if (!posL1.skipFb || posL1.skipFbText.indexOf('-5') < 0) {
    fail('Mobile HUD: left double-tap skip feedback missing (' + JSON.stringify(posL1) + ')');
  } else {
    ok('Mobile HUD: left double-tap shows skip feedback (' + posL1.skipFbText + ')');
  }
  if (stL.playPressed !== 'true' || stL.centerPlayLabel !== '一時停止') {
    fail('Mobile HUD: left double-tap changed playback state (' + stL.centerPlayLabel + '/' + stL.playPressed + ')');
  }
  if (!stL.hudShown) fail('Mobile HUD: left double-tap unexpectedly closed HUD');
  else ok('Mobile HUD: HUD stays shown after left double-tap');

  /* HUD 表示中に #stageCenterPlay タップ → 一時停止 */
  await sleep(300);
  const playCenter2 = await page.evaluate(() => {
    const b = document.getElementById('stageCenterPlay');
    const r = b.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  });
  await page.touchscreen.tap(playCenter2.x, playCenter2.y);
  await sleep(120);
  const st6 = await currentPlayState(page);
  if (st6.centerPlayLabel !== '再生' || st6.playPressed !== 'false') {
    fail('Mobile HUD: #stageCenterPlay while HUD shown did not pause (' + st6.centerPlayLabel + '/' + st6.playPressed + ')');
  } else {
    ok('Mobile HUD: #stageCenterPlay while HUD shown pauses');
  }
  if (!st6.hudShown) fail('Mobile HUD: HUD closed on #stageCenterPlay tap');

  /* HUD 表示中にボタン外（中央上部余白）タップ → 閉じる */
  const closeX = st6.rect.left + st6.rect.width * 0.5;
  const closeY = st6.rect.top + st6.rect.height * 0.16;
  await page.touchscreen.tap(closeX, closeY);
  await sleep(120);
  const st7 = await currentPlayState(page);
  if (st7.hudShown) fail('Mobile HUD: outside-button tap did not close HUD while shown');
  else ok('Mobile HUD: outside-button tap closes HUD while shown');
  await page.close();
}

async function checkScriptView(browser, baseUrl, errors, tl) {
  console.log('[verify] 絵付き脚本モード（PC 1280x800 / モバイル 390x844）');
  const multiIds = ['kg1-text4', 'kg5-unaware-summary', 'kg7-close', 'kg5-house', 'kg5-coin', 'kg6-dialectic', 'kg6-model'];
  const idxOf = {};
  for (const id of multiIds) idxOf[id] = tl.steps.findIndex((s) => s.id === id);
  const configs = [
    { label: 'PC', width: 1280, height: 800, isMobile: false, hasTouch: false, shot: 'script-desktop.png' },
    { label: 'Mobile', width: 390, height: 844, isMobile: true, hasTouch: true, shot: 'script-mobile.png' }
  ];
  for (const cfg of configs) {
    const page = await browser.newPage();
    await page.setViewport({ width: cfg.width, height: cfg.height, isMobile: cfg.isMobile, hasTouch: cfg.hasTouch, deviceScaleFactor: 1 });
    wireErrors(page, errors, 'SCRIPT-' + cfg.label);
    await page.goto(baseUrl, { waitUntil: 'networkidle2' });
    await settle(page, 3);
    await page.click('.unit-card[data-unit="kierkegaard"]');
    await settle(page, 4);
    await assertFsButtonReady(page, 'Script ' + cfg.label + ' fs icon');

    const toggleInfo = await page.evaluate(() => {
      const b = document.getElementById('scriptToggleBtn');
      const r = b ? b.getBoundingClientRect() : null;
      return { has: !!b, hidden: b ? b.hidden : true, text: b ? b.textContent : '', w: r ? r.width : 0, h: r ? r.height : 0 };
    });
    if (!toggleInfo.has || toggleInfo.hidden || !(toggleInfo.w > 0 && toggleInfo.h > 0)) {
      fail('Script ' + cfg.label + ': #scriptToggleBtn not visible after selection (' + JSON.stringify(toggleInfo) + ')');
    }
    await page.click('#scriptToggleBtn');
    await settle(page, 4);
    await sleep(150);

    const info = await page.evaluate((idxMap) => {
      const stageWrap = document.querySelector('.stage-wrap');
      const scriptView = document.getElementById('scriptView');
      const navLinks = document.querySelectorAll('.script-nav a');
      const steps = document.querySelectorAll('.script-step');
      const frames = {};
      for (const id of Object.keys(idxMap)) {
        const el = document.getElementById('script-step-' + idxMap[id]);
        frames[id] = el ? el.querySelectorAll('.script-frame img').length : -1;
      }
      return {
        inScript: document.body.classList.contains('is-script-view'),
        stageDisplay: stageWrap ? getComputedStyle(stageWrap).display : '',
        scriptHidden: scriptView ? scriptView.hidden : true,
        scriptDisplay: scriptView ? getComputedStyle(scriptView).display : '',
        scriptH: scriptView ? scriptView.getBoundingClientRect().height : 0,
        navCount: navLinks.length,
        stepCount: steps.length,
        frames,
        totalImgs: document.querySelectorAll('#scriptView .script-step img').length,
        innerW: window.innerWidth,
        scrollW: document.documentElement.scrollWidth
      };
    }, idxOf);

    if (!info.inScript) fail('Script ' + cfg.label + ': body.is-script-view not set');
    if (info.stageDisplay !== 'none') fail('Script ' + cfg.label + ': .stage-wrap still visible (' + info.stageDisplay + ')');
    if (info.scriptHidden || info.scriptDisplay === 'none' || !(info.scriptH > 0)) {
      fail('Script ' + cfg.label + ': #scriptView not visible (' + JSON.stringify({ hidden: info.scriptHidden, display: info.scriptDisplay, h: info.scriptH }) + ')');
    }
    if (info.navCount !== 7) fail('Script ' + cfg.label + ': scene nav links expected 7, got ' + info.navCount);
    if (info.stepCount !== 30) fail('Script ' + cfg.label + ': script-step expected 30, got ' + info.stepCount);
    for (const id of multiIds) {
      if (info.frames[id] !== 2) fail('Script ' + cfg.label + ': ' + id + ' should have 2 still images (got ' + info.frames[id] + ')');
    }
    if (info.totalImgs !== 37) fail('Script ' + cfg.label + ': total frame imgs expected 37, got ' + info.totalImgs);
    if (info.scrollW > info.innerW + 1) fail('Script ' + cfg.label + ': horizontal overflow (' + info.scrollW + ' > ' + info.innerW + ')');
    if (!failures.some((f) => f.indexOf('Script ' + cfg.label) === 0)) {
      ok('Script ' + cfg.label + ': layout ok (nav=' + info.navCount + ', steps=' + info.stepCount + ', imgs=' + info.totalImgs + ', scrollW=' + info.scrollW + ')');
    }

    const initWait = await waitVisibleScriptImages(page, 15000);
    if (!(initWait.visible > 0) || initWait.loaded !== initWait.visible) {
      fail('Script ' + cfg.label + ': initial visible images not rendered (' + JSON.stringify(initWait) + ')');
    } else {
      ok('Script ' + cfg.label + ': initial visible images rendered (' + initWait.loaded + '/' + initWait.visible + ')');
    }

    await page.screenshot({ path: path.join(FRAME_DIR, cfg.shot) });
    ok('saved ' + cfg.shot);

    for (const id of ['kg1-text4', 'kg5-unaware-summary', 'kg7-close']) {
      const idx = idxOf[id];
      await page.evaluate((i) => {
        const el = document.getElementById('script-step-' + i);
        if (el) el.scrollIntoView({ block: 'center' });
      }, idx);
      await sleep(120);
      await waitVisibleScriptImages(page, 15000);
      const loaded = await page.waitForFunction((i) => {
        const el = document.getElementById('script-step-' + i);
        const imgs = el ? Array.from(el.querySelectorAll('img')) : [];
        return imgs.length >= 2 && imgs.every((img) => img.complete && img.naturalWidth > 0);
      }, { timeout: 15000 }, idx).then(() => true).catch(() => false);
      const target = await page.evaluate((i) => {
        const el = document.getElementById('script-step-' + i);
        const imgs = el ? Array.from(el.querySelectorAll('img')) : [];
        return { count: imgs.length, loaded: imgs.filter((img) => img.complete && img.naturalWidth > 0).length };
      }, idx);
      if (!loaded || target.count < 2 || target.loaded !== target.count) {
        fail('Script ' + cfg.label + ': ' + id + ' still images not rendered after scroll (' + JSON.stringify(target) + ')');
      } else {
        ok('Script ' + cfg.label + ': ' + id + ' stills rendered after scroll (' + target.loaded + '/' + target.count + ')');
      }
    }

    const playClick = await page.evaluate(() => {
      const btn = document.querySelector('#scriptView .script-step__play');
      if (!btn) return null;
      const text = btn.textContent;
      btn.click();
      return text;
    });
    await settle(page, 4);
    await sleep(120);
    const after = await page.evaluate(() => {
      const stageWrap = document.querySelector('.stage-wrap');
      const scriptView = document.getElementById('scriptView');
      return {
        inScript: document.body.classList.contains('is-script-view'),
        scriptHidden: scriptView ? scriptView.hidden : false,
        stageDisplay: stageWrap ? getComputedStyle(stageWrap).display : ''
      };
    });
    if (!playClick || playClick.indexOf('ここから再生') < 0) {
      fail('Script ' + cfg.label + ': "▶ ここから再生" button not found');
    } else if (after.inScript || !after.scriptHidden || after.stageDisplay === 'none') {
      fail('Script ' + cfg.label + ': play button did not return to video mode (' + JSON.stringify(after) + ')');
    } else {
      ok('Script ' + cfg.label + ': "▶ ここから再生" returns to video mode');
    }
    await page.close();
  }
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

    /* 拡大表示ボタン初期アイコン（エピソード選択直後・全画面ボタン押下前） */
    await assertFsButtonReady(page, 'Desktop fs icon');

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
    async function assertAbsent(label, id, p, forbidden) {
      const texts = (await seekStep(page, tl, id, p)).join('\n');
      let bad = false;
      for (const f of forbidden) {
        if (texts.indexOf(f) >= 0) { fail(label + ': "' + f + '" should be hidden @p=' + p); bad = true; }
      }
      if (!bad) ok(label + ': "' + forbidden.join(' / ') + '" hidden @p=' + p);
    }
    await assertSync('kg1-text4 書誌', 'kg1-text4', 0.04, ['1849', 'Sygdommen'], 0.985, ['1849', 'Sygdommen']);
    await assertAbsent('kg1-text4 書誌 @0.90', 'kg1-text4', 0.90, ['1849', 'Sygdommen']);
    await assertSync('kg2-positive 積極的な第三者', 'kg2-positive', 0.30, ['積極的な第三者'], 0.92, ['積極的な第三者']);
    await assertAbsent('kg3-deduction ネタバレ', 'kg3-deduction', 0.96, ['2 通り']);
    await assertSync('kg3-two-axes 土台に逆らって', 'kg3-two-axes', 0.04, ['土台に逆らって'], 0.96, ['土台に逆らって']);
    await assertSync('kg4-concept バランスの崩れ', 'kg4-concept', 0.60, ['バランスの崩れ'], 0.92, ['バランスの崩れ']);
    await assertSync('kg5-house 二階', 'kg5-house', 0.05, ['二階'], 0.92, ['二階：精神']);
    await assertAbsent('kg5-house 消灯逆行', 'kg5-house', 0.96, ['明かりが消え']);
    await assertSync('kg5-coin 小石', 'kg5-coin', 0.55, ['小石'], 0.96, ['小石']);
    await assertSync('kg6-dialectic 高い建物', 'kg6-dialectic', 0.20, ['二階まで備わった高い建物'], 0.95, ['二階まで備わった高い建物']);
    await assertSync('kg6-formula 公式重要語', 'kg6-formula', 0.04, ['透明'], 0.88, ['透明', '根拠づいている']);
    {
      const t20 = (await seekStep(page, tl, 'kg6-model', 0.20)).join('\n');
      if (t20.indexOf('無限') >= 0) fail('kg6-model: "無限" should be hidden @p=0.20');
      else ok('kg6-model: "無限" hidden @p=0.20');
      const t94 = (await seekStep(page, tl, 'kg6-model', 0.94)).join('\n');
      let bad = false;
      if (t94.indexOf('最上階に、静かな光がともる') < 0) { fail('kg6-model: 最上階の光が p=0.94 に無い'); bad = true; }
      if (t94.indexOf('自分の限界と、自分を支えている土台をありのまま引き受ける') < 0) { fail('kg6-model: 結論が p=0.94 に無い'); bad = true; }
      if (!bad) ok('kg6-model: 最上階・結論表示 @p=0.94');
    }
    await assertSync('kg7-reread 設計図として', 'kg7-reread', 0.60, ['設計図として'], 0.88, ['設計図として']);

    /* 代表フレーム PNG（1280x720 Canvas 素の描画） */
    console.log('[verify] 代表 13 フレーム撮影');
    const frames = [
      ['kg1-text1', 0.85], ['kg1-text4', 0.92], ['kg1-hook', 0.92], ['kg2-mirror', 0.85], ['kg3-author', 0.82],
      ['kg3-two-axes', 0.85], ['kg4-unable-to-die', 0.85], ['kg5-house', 0.82],
      ['kg5-coin', 0.82], ['kg6-formula', 0.85], ['kg6-model', 0.94], ['kg7-reread', 0.85], ['kg7-close', 0.90]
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

    await checkMobileHud(browser, baseUrl, errors);
    await checkScriptView(browser, baseUrl, errors, tl);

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
