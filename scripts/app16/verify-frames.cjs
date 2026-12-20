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
const QUANTUM_PAUSES_JSON = path.join(ROOT, 'docs', 'app16-scripts', '01-quantum-pauses.json');
const SISYPHUS_PAUSES_JSON = path.join(ROOT, 'docs', 'app16-scripts', '03-sisyphus-pauses.json');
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

async function setPlayButtonState(page, wantPlaying) {
  /* 検証ハーネス側の再生/停止制御は、クリック取りこぼしの影響を受けないよう DOM click を直接呼ぶ */
  for (let i = 0; i < 6; i++) {
    const pressed = await page.evaluate(() => {
      const b = document.getElementById('play');
      return b ? b.getAttribute('aria-pressed') : '';
    });
    if (wantPlaying ? pressed === 'true' : pressed === 'false') return true;
    await page.evaluate(() => {
      const b = document.getElementById('play');
      if (b) b.click();
    });
    await sleep(60);
    await settle(page, 1);
  }
  return false;
}

async function pauseForDeterministicSeek(page) {
  /* シーク検証を音声同期の一時的な currentTime レースから切り離すため、再生中は一時停止してからシークする */
  await setPlayButtonState(page, false);
}

async function resumePlaybackIfPaused(page) {
  await setPlayButtonState(page, true);
}

async function seekStep(page, tl, id, p) {
  const st = tl.byId[id];
  if (!st) throw new Error('unknown step ' + id);
  await pauseForDeterministicSeek(page);
  const ms = st.startMs + p * st.slotMs;
  const targetSec = ms / 1000;
  /* 音声要素の切替直後に一時的な currentTime を拾って再生位置が大きく飛ぶことがあるため、
     スライダー位置が目標から大きくずれた場合は再シークして安定させる */
  const toleranceSec = Math.max(2.0, st.slotMs * 0.15 / 1000);
  for (let attempt = 0; attempt < 3; attempt++) {
    await page.evaluate((sec) => {
      window.__kgFill = [];
      const sl = document.getElementById('seekRange');
      sl.value = String(sec);
      sl.dispatchEvent(new Event('input', { bubbles: true }));
      sl.dispatchEvent(new Event('change', { bubbles: true }));
    }, targetSec);
    await settle(page, 3);
    const curSec = await page.evaluate(() => parseFloat(document.getElementById('seekRange').value));
    if (Math.abs(curSec - targetSec) > toleranceSec && attempt < 2) {
      await sleep(120);
      continue;
    }
    await page.evaluate(() => { window.__kgFill = []; });
    await settle(page, 2);
    return page.evaluate(() => {
      const arr = window.__kgFill || [];
      return Array.from(new Set(arr));
    });
  }
  return [];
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

  /* 3 エピソード起動画面（量子力学＋キルケゴール＋シーシュポス＋分野フィルタ） */
  const pcExtra = await pc.evaluate(() => {
    const qCard = document.querySelector('.unit-card[data-unit="quantum"]');
    const qName = qCard && qCard.querySelector('.unit-card__name');
    const qr = qCard ? qCard.getBoundingClientRect() : null;
    const sCard = document.querySelector('.unit-card[data-unit="sisyphus"]');
    const sName = sCard && sCard.querySelector('.unit-card__name');
    const sr = sCard ? sCard.getBoundingClientRect() : null;
    const filter = document.getElementById('fieldFilter');
    const btns = filter ? Array.from(filter.querySelectorAll('.field-filter__btn')) : [];
    const cardsEl = document.querySelector('.unit-cards');
    const cardRects = Array.from(document.querySelectorAll('.unit-card')).map((c) => {
      const r = c.getBoundingClientRect();
      return { id: c.getAttribute('data-unit'), left: r.left, right: r.right, top: r.top, bottom: r.bottom, w: r.width };
    });
    return {
      hasQuantum: !!qCard,
      quantumName: qName ? qName.textContent : '',
      quantumScrollW: qName ? qName.scrollWidth : 0,
      quantumClientW: qName ? qName.clientWidth : 0,
      quantumCS: qName ? getComputedStyle(qName).textOverflow : '',
      quantumRect: qr ? { top: qr.top, bottom: qr.bottom, left: qr.left, right: qr.right } : null,
      hasSisyphus: !!sCard,
      sisyphusName: sName ? sName.textContent : '',
      sisyphusScrollW: sName ? sName.scrollWidth : 0,
      sisyphusClientW: sName ? sName.clientWidth : 0,
      sisyphusCS: sName ? getComputedStyle(sName).textOverflow : '',
      sisyphusRect: sr ? { top: sr.top, bottom: sr.bottom, left: sr.left, right: sr.right } : null,
      cards: Array.from(document.querySelectorAll('.unit-card')).map((c) => c.getAttribute('data-unit')),
      gridCols: cardsEl ? getComputedStyle(cardsEl).gridTemplateColumns.split(/\s+/).filter(Boolean).length : 0,
      cardRects,
      filterHidden: filter ? filter.hidden : null,
      filterBtns: btns.map((b) => {
        const r = b.getBoundingClientRect();
        const cs = getComputedStyle(b);
        return {
          field: b.getAttribute('data-field'), text: b.textContent.trim(),
          w: r.width, h: r.height, left: r.left, right: r.right,
          visible: r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'
        };
      }),
      innerW: window.innerWidth, innerH: window.innerHeight,
      scrollW: document.documentElement.scrollWidth
    };
  });
  if (!pcExtra.hasQuantum) fail('PC: unit card for quantum not found');
  else {
    if (pcExtra.quantumName.indexOf('量子力学――粒か、波か') < 0) fail('PC: quantum card title mismatch (' + pcExtra.quantumName + ')');
    if (pcExtra.quantumScrollW > pcExtra.quantumClientW + 1) fail('PC: quantum card title overflows (' + pcExtra.quantumScrollW + ' > ' + pcExtra.quantumClientW + ')');
    if (pcExtra.quantumCS === 'ellipsis') fail('PC: quantum card title uses ellipsis');
    if (pcExtra.quantumRect && (pcExtra.quantumRect.top < 0 || pcExtra.quantumRect.bottom > pcExtra.innerH + 1)) fail('PC: quantum card clipped vertically');
    ok('PC start screen: quantum card fits (' + pcExtra.quantumName + ' / ' + pcExtra.quantumScrollW + '<= ' + pcExtra.quantumClientW + ')');
  }
  if (!pcExtra.hasSisyphus) fail('PC: unit card for sisyphus not found');
  else {
    if (pcExtra.sisyphusName.indexOf('カミュ『シーシュポスの神話』') < 0) fail('PC: sisyphus card title mismatch (' + pcExtra.sisyphusName + ')');
    if (pcExtra.sisyphusScrollW > pcExtra.sisyphusClientW + 1) fail('PC: sisyphus card title overflows (' + pcExtra.sisyphusScrollW + ' > ' + pcExtra.sisyphusClientW + ')');
    if (pcExtra.sisyphusCS === 'ellipsis') fail('PC: sisyphus card title uses ellipsis');
    if (pcExtra.sisyphusRect && (pcExtra.sisyphusRect.top < 0 || pcExtra.sisyphusRect.bottom > pcExtra.innerH + 1)) fail('PC: sisyphus card clipped vertically');
    ok('PC start screen: sisyphus card fits (' + pcExtra.sisyphusName + ' / ' + pcExtra.sisyphusScrollW + '<= ' + pcExtra.sisyphusClientW + ')');
  }
  if (pcExtra.cards.length !== 3) {
    fail('PC: expected 3 unit cards (quantum + kierkegaard + sisyphus), got [' + pcExtra.cards.join(', ') + ']');
  } else {
    ok('PC start screen: 3 unit cards shown (' + pcExtra.cards.join(', ') + ')');
  }
  if (pcExtra.gridCols !== 3) {
    fail('PC: expected 3-column centered grid for 3 cards, got ' + pcExtra.gridCols + ' columns');
  } else {
    const leftGap = pcExtra.cardRects[0].left;
    const rightGap = pcExtra.innerW - pcExtra.cardRects[pcExtra.cardRects.length - 1].right;
    if (Math.abs(leftGap - rightGap) > 12) {
      fail('PC: 3-card grid not centered (leftGap=' + leftGap.toFixed(1) + ', rightGap=' + rightGap.toFixed(1) + ')');
    } else {
      ok('PC start screen: 3-card grid centered (cols=3, gaps ' + leftGap.toFixed(0) + ' / ' + rightGap.toFixed(0) + 'px)');
    }
  }
  if (pcExtra.scrollW > pcExtra.innerW + 1) fail('PC: horizontal overflow with 3 cards (' + pcExtra.scrollW + ' > ' + pcExtra.innerW + ')');
  if (pcExtra.filterHidden) fail('PC: field filter hidden');
  else {
    const labels = pcExtra.filterBtns.map((b) => b.text);
    if (labels.indexOf('すべて') < 0 || labels.indexOf('哲学') < 0 || labels.indexOf('物理') < 0) {
      fail('PC: field filter buttons missing (got: ' + labels.join(' / ') + ')');
    } else if (pcExtra.filterBtns.some((b) => !b.visible || b.left < -1 || b.right > pcExtra.innerW + 1)) {
      fail('PC: field filter button clipped/overflow (' + JSON.stringify(pcExtra.filterBtns) + ')');
    } else {
      ok('PC start screen: field filter visible (' + labels.join(' / ') + ')');
    }
  }
  /* カード順（量子力学 → キルケゴール → シーシュポス）・フィルターボタン順（すべて → 物理 → 哲学） */
  if (pcExtra.cards.join(',') !== 'quantum,kierkegaard,sisyphus') {
    fail('PC: unit card order mismatch (expected [quantum, kierkegaard, sisyphus], got [' + pcExtra.cards.join(', ') + '])');
  } else {
    ok('PC start screen: unit card order [' + pcExtra.cards.join(', ') + ']');
  }
  {
    const pcOrderLabels = pcExtra.filterBtns.map((b) => b.text);
    if (pcOrderLabels.join(',') !== 'すべて,物理,哲学') {
      fail('PC: field filter button order mismatch (expected [すべて, 物理, 哲学], got [' + pcOrderLabels.join(', ') + '])');
    } else {
      ok('PC start screen: field filter button order [' + pcOrderLabels.join(', ') + ']');
    }
  }
  await pc.screenshot({ path: path.join(FRAME_DIR, 'start-3ep-pc.png') });
  ok('saved start-3ep-pc.png');
  /* 分野フィルタ動作チェック（物理 1枚 / 哲学 2枚 / すべて 3枚） */
  for (const [field, expected] of [['physics', 'quantum'], ['philosophy', 'kierkegaard,sisyphus'], ['all', 'quantum,kierkegaard,sisyphus']]) {
    await pc.click('.field-filter__btn[data-field="' + field + '"]');
    await settle(pc, 2);
    const fInfo = await pc.evaluate(() => ({
      cards: Array.from(document.querySelectorAll('.unit-card')).map((c) => c.getAttribute('data-unit')),
      scrollW: document.documentElement.scrollWidth,
      innerW: window.innerWidth
    }));
    if (fInfo.cards.join(',') !== expected) fail('PC filter[' + field + ']: expected [' + expected + '], got [' + fInfo.cards.join(',') + ']');
    else if (fInfo.scrollW > fInfo.innerW + 1) fail('PC filter[' + field + ']: horizontal overflow');
    else ok('PC filter[' + field + ']: [' + fInfo.cards.join(', ') + ']');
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

  /* 3 エピソード起動画面（量子力学＋キルケゴール＋シーシュポス＋分野フィルタ）モバイル */
  const mExtra = await mob.evaluate(() => {
    const qCard = document.querySelector('.unit-card[data-unit="quantum"]');
    const qName = qCard && qCard.querySelector('.unit-card__name');
    const qr = qCard ? qCard.getBoundingClientRect() : null;
    const sCard = document.querySelector('.unit-card[data-unit="sisyphus"]');
    const sName = sCard && sCard.querySelector('.unit-card__name');
    const sr = sCard ? sCard.getBoundingClientRect() : null;
    const filter = document.getElementById('fieldFilter');
    const btns = filter ? Array.from(filter.querySelectorAll('.field-filter__btn')) : [];
    return {
      hasQuantum: !!qCard,
      quantumName: qName ? qName.textContent : '',
      quantumScrollW: qName ? qName.scrollWidth : 0,
      quantumClientW: qName ? qName.clientWidth : 0,
      quantumCS: qName ? getComputedStyle(qName).textOverflow : '',
      quantumRect: qr ? { top: qr.top, bottom: qr.bottom, left: qr.left, right: qr.right } : null,
      hasSisyphus: !!sCard,
      sisyphusName: sName ? sName.textContent : '',
      sisyphusScrollW: sName ? sName.scrollWidth : 0,
      sisyphusClientW: sName ? sName.clientWidth : 0,
      sisyphusCS: sName ? getComputedStyle(sName).textOverflow : '',
      sisyphusRect: sr ? { top: sr.top, bottom: sr.bottom, left: sr.left, right: sr.right } : null,
      cards: Array.from(document.querySelectorAll('.unit-card')).map((c) => c.getAttribute('data-unit')),
      filterHidden: filter ? filter.hidden : null,
      filterBtns: btns.map((b) => {
        const r = b.getBoundingClientRect();
        const cs = getComputedStyle(b);
        return {
          field: b.getAttribute('data-field'), text: b.textContent.trim(),
          w: r.width, h: r.height, left: r.left, right: r.right,
          visible: r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'
        };
      }),
      innerW: window.innerWidth, innerH: window.innerHeight,
      scrollW: document.documentElement.scrollWidth
    };
  });
  if (!mExtra.hasQuantum) fail('Mobile: unit card for quantum not found');
  else {
    if (mExtra.quantumName.indexOf('量子力学――粒か、波か') < 0) fail('Mobile: quantum card title mismatch (' + mExtra.quantumName + ')');
    if (mExtra.quantumScrollW > mExtra.quantumClientW + 1) fail('Mobile: quantum card title overflows (' + mExtra.quantumScrollW + ' > ' + mExtra.quantumClientW + ')');
    if (mExtra.quantumCS === 'ellipsis') fail('Mobile: quantum card title uses ellipsis');
    if (mExtra.quantumRect && (mExtra.quantumRect.top < 0 || mExtra.quantumRect.bottom > mExtra.innerH + 1)) fail('Mobile: quantum card clipped (' + JSON.stringify(mExtra.quantumRect) + ' / ' + mExtra.innerH + ')');
    ok('Mobile start screen: quantum card fits (' + mExtra.quantumName + ' / ' + mExtra.quantumScrollW + '<=' + mExtra.quantumClientW + ')');
  }
  if (!mExtra.hasSisyphus) fail('Mobile: unit card for sisyphus not found');
  else {
    if (mExtra.sisyphusName.indexOf('カミュ『シーシュポスの神話』') < 0) fail('Mobile: sisyphus card title mismatch (' + mExtra.sisyphusName + ')');
    if (mExtra.sisyphusScrollW > mExtra.sisyphusClientW + 1) fail('Mobile: sisyphus card title overflows (' + mExtra.sisyphusScrollW + ' > ' + mExtra.sisyphusClientW + ')');
    if (mExtra.sisyphusCS === 'ellipsis') fail('Mobile: sisyphus card title uses ellipsis');
    ok('Mobile start screen: sisyphus card fits (' + mExtra.sisyphusName + ' / ' + mExtra.sisyphusScrollW + '<=' + mExtra.sisyphusClientW + ')');
  }
  if (mExtra.cards.length !== 3) {
    fail('Mobile: expected 3 unit cards (quantum + kierkegaard + sisyphus), got [' + mExtra.cards.join(', ') + ']');
  } else {
    ok('Mobile start screen: 3 unit cards shown (' + mExtra.cards.join(', ') + ')');
  }
  if (mExtra.scrollW > mExtra.innerW + 1) fail('Mobile: horizontal overflow with 3 cards (' + mExtra.scrollW + ' > ' + mExtra.innerW + ')');
  if (mExtra.filterHidden) fail('Mobile: field filter hidden');
  else {
    const labels = mExtra.filterBtns.map((b) => b.text);
    if (labels.indexOf('すべて') < 0 || labels.indexOf('哲学') < 0 || labels.indexOf('物理') < 0) {
      fail('Mobile: field filter buttons missing (got: ' + labels.join(' / ') + ')');
    } else if (mExtra.filterBtns.some((b) => !b.visible || b.left < -1 || b.right > mExtra.innerW + 1)) {
      fail('Mobile: field filter button clipped/overflow (' + JSON.stringify(mExtra.filterBtns) + ')');
    } else {
      ok('Mobile start screen: field filter visible (' + labels.join(' / ') + ')');
    }
  }
  /* カード順（量子力学 → キルケゴール → シーシュポス）・フィルターボタン順（すべて → 物理 → 哲学） */
  if (mExtra.cards.join(',') !== 'quantum,kierkegaard,sisyphus') {
    fail('Mobile: unit card order mismatch (expected [quantum, kierkegaard, sisyphus], got [' + mExtra.cards.join(', ') + '])');
  } else {
    ok('Mobile start screen: unit card order [' + mExtra.cards.join(', ') + ']');
  }
  {
    const mOrderLabels = mExtra.filterBtns.map((b) => b.text);
    if (mOrderLabels.join(',') !== 'すべて,物理,哲学') {
      fail('Mobile: field filter button order mismatch (expected [すべて, 物理, 哲学], got [' + mOrderLabels.join(', ') + '])');
    } else {
      ok('Mobile start screen: field filter button order [' + mOrderLabels.join(', ') + ']');
    }
  }
  await mob.screenshot({ path: path.join('C:/Users/hori3/AppData/Local/Temp/opencode', 'app16-mobile-start.png') });
  await mob.screenshot({ path: path.join(FRAME_DIR, 'start-3ep-mobile.png') });
  ok('saved start-3ep-mobile.png');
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

async function fastDoubleTapTouch(page, x, y, gapMs = 60) {
  /* 2 回のタッチを 260ms ウィンドウ内に確実に収めるため、PointerEvent を直接 2 連射する */
  await page.evaluate(({ x, y, gapMs }) => new Promise((resolve) => {
    const canvas = document.getElementById('stage');
    function fire(type) {
      canvas.dispatchEvent(new PointerEvent(type, {
        bubbles: true, cancelable: true, clientX: x, clientY: y,
        pointerId: 91, pointerType: 'touch', isPrimary: true,
        button: 0, buttons: type === 'pointerdown' ? 1 : 0
      }));
    }
    fire('pointerdown');
    fire('pointerup');
    window.setTimeout(() => { fire('pointerdown'); fire('pointerup'); resolve(); }, gapMs);
  }), { x, y, gapMs });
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

  async function waitPlayState(pred, timeoutMs) {
    const limit = timeoutMs || 1500;
    const deadline = Date.now() + limit;
    let last = await currentPlayState(page);
    while (!pred(last) && Date.now() < deadline) {
      await sleep(30);
      last = await currentPlayState(page);
    }
    return { ok: pred(last), state: last };
  }
  async function pageTouchTap(x, y) {
    await page.evaluate(({ x, y }) => {
      const canvas = document.getElementById('stage');
      function fire(type) {
        canvas.dispatchEvent(new PointerEvent(type, {
          bubbles: true, cancelable: true, clientX: x, clientY: y,
          pointerId: 77, pointerType: 'touch', isPrimary: true,
          button: 0, buttons: type === 'pointerdown' ? 1 : 0
        }));
      }
      fire('pointerdown');
      fire('pointerup');
    }, { x, y });
  }
  async function clickHudCenterPlay() {
    /* HUD の中央再生ボタンを DOM クリック（表示・ヒットテスト済みのときのみ） */
    for (let i = 0; i < 4; i++) {
      const hit = await page.evaluate(() => {
        const hud = document.getElementById('stageCenterHud');
        const b = document.getElementById('stageCenterPlay');
        if (!hud || !hud.classList.contains('is-show') || !b) return false;
        const r = b.getBoundingClientRect();
        const el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return !!(el && (el === b || b.contains(el)));
      });
      if (!hit) { await sleep(100); continue; }
      await sleep(300);
      await page.evaluate(() => {
        const b = document.getElementById('stageCenterPlay');
        if (b) b.click();
      });
      await sleep(80);
      const st = await currentPlayState(page);
      if (st.centerPlayLabel === '再生' && st.playPressed === 'false') return st;
    }
    return currentPlayState(page);
  }

  const w0 = await waitPlayState((s) => s.playPressed === 'true' && s.centerPlayLabel === '一時停止' && !s.hudShown, 1500);
  const st0 = w0.state;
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
  await pageTouchTap(cx, cy);
  const w1 = await waitPlayState((s) => s.hudShown, 800);
  const st1 = w1.state;
  if (st1.playPressed !== 'true' || st1.centerPlayLabel !== '一時停止') {
    fail('Mobile HUD: first center tap changed playback state (' + st1.centerPlayLabel + '/' + st1.playPressed + ')');
  } else {
    ok('Mobile HUD: first center tap keeps playing');
  }
  if (!st1.hudShown) fail('Mobile HUD: center tap did not show #stageCenterHud.is-show');
  else ok('Mobile HUD: center tap shows HUD');

  /* 350ms 後に #stageCenterPlay で一時停止 */
  await sleep(350);
  const st2 = await clickHudCenterPlay();
  if (st2.centerPlayLabel !== '再生' || st2.playPressed !== 'false') {
    fail('Mobile HUD: #stageCenterPlay did not switch to paused (' + st2.centerPlayLabel + '/' + st2.playPressed + ')');
  } else {
    ok('Mobile HUD: #stageCenterPlay switches to paused');
  }

  /* HUD 表示中にボタン外（中央上部余白）1 タップで閉じる */
  const bgX = st0.rect.left + st0.rect.width * 0.5;
  const bgY = st0.rect.top + st0.rect.height * 0.16;
  await pageTouchTap(bgX, bgY);
  const w3 = await waitPlayState((s) => !s.hudShown, 800);
  const st3 = w3.state;
  if (st3.hudShown) fail('Mobile HUD: outside-button tap did not close HUD');
  else ok('Mobile HUD: outside-button tap closes HUD');

  /* 再生状態に戻してから、左端 1 タップ目 */
  const stagePlayCenter = await page.evaluate(() => {
    const b = document.getElementById('stagePlay');
    const r = b.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, hidden: b.hidden };
  });
  if (stagePlayCenter.hidden) fail('Mobile HUD: #stagePlay hidden while paused');
  await page.evaluate(() => { const b = document.getElementById('stagePlay'); if (b) b.click(); });
  const w4 = await waitPlayState((s) => s.playPressed === 'true' && s.centerPlayLabel === '一時停止', 800);
  const st4 = w4.state;
  if (st4.playPressed !== 'true' || st4.centerPlayLabel !== '一時停止') {
    fail('Mobile HUD: could not resume playback for left-edge test (' + st4.centerPlayLabel + '/' + st4.playPressed + ')');
  }

  const lx = st4.rect.left + st4.rect.width * 0.16;
  const ly = st4.rect.top + st4.rect.height * 0.5;
  await pageTouchTap(lx, ly);
  const w5 = await waitPlayState((s) => s.hudShown, 1200);
  const st5 = w5.state;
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
  await fastDoubleTapTouch(page, rx, ry);
  await sleep(30);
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

  /* HUD 表示中の左側ダブルタップ → -5 秒 */
  const lx2 = stR.rect.left + stR.rect.width * 0.16;
  const ly2 = stR.rect.top + stR.rect.height * 0.5;
  const posL0 = await readPlayPos(page);
  await fastDoubleTapTouch(page, lx2, ly2);
  await sleep(30);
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
  const st6 = await clickHudCenterPlay();
  if (st6.centerPlayLabel !== '再生' || st6.playPressed !== 'false') {
    fail('Mobile HUD: #stageCenterPlay while HUD shown did not pause (' + st6.centerPlayLabel + '/' + st6.playPressed + ')');
  } else {
    ok('Mobile HUD: #stageCenterPlay while HUD shown pauses');
  }
  if (!st6.hudShown) fail('Mobile HUD: HUD closed on #stageCenterPlay tap');
  await page.screenshot({ path: path.join(FRAME_DIR, 'player-mobile-hud.png') });
  ok('saved player-mobile-hud.png');

  /* HUD 表示中にボタン外（中央上部余白）タップ → 閉じる */
  const closeX = st6.rect.left + st6.rect.width * 0.5;
  const closeY = st6.rect.top + st6.rect.height * 0.16;
  let preClose = await currentPlayState(page);
  if (!preClose.hudShown) {
    /* スクリーンショット撮影中に自動非表示になった場合は、中央タップで再表示してから検証する */
    await pageTouchTap(preClose.rect.left + preClose.rect.width * 0.5, preClose.rect.top + preClose.rect.height * 0.5);
    await sleep(80);
  }
  await pageTouchTap(closeX, closeY);
  const w7 = await waitPlayState((s) => !s.hudShown, 800);
  const st7 = w7.state;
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

/* 第3話『シーシュポスの神話』の絵付き脚本モード検証（25 ステップ / 複数フレーム 6 ステップ） */
async function checkScriptViewSisyphus(browser, baseUrl, errors) {
  console.log('[verify] シーシュポスの神話 絵付き脚本モード（PC 1280x800 / モバイル 390x844）');
  const pz = JSON.parse(fs.readFileSync(SISYPHUS_PAUSES_JSON, 'utf8'));
  const tl = buildTimeline(pz);
  const multiIds = ['sp3-leap', 'sp4-passion', 'sp5-mortal', 'sp5-fall', 'sp6-hope-trap', 'sp6-own-rock'];
  const idxOf = {};
  for (const id of multiIds) idxOf[id] = tl.steps.findIndex((s) => s.id === id);
  const expectedSteps = tl.steps.length;
  const expectedTotal = expectedSteps + multiIds.length;
  const configs = [
    { label: 'SisyphusPC', width: 1280, height: 800, isMobile: false, hasTouch: false, shot: 'script-sisyphus-desktop.png' },
    { label: 'SisyphusMobile', width: 390, height: 844, isMobile: true, hasTouch: true, shot: 'script-sisyphus-mobile.png' }
  ];
  for (const cfg of configs) {
    const page = await browser.newPage();
    await page.setViewport({ width: cfg.width, height: cfg.height, isMobile: cfg.isMobile, hasTouch: cfg.hasTouch, deviceScaleFactor: 1 });
    wireErrors(page, errors, 'SCRIPT-' + cfg.label);
    await page.goto(baseUrl, { waitUntil: 'networkidle2' });
    await settle(page, 3);
    await page.click('.unit-card[data-unit="sisyphus"]');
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
    await sleep(200);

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
    if (info.stepCount !== expectedSteps) fail('Script ' + cfg.label + ': script-step expected ' + expectedSteps + ', got ' + info.stepCount);
    for (const id of multiIds) {
      if (info.frames[id] !== 2) fail('Script ' + cfg.label + ': ' + id + ' should have 2 still images (got ' + info.frames[id] + ')');
    }
    if (info.totalImgs !== expectedTotal) fail('Script ' + cfg.label + ': total frame imgs expected ' + expectedTotal + ', got ' + info.totalImgs);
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

    /* 複数フレーム 6 ステップをスクロールして 2 枚とも complete && naturalWidth > 0 を確認 */
    for (const id of multiIds) {
      const idx = idxOf[id];
      await page.evaluate((i) => {
        const el = document.getElementById('script-step-' + i);
        if (el) el.scrollIntoView({ block: 'center' });
      }, idx);
      await sleep(160);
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
      if (!cfg.isMobile) {
        const el = await page.$('#script-step-' + idx);
        if (el) {
          const shotPath = path.join(FRAME_DIR, 'script-sisyphus-' + id + '.png');
          await el.screenshot({ path: shotPath });
          ok('saved script-sisyphus-' + id + '.png');
        }
      }
    }

    /* 全 31 枚の静止画を順に画面内へ送り、complete && naturalWidth > 0 を確認 */
    const allLoaded = await page.evaluate(async () => {
      const imgs = Array.from(document.querySelectorAll('#scriptView .script-step img'));
      for (let i = 0; i < imgs.length; i++) {
        try { imgs[i].scrollIntoView({ block: 'center' }); } catch (e) {}
        await new Promise((r) => setTimeout(r, 60));
      }
      const started = Date.now();
      while (Date.now() - started < 20000) {
        if (imgs.every((img) => img.complete && img.naturalWidth > 0)) break;
        await new Promise((r) => setTimeout(r, 120));
      }
      return {
        total: imgs.length,
        loaded: imgs.filter((img) => img.complete && img.naturalWidth > 0).length,
        bad: imgs.filter((img) => !(img.complete && img.naturalWidth > 0)).map((img) => img.alt || '(no alt)')
      };
    });
    if (allLoaded.total !== expectedTotal || allLoaded.loaded !== allLoaded.total) {
      fail('Script ' + cfg.label + ': not all still images loaded (' + allLoaded.loaded + '/' + allLoaded.total + ', bad=' + allLoaded.bad.join('|') + ')');
    } else {
      ok('Script ' + cfg.label + ': all ' + allLoaded.loaded + '/' + allLoaded.total + ' still images loaded (complete && naturalWidth > 0)');
    }

    const overflowFinal = await page.evaluate(() => ({ innerW: window.innerWidth, scrollW: document.documentElement.scrollWidth }));
    if (overflowFinal.scrollW > overflowFinal.innerW + 1) {
      fail('Script ' + cfg.label + ': horizontal overflow after full scroll (' + overflowFinal.scrollW + ' > ' + overflowFinal.innerW + ')');
    } else {
      ok('Script ' + cfg.label + ': no horizontal overflow after full scroll (scrollW=' + overflowFinal.scrollW + ')');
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

async function checkQuantumInteractive(page, tl) {
  console.log('[verify] 量子力学 体験ステップ qm3-play 実操作');
  const play = tl.byId['qm3-play'];
  const meaning = tl.byId['qm3-meaning'];
  if (!play || !meaning) { fail('quantum interactive: qm3-play/qm3-meaning not found in timeline'); return; }

  const seekToSec = async (sec) => {
    await page.evaluate((s) => {
      window.__kgFill = [];
      const sl = document.getElementById('seekRange');
      sl.value = String(s);
      sl.dispatchEvent(new Event('input', { bubbles: true }));
      sl.dispatchEvent(new Event('change', { bubbles: true }));
    }, sec);
  };
  const nearEndSec = Math.floor((play.startMs + play.slotMs - 10) / 100) / 10;
  const enterQm3Waiting = async () => {
    let promptShown = false;
    for (let attempt = 0; attempt < 5 && !promptShown; attempt++) {
      await setPlayButtonState(page, true);
      await seekToSec(nearEndSec);
      let pulledBack = false;
      for (let i = 0; i < 45; i++) {
        await sleep(100);
        const st = await page.evaluate(() => ({
          hidden: (document.getElementById('prompt') || {}).hidden,
          slider: parseFloat((document.getElementById('seekRange') || {}).value)
        }));
        if (!st.hidden) { promptShown = true; break; }
        if (i >= 4 && isFinite(st.slider) && st.slider < nearEndSec - 1.2) { pulledBack = true; break; }
      }
      if (pulledBack) continue;
    }
    return promptShown;
  };
  const promptShown = await enterQm3Waiting();
  if (!promptShown) {
    const diag = await page.evaluate(() => ({
      promptHidden: (document.getElementById('prompt') || {}).hidden,
      slider: (document.getElementById('seekRange') || {}).value,
      playPressed: (document.getElementById('play') || {}).getAttribute ? document.getElementById('play').getAttribute('aria-pressed') : ''
    }));
    fail('quantum qm3-play: did not enter waiting (#prompt stays hidden) ' + JSON.stringify(diag));
    return;
  }
  ok('quantum qm3-play: narration-end waiting reached and #prompt shown');

  const ui = await page.evaluate(() => {
    const prompt = document.getElementById('prompt');
    const promptHint = document.getElementById('promptHint');
    const controls = document.getElementById('stageControls');
    const btns = controls ? Array.from(controls.querySelectorAll('button')) : [];
    return {
      promptTitle: (document.getElementById('promptTitle') || {}).textContent || '',
      promptHint: promptHint ? promptHint.textContent : '',
      readout: (document.getElementById('readout') || {}).textContent || '',
      controlsHidden: controls ? controls.hidden : true,
      btnIds: btns.map((b) => b.getAttribute('data-ctrl-id')),
      btnVisible: btns.map((b) => {
        const r = b.getBoundingClientRect();
        const cs = getComputedStyle(b);
        return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none';
      }),
      promptHidden: prompt ? prompt.hidden : true,
      scrollW: document.documentElement.scrollWidth,
      innerW: window.innerWidth
    };
  });
  const expectedIds = ['obs-off', 'obs-on', 'fire-1', 'fire-100', 'reset'];
  if (ui.promptHidden) fail('quantum qm3-play: #prompt hidden in waiting');
  if (ui.controlsHidden) fail('quantum qm3-play: #stageControls hidden');
  if (expectedIds.some((id) => ui.btnIds.indexOf(id) < 0)) fail('quantum qm3-play: missing control buttons (got: ' + ui.btnIds.join(',') + ')');
  if (ui.btnVisible.some((v) => !v)) fail('quantum qm3-play: some control button not visible');
  if (ui.scrollW > ui.innerW + 1) fail('quantum qm3-play: horizontal overflow (' + ui.scrollW + ' > ' + ui.innerW + ')');
  if (ui.readout.indexOf('0 粒') < 0 || ui.readout.indexOf('OFF') < 0) {
    fail('quantum qm3-play: initial readout unexpected (' + ui.readout + ')');
  } else {
    ok('quantum qm3-play: #prompt + 5 controls visible (initial readout "' + ui.readout + '")');
  }

  /* 待機中は右下 #stagePlay がゴールド強調で表示され、操作ボタンと重ならない */
  const waitPlayUi = await page.evaluate(() => {
    const sp = document.getElementById('stagePlay');
    const playBtn = document.getElementById('play');
    const controls = document.getElementById('stageControls');
    const btns = controls ? Array.from(controls.querySelectorAll('button')) : [];
    const r = sp ? sp.getBoundingClientRect() : null;
    const cs = sp ? getComputedStyle(sp) : null;
    const overlaps = (a, b) => !!(a && b && a.left < b.right - 0.5 && a.right > b.left + 0.5 && a.top < b.bottom - 0.5 && a.bottom > b.top + 0.5);
    return {
      hidden: sp ? sp.hidden : true,
      waitingClass: !!(sp && sp.classList.contains('is-waiting')),
      ariaLabel: sp ? sp.getAttribute('aria-label') : '',
      title: sp ? sp.getAttribute('title') : '',
      visible: !!(sp && r && r.width > 0 && r.height > 0 && cs && cs.display !== 'none' && cs.visibility !== 'hidden'),
      borderColor: cs ? cs.borderTopColor : '',
      color: cs ? cs.color : '',
      overlapIds: btns.filter((b) => overlaps(r, b.getBoundingClientRect())).map((b) => b.getAttribute('data-ctrl-id')),
      playText: playBtn ? playBtn.textContent : '',
      playAria: playBtn ? playBtn.getAttribute('aria-label') : ''
    };
  });
  if (waitPlayUi.hidden || !waitPlayUi.visible) {
    fail('quantum qm3-play: #stagePlay not visible in waiting');
  } else if (!waitPlayUi.waitingClass) {
    fail('quantum qm3-play: #stagePlay missing .is-waiting in waiting');
  } else if (waitPlayUi.ariaLabel !== '解説を続ける') {
    fail('quantum qm3-play: #stagePlay aria-label wrong in waiting (' + waitPlayUi.ariaLabel + ')');
  } else if (waitPlayUi.title !== '解説を続ける') {
    fail('quantum qm3-play: #stagePlay title wrong in waiting (' + waitPlayUi.title + ')');
  } else if (waitPlayUi.borderColor !== 'rgb(217, 180, 100)' || waitPlayUi.color !== 'rgb(217, 180, 100)') {
    fail('quantum qm3-play: #stagePlay waiting gold style not applied (' + waitPlayUi.borderColor + '/' + waitPlayUi.color + ')');
  } else if (waitPlayUi.overlapIds.length) {
    fail('quantum qm3-play: #stagePlay overlaps controls (' + waitPlayUi.overlapIds.join(',') + ')');
  } else {
    ok('quantum qm3-play: #stagePlay visible with .is-waiting, label/title/gold OK, no control overlap');
  }
  if (waitPlayUi.playText !== '続ける') {
    fail('quantum qm3-play: #play text not 続ける in waiting (' + waitPlayUi.playText + ')');
  } else {
    ok('quantum qm3-play: #play shows 続ける in waiting');
  }
  if (waitPlayUi.playAria && waitPlayUi.playAria !== '解説を続ける') {
    fail('quantum qm3-play: #play aria-label wrong in waiting (' + waitPlayUi.playAria + ')');
  }

  const readout = () => page.evaluate(() => (document.getElementById('readout') || {}).textContent || '');
  const clickCtrl = async (id) => {
    await page.click('#stageControls [data-ctrl-id="' + id + '"]');
    await sleep(120);
  };

  /* OFF で 100 粒 */
  await clickCtrl('fire-100');
  let ro = await readout();
  if (!/100 粒/.test(ro) || ro.indexOf('OFF') < 0) {
    fail('quantum qm3-play: fire-100 (OFF) readout did not show 100 粒 (' + ro + ')');
  } else {
    ok('quantum qm3-play: fire-100 (OFF) -> "' + ro + '"');
  }
  await page.screenshot({ path: path.join(FRAME_DIR, 'qm3-play-off.png'), fullPage: true });
  ok('saved qm3-play-off.png');

  /* obs-on: モード切替＋カウントリセット */
  await clickCtrl('obs-on');
  ro = await readout();
  if (ro.indexOf('ON') < 0 || !/0 粒/.test(ro)) {
    fail('quantum qm3-play: obs-on did not switch mode/reset count (' + ro + ')');
  } else {
    ok('quantum qm3-play: obs-on switches mode and resets count ("' + ro + '")');
  }
  const activeState = await page.evaluate(() => {
    const on = document.querySelector('#stageControls [data-ctrl-id="obs-on"]');
    const off = document.querySelector('#stageControls [data-ctrl-id="obs-off"]');
    return { on: on ? on.getAttribute('aria-pressed') : null, off: off ? off.getAttribute('aria-pressed') : null };
  });
  if (activeState.on !== 'true' || activeState.off !== 'false') {
    fail('quantum qm3-play: obs-on aria-pressed state wrong (' + JSON.stringify(activeState) + ')');
  } else {
    ok('quantum qm3-play: obs-on active state reflected');
  }

  /* ON で 100 粒 */
  await clickCtrl('fire-100');
  ro = await readout();
  if (!/100 粒/.test(ro) || ro.indexOf('ON') < 0) {
    fail('quantum qm3-play: fire-100 (ON) readout did not show 100 粒 (' + ro + ')');
  } else {
    ok('quantum qm3-play: fire-100 (ON) -> "' + ro + '"');
  }
  await page.screenshot({ path: path.join(FRAME_DIR, 'qm3-play-on.png'), fullPage: true });
  ok('saved qm3-play-on.png');

  /* fire-1 → 101 粒、fire-100 → 201 粒 */
  await clickCtrl('fire-1');
  ro = await readout();
  if (!/101 粒/.test(ro)) fail('quantum qm3-play: fire-1 did not accumulate to 101 粒 (' + ro + ')');
  await clickCtrl('fire-100');
  ro = await readout();
  if (!/201 粒/.test(ro)) fail('quantum qm3-play: fire-100 did not accumulate to 201 粒 (' + ro + ')');
  if (/201 粒/.test(ro)) ok('quantum qm3-play: accumulation 100 -> 101 -> 201 粒');

  /* reset → 0 粒 */
  await clickCtrl('reset');
  ro = await readout();
  if (!/0 粒/.test(ro) || ro.indexOf('OFF') < 0) {
    fail('quantum qm3-play: reset did not return to 0 粒 / OFF (' + ro + ')');
  } else {
    ok('quantum qm3-play: reset -> "' + ro + '"');
  }

  const waitMeaningAdvance = async () => {
    let promptHiddenAfter = false;
    let meaningTitleSeen = false;
    let sliderAfter = NaN;
    const deadline = Date.now() + 4000;
    while (Date.now() < deadline) {
      await sleep(150);
      const st = await page.evaluate(() => {
        const p = document.getElementById('prompt');
        return {
          hidden: p ? p.hidden : true,
          slider: parseFloat(document.getElementById('seekRange').value),
          fills: Array.from(new Set(window.__kgFill || []))
        };
      });
      promptHiddenAfter = st.hidden;
      sliderAfter = st.slider;
      if (st.fills.indexOf('自然は「見られているか」で変わるのか') >= 0) { meaningTitleSeen = true; break; }
    }
    return { promptHiddenAfter, meaningTitleSeen, sliderAfter };
  };
  const meaningStartSec = meaning.startMs / 1000;

  /* #stagePlay → 次ステップ qm3-meaning へ正常遷移 */
  await page.evaluate(() => { window.__kgFill = []; });
  await page.click('#stagePlay');
  await settle(page, 3);
  const advByStage = await waitMeaningAdvance();
  if (!advByStage.promptHiddenAfter) {
    fail('quantum qm3-play: #prompt still shown after #stagePlay');
  } else if (!advByStage.meaningTitleSeen) {
    fail('quantum qm3-play: qm3-meaning canvas title not drawn after #stagePlay');
  } else if (!(isFinite(advByStage.sliderAfter) && advByStage.sliderAfter >= meaningStartSec - 0.3 && advByStage.sliderAfter <= meaningStartSec + 4.0)) {
    fail('quantum qm3-play: #stagePlay did not advance to qm3-meaning timeline (slider=' + advByStage.sliderAfter + 's, expected ~' + meaningStartSec.toFixed(1) + 's)');
  } else {
    ok('quantum qm3-play: #stagePlay advances to qm3-meaning (slider ' + advByStage.sliderAfter + 's)');
  }

  /* 再度待機へ戻し、#continue でも同様に遷移できることを検証 */
  const backToWaiting = await enterQm3Waiting();
  if (!backToWaiting) {
    fail('quantum qm3-play: could not re-enter waiting for #continue check');
    return;
  }
  ok('quantum qm3-play: re-entered waiting for #continue check');

  /* #continue → 次ステップ qm3-meaning へ正常遷移 */
  await page.evaluate(() => { window.__kgFill = []; });
  await page.click('#continue');
  await settle(page, 3);
  const advByContinue = await waitMeaningAdvance();
  const promptHiddenAfter = advByContinue.promptHiddenAfter;
  const meaningTitleSeen = advByContinue.meaningTitleSeen;
  const sliderAfter = advByContinue.sliderAfter;
  if (!promptHiddenAfter) fail('quantum qm3-play: #prompt still shown after #continue');
  if (!meaningTitleSeen) fail('quantum qm3-play: qm3-meaning canvas title not drawn after #continue');
  if (!(isFinite(sliderAfter) && sliderAfter >= meaningStartSec - 0.3 && sliderAfter <= meaningStartSec + 4.0)) {
    fail('quantum qm3-play: did not advance to qm3-meaning timeline (slider=' + sliderAfter + 's, expected ~' + meaningStartSec.toFixed(1) + 's)');
  }
  if (promptHiddenAfter && meaningTitleSeen) {
    ok('quantum qm3-play: #continue advances to qm3-meaning (slider ' + sliderAfter + 's)');
  }
}

async function checkQuantum(browser, baseUrl, errors) {
  console.log('[verify] 量子力学エピソード（全 25 ステップ・同期・体験 UI）');
  const pz = JSON.parse(fs.readFileSync(QUANTUM_PAUSES_JSON, 'utf8'));
  const tl = buildTimeline(pz);
  console.log('[verify] quantum steps=' + tl.steps.length + ' totalMs=' + tl.totalMs);

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });
  wireErrors(page, errors, 'QUANTUM');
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
  const card = await page.$('.unit-card[data-unit="quantum"]');
  if (!card) {
    fail('quantum: unit card not found on desktop page');
    await page.close();
    return;
  }
  await card.click();
  await settle(page, 4);

  /* タイムライン整合（スライダー最大値と TL 合計） */
  const maxSec = await page.evaluate(() => parseFloat(document.getElementById('seekRange').max));
  if (!(Math.abs(maxSec * 1000 - tl.totalMs) <= 3000)) {
    fail('quantum timeline total mismatch: slider max=' + maxSec + 's vs computed=' + (tl.totalMs / 1000) + 's');
  } else {
    ok('quantum timeline total matches (' + (tl.totalMs / 1000).toFixed(1) + 's)');
  }
  const overlayHidden = await page.evaluate(() => {
    const s = document.getElementById('start');
    return { hidden: !s || s.hidden, canvasVisible: !!document.getElementById('stage') };
  });
  if (!overlayHidden.hidden) fail('quantum: start overlay did not hide after selecting episode');
  else ok('quantum: start overlay hides after selection (stage shown)');
  await assertFsButtonReady(page, 'Quantum fs icon');

  /* 全 25 ステップ × 3 時点 */
  console.log('[verify] 量子力学 全 25 ステップ x p=0.06/0.50/0.90');
  let drawnStates = 0;
  const emptyLateQ = [];
  for (const st of tl.steps) {
    for (const p of [0.06, 0.50, 0.90]) {
      const texts = await seekStep(page, tl, st.id, p);
      drawnStates++;
      if (!texts.length) fail('quantum ' + st.id + ' @p=' + p + ': fillText count = 0');
      if (p === 0.90 && !texts.length) emptyLateQ.push(st.id);
    }
  }
  if (!emptyLateQ.length) ok('quantum ' + drawnStates + ' states drawn: no empty canvas at p=0.90');
  else fail('quantum empty at p=0.90: ' + emptyLateQ.join(','));

  /* 重要同期ポイントの自動アサート */
  console.log('[verify] 量子力学 重要同期ポイントの fillText アサート');
  async function qAssertSync(label, id, pBefore, forbidden, pAfter, required) {
    const before = (await seekStep(page, tl, id, pBefore)).join('\n');
    const after = (await seekStep(page, tl, id, pAfter)).join('\n');
    let bad = false;
    for (const f of forbidden) {
      if (before.indexOf(f) >= 0) { fail('quantum ' + label + ': "' + f + '" appears before speech (@p=' + pBefore + ')'); bad = true; }
    }
    for (const r of required) {
      if (after.indexOf(r) < 0) { fail('quantum ' + label + ': "' + r + '" missing after speech (@p=' + pAfter + ')'); bad = true; }
    }
    if (!bad) ok('quantum ' + label + ': pre(' + pBefore + ') hidden -> post(' + pAfter + ') shown');
  }
  async function qAssertAbsent(label, id, p, forbidden) {
    const texts = (await seekStep(page, tl, id, p)).join('\n');
    let bad = false;
    for (const f of forbidden) {
      if (texts.indexOf(f) >= 0) { fail('quantum ' + label + ': "' + f + '" should be hidden @p=' + p); bad = true; }
    }
    if (!bad) ok('quantum ' + label + ': "' + forbidden.join(' / ') + '" hidden @p=' + p);
  }
  await qAssertSync('qm1-shock 2 本の帯？', 'qm1-shock', 0.04, ['2 本の帯？', '干渉縞'], 0.50, ['2 本の帯？']);
  await qAssertSync('qm1-shock 干渉縞', 'qm1-shock', 0.60, ['干渉縞'], 0.92, ['干渉縞']);
  await qAssertSync('qm2-accum 10,000 粒', 'qm2-accum', 0.08, ['10,000 粒', '干渉縞'], 0.50, ['10,000 粒']);
  await qAssertSync('qm2-accum 干渉縞', 'qm2-accum', 0.60, ['干渉縞'], 0.93, ['干渉縞']);
  await qAssertSync('qm3-collapse 左！', 'qm3-collapse', 0.10, ['左！', '右！'], 0.27, ['左！']);
  await qAssertSync('qm3-collapse 右！', 'qm3-collapse', 0.17, ['右！'], 0.30, ['右！']);
  await qAssertSync('qm3-collapse OFF/ON 対比', 'qm3-collapse', 0.80, ['観測 OFF：干渉縞', '観測 ON：2 本の帯'], 0.98, ['観測 OFF：干渉縞', '観測 ON：2 本の帯']);
  await qAssertSync('qm5-question 一般化', 'qm5-question', 0.04, ['電子の「左か右か」だけの話ではない'], 0.15, ['電子の「左か右か」だけの話ではない']);
  await qAssertSync('qm5-question 光の粒', 'qm5-question', 0.18, ['光の粒：透過＋反射'], 0.50, ['光の粒：透過＋反射', '電子の向き：上＋下', '放射性原子：崩壊＋非崩壊']);
  await qAssertSync('qm5-question 原子の集まり', 'qm5-question', 0.60, ['原子の集まり'], 0.95, ['原子の集まり']);
  await qAssertAbsent('qm5-macro デコヒーレンス ネタバレ禁止', 'qm5-macro', 0.50, ['デコヒーレンス']);
  await qAssertAbsent('qm5-macro デコヒーレンス ネタバレ禁止', 'qm5-macro', 0.90, ['デコヒーレンス']);
  await qAssertSync('qm5-macro 大きな世界', 'qm5-macro', 0.80, ['大きな世界では重ね合わせは保てない', 'デコヒーレンス'], 0.90, ['大きな世界では重ね合わせは保てない']);
  await qAssertSync('qm5-macro デコヒーレンス', 'qm5-macro', 0.90, ['デコヒーレンス'], 0.96, ['デコヒーレンス', '環境との衝突による波の乱れ']);
  await qAssertSync('qm6-tech 半導体・レーザー', 'qm6-tech', 0.30, ['半導体トランジスタ', 'レーザー', '医療 MRI'], 0.60, ['半導体トランジスタ', 'レーザー']);
  await qAssertSync('qm6-tech 医療 MRI', 'qm6-tech', 0.65, ['医療 MRI'], 0.75, ['医療 MRI']);
  await qAssertSync('qm6-tech 波としての性質', 'qm6-tech', 0.75, ['電子や光の「波としての性質」を計算して作られた技術'], 0.93, ['電子や光の「波としての性質」を計算して作られた技術']);

  /* 代表フレームの Canvas PNG（1280x720） */
  console.log('[verify] 量子力学 代表 11 フレーム撮影');
  const qFrames = [
    ['qm1-shock', 0.92], ['qm2-accum', 0.93], ['qm3-collapse', 0.98], ['qm4-interact', 0.93],
    ['qm5-question', 0.95], ['qm5-cat', 0.90], ['qm5-decohere', 0.93], ['qm5-macro', 0.96],
    ['qm6-atom', 0.93], ['qm6-tech', 0.93], ['qm7-close', 0.96]
  ];
  const qSaved = [];
  for (const [id, p] of qFrames) {
    const texts = await seekStep(page, tl, id, p);
    if (!texts.length) fail('quantum frame ' + id + ' @p=' + p + ': fillText count = 0');
    await sleep(80);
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
    qSaved.push(outPath);
  }
  ok('saved ' + qSaved.length + ' quantum PNG frames to ' + FRAME_DIR);
  for (const s of qSaved) console.log('  ' + s.replace(/\\/g, '/'));

  /* シーク検証で一時停止したままなので、体験ステップ実操作の前に再生を再開する */
  await resumePlaybackIfPaused(page);

  /* 体験ステップ qm3-play の実操作 */
  await checkQuantumInteractive(page, tl);

  await page.close();
}

async function checkSisyphus(browser, baseUrl, errors) {
  console.log('[verify] シーシュポスの神話エピソード（全 25 ステップ・同期・代表フレーム）');
  const pz = JSON.parse(fs.readFileSync(SISYPHUS_PAUSES_JSON, 'utf8'));
  const tl = buildTimeline(pz);
  console.log('[verify] sisyphus steps=' + tl.steps.length + ' totalMs=' + tl.totalMs);

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });
  wireErrors(page, errors, 'SISYPHUS');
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
  const card = await page.$('.unit-card[data-unit="sisyphus"]');
  if (!card) {
    fail('sisyphus: unit card not found on desktop page');
    await page.close();
    return;
  }
  await card.click();
  await settle(page, 4);

  const maxSec = await page.evaluate(() => parseFloat(document.getElementById('seekRange').max));
  if (!(Math.abs(maxSec * 1000 - tl.totalMs) <= 3000)) {
    fail('sisyphus timeline total mismatch: slider max=' + maxSec + 's vs computed=' + (tl.totalMs / 1000) + 's');
  } else {
    ok('sisyphus timeline total matches (' + (tl.totalMs / 1000).toFixed(1) + 's)');
  }
  await assertFsButtonReady(page, 'Sisyphus fs icon');

  /* 全 25 ステップ × 3 時点 */
  console.log('[verify] シーシュポスの神話 全 25 ステップ x p=0.06/0.50/0.90');
  let drawnStates = 0;
  const emptyLateS = [];
  for (const st of tl.steps) {
    for (const p of [0.06, 0.50, 0.90]) {
      const texts = await seekStep(page, tl, st.id, p);
      drawnStates++;
      if (!texts.length) fail('sisyphus ' + st.id + ' @p=' + p + ': fillText count = 0');
      if (p === 0.90 && !texts.length) emptyLateS.push(st.id);
    }
  }
  if (!emptyLateS.length) ok('sisyphus ' + drawnStates + ' states drawn: no empty canvas at p=0.90');
  else fail('sisyphus empty at p=0.90: ' + emptyLateS.join(','));

  /* 重要同期ポイントの fillText 自動アサート */
  console.log('[verify] シーシュポスの神話 重要同期ポイントの fillText アサート');
  async function sAssertSync(label, id, pBefore, forbidden, pAfter, required) {
    const before = (await seekStep(page, tl, id, pBefore)).join('\n');
    const after = (await seekStep(page, tl, id, pAfter)).join('\n');
    let bad = false;
    for (const f of forbidden) {
      if (before.indexOf(f) >= 0) { fail('sisyphus ' + label + ': "' + f + '" appears before speech (@p=' + pBefore + ')'); bad = true; }
    }
    for (const r of required) {
      if (after.indexOf(r) < 0) { fail('sisyphus ' + label + ': "' + r + '" missing after speech (@p=' + pAfter + ')'); bad = true; }
    }
    if (!bad) ok('sisyphus ' + label + ': pre(' + pBefore + ') hidden -> post(' + pAfter + ') shown');
  }
  async function sAssertAbsent(label, id, p, forbidden) {
    const texts = (await seekStep(page, tl, id, p)).join('\n');
    let bad = false;
    for (const f of forbidden) {
      if (texts.indexOf(f) >= 0) { fail('sisyphus ' + label + ': "' + f + '" should be hidden @p=' + p); bad = true; }
    }
    if (!bad) ok('sisyphus ' + label + ': "' + forbidden.join(' / ') + '" hidden @p=' + p);
  }
  await sAssertSync('sp1-collapse なぜ？/書き割り', 'sp1-collapse', 0.10, ['なぜ？', '書き割り'], 0.78, ['なぜ？', '書き割り']);
  await sAssertSync('sp1-camus 原典引用/書誌', 'sp1-camus', 0.05, ['舞台装置が崩れ落ちることがある', 'Albert Camus'], 0.90, ['舞台装置が崩れ落ちることがある', 'Albert Camus']);
  await sAssertSync('sp1-question 中心命題', 'sp1-question', 0.20, ['生きるに値するか'], 0.94, ['生きるに値するか']);
  await sAssertSync('sp2-word 左→右順序', 'sp2-word', 0.20, ['ふだんの言葉の「不条理」', 'カミュの言う「不条理」'], 0.50, ['ふだんの言葉の「不条理」']);
  await sAssertAbsent('sp2-word 右未描画 @0.50', 'sp2-word', 0.50, ['カミュの言う「不条理」', '≠']);
  await sAssertSync('sp2-word カミュ/≠', 'sp2-word', 0.60, ['カミュの言う「不条理」', '≠'], 0.96, ['カミュの言う「不条理」', '≠']);
  await sAssertSync('sp2-silence 世界の沈黙', 'sp2-silence', 0.20, ['何も答えない'], 0.80, ['何も答えない']);
  await sAssertSync('sp2-relation 緊張関係', 'sp2-relation', 0.50, ['緊張関係 ＝「不条理」'], 0.92, ['緊張関係 ＝「不条理」']);
  await sAssertSync('sp3-kierkegaard 二階', 'sp3-kierkegaard', 0.20, ['二階（最上階）'], 0.92, ['二階（最上階）']);
  await sAssertSync('sp3-leap 飛躍', 'sp3-leap', 0.50, ['飛躍（le saut）'], 0.96, ['飛躍（le saut）']);
  await sAssertSync('sp3-ground 明晰さ', 'sp3-ground', 0.50, ['「明晰さ」'], 0.97, ['「明晰さ」']);
  await sAssertAbsent('sp4-revolt-freedom ②自由未描画 @0.55', 'sp4-revolt-freedom', 0.55, ['② 自由']);
  await sAssertSync('sp4-revolt-freedom ①反抗→②自由', 'sp4-revolt-freedom', 0.25, ['① 反抗', '② 自由'], 0.98, ['① 反抗', '② 自由']);
  await sAssertSync('sp4-passion ③情熱', 'sp4-passion', 0.30, ['③ 情熱'], 0.60, ['③ 情熱']);
  await sAssertSync('sp5-mortal 巨岩登場', 'sp5-mortal', 0.50, ['冥界の闇で待つ、ひとつの巨岩'], 0.99, ['冥界の闇で待つ、ひとつの巨岩']);
  await sAssertSync('sp5-punishment 恐ろしい罰', 'sp5-punishment', 0.50, ['恐ろしい罰はない'], 0.99, ['恐ろしい罰はない']);
  await sAssertSync('sp5-fall 静寂', 'sp5-fall', 0.40, ['荒い息と深い静寂だけ'], 0.92, ['荒い息と深い静寂だけ']);
  await sAssertSync('sp6-return 帰り道', 'sp6-return', 0.50, ['この帰り道'], 0.95, ['この帰り道']);
  await sAssertSync('sp6-conscience 意識の時間', 'sp6-conscience', 0.30, ['意識の時間', 'また最初からだ'], 0.92, ['意識の時間', 'また最初からだ']);
  /* 実音声補正（0.303 / 0.349） */
  await sAssertSync('sp6-hope-trap 実音声補正 0.303', 'sp6-hope-trap', 0.28, ['どこに彼の苦しみがあるだろう'], 0.36, ['どこに彼の苦しみがあるだろう']);
  await sAssertSync('sp6-hope-trap 実音声補正 0.349', 'sp6-hope-trap', 0.33, ['考えてみてください'], 0.42, ['考えてみてください']);
  await sAssertSync('sp6-hope-trap 絶望に砕かれる', 'sp6-hope-trap', 0.60, ['絶望に砕かれる'], 0.96, ['絶望に砕かれる']);
  await sAssertSync('sp6-scorn 乗り越えられない運命', 'sp6-scorn', 0.50, ['乗り越えられない運命などひとつもない'], 0.96, ['乗り越えられない運命などひとつもない']);
  await sAssertSync('sp6-own-rock 彼の岩', 'sp6-own-rock', 0.60, ['彼の岩は、彼自身のものとなるのだ'], 0.97, ['彼の岩は、彼自身のものとなるのだ']);
  await sAssertSync('sp7-grains 鉱物のきらめき', 'sp7-grains', 0.15, ['鉱物のひとつひとつのきらめき'], 0.80, ['鉱物のひとつひとつのきらめき']);
  /* 常駐シーン小見出しのオチ先出し防止（アンチパターン7） */
  await sAssertAbsent('scene3 小見出しオチ語なし', 'sp3-temptation', 0.10, ['飛躍', '明晰さ']);
  await sAssertAbsent('scene6 小見出しオチ語なし', 'sp6-return', 0.10, ['意識', '自分の岩']);
  await sAssertSync('scene3 小見出し固定', 'sp3-temptation', 0.02, [], 0.50, ['キルケゴールとの対決――三階建ての家の問い']);
  await sAssertSync('scene6 小見出し固定', 'sp6-return', 0.02, [], 0.50, ['山を下りる時間――カミュが見つめた帰り道']);
  await sAssertSync('sp7-close 結びの二文', 'sp7-close', 0.10, ['頂上へと向かう闘い', '幸福なのだと想像しなければならない'], 0.85, ['頂上へと向かう闘い', '幸福なのだと想像しなければならない']);

  /* 代表フレーム PNG（1280x720） */
  console.log('[verify] シーシュポスの神話 代表フレーム撮影');
  const sFrames = [
    ['sp1-rhythm', 0.85], ['sp1-collapse', 0.80], ['sp1-camus', 0.90], ['sp1-question', 0.94],
    ['sp2-word', 0.95], ['sp2-silence', 0.92], ['sp2-relation', 0.92],
    ['sp3-temptation', 0.94], ['sp3-kierkegaard', 0.92], ['sp3-leap', 0.95], ['sp3-ground', 0.97],
    ['sp4-doubt', 0.94], ['sp4-revolt-freedom', 0.98], ['sp4-passion', 0.70], ['sp4-passion', 0.96],
    ['sp5-mortal', 0.58], ['sp5-punishment', 0.97], ['sp5-climb', 0.88], ['sp5-fall', 0.90],
    ['sp6-return', 0.94], ['sp6-conscience', 0.92], ['sp6-hope-trap', 0.95], ['sp6-scorn', 0.95], ['sp6-own-rock', 0.96],
    ['sp7-grains', 0.88], ['sp7-close', 0.90]
  ];
  const sSaved = [];
  for (let i = 0; i < sFrames.length; i++) {
    const [id, p] = sFrames[i];
    const texts = await seekStep(page, tl, id, p);
    if (!texts.length) fail('sisyphus frame ' + id + ' @p=' + p + ': fillText count = 0');
    await sleep(60);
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
    const suffix = (id === 'sp4-passion' && p > 0.85) ? '-end' : '';
    const outPath = path.join(FRAME_DIR, id + suffix + '.png');
    fs.writeFileSync(outPath, Buffer.from(b64, 'base64'));
    sSaved.push(outPath);
  }
  ok('saved ' + sSaved.length + ' sisyphus PNG frames to ' + FRAME_DIR);
  for (const s of sSaved) console.log('  ' + s.replace(/\\/g, '/'));
  await page.close();
}

async function checkRatePersistence(browser, baseUrl, errors, tl) {
  console.log('[verify] 再生速度の維持（倍速・ステップ自動遷移・シーク・長押し一時 2.0x）');
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });
  wireErrors(page, errors, 'RATE');
  await page.evaluateOnNewDocument(() => {
    window.__kgAudios = [];
    const OrigAudio = window.Audio;
    function CapturedAudio() {
      const a = new OrigAudio(...Array.from(arguments));
      try { window.__kgAudios.push(a); } catch (e) {}
      return a;
    }
    CapturedAudio.prototype = OrigAudio.prototype;
    window.Audio = CapturedAudio;
  });

  const readRate = () => page.evaluate(() => {
    const list = window.__kgAudios || [];
    let a = null;
    for (const el of list) {
      if (el && el.hasAttribute && el.hasAttribute('data-src')) { a = el; break; }
    }
    if (!a) a = list[0] || null;
    const btn = document.getElementById('rateBtn');
    const sl = document.getElementById('seekRange');
    return {
      found: !!a,
      src: a ? (a.getAttribute('data-src') || a.currentSrc || '') : '',
      playbackRate: a ? a.playbackRate : NaN,
      defaultPlaybackRate: a ? a.defaultPlaybackRate : NaN,
      paused: a ? a.paused : true,
      readyState: a ? a.readyState : 0,
      currentTime: a ? a.currentTime : 0,
      seekSec: sl ? parseFloat(sl.value) : NaN,
      btnText: btn ? btn.textContent : '',
      btnHidden: btn ? btn.hidden : true
    };
  });

  function assertRate(st, expected, label) {
    if (!st || !st.found) { fail(label + ': narrationAudio not captured'); return false; }
    const pr = st.playbackRate;
    const dr = st.defaultPlaybackRate;
    if (Math.abs(pr - expected) > 0.02) {
      fail(label + ': playbackRate=' + pr + ' expected ' + expected);
      return false;
    }
    if (Math.abs(dr - expected) > 0.02) {
      fail(label + ': defaultPlaybackRate=' + dr + ' expected ' + expected);
      return false;
    }
    return true;
  }

  async function waitPlaying(minTime) {
    let st = null;
    for (let i = 0; i < 100; i++) {
      await sleep(100);
      st = await readRate();
      if (st.found && !st.paused && st.readyState >= 2 && st.currentTime > (minTime || 0.02)) return st;
    }
    return st;
  }

  async function clickRateBtn() {
    await page.evaluate(() => {
      const b = document.getElementById('rateBtn');
      if (b) b.click();
    });
    await settle(page, 2);
  }

  try {
    await page.goto(baseUrl, { waitUntil: 'networkidle2' });
    await settle(page, 3);
    const card = await page.$('.unit-card[data-unit="kierkegaard"]');
    if (!card) { fail('rate: unit card not found on desktop page'); return; }
    await card.click();
    await settle(page, 4);

    /* 1) 再生開始後に #rateBtn で 1.5x へ変更 */
    await setPlayButtonState(page, true);
    let st = await waitPlaying(0.05);
    if (!st || !st.found || st.paused) {
      fail('rate: narration audio did not start playing');
      return;
    }
    await clickRateBtn(); /* 1.0 -> 1.25 */
    await clickRateBtn(); /* 1.25 -> 1.5 */
    st = await readRate();
    if (st.btnText.replace(/\s/g, '') !== '1.5x') fail('rate: #rateBtn label=' + st.btnText + ' expected 1.5x');
    if (assertRate(st, 1.5, 'rate: after 1.5x click')) {
      ok('rate: after #rateBtn click -> playbackRate/defaultPlaybackRate = 1.5 (' + st.btnText + ')');
    }

    /* 2) ステップ末尾付近へシーク→自動で次ステップへ遷移（src 切替 + load + play）後も倍速維持 */
    let pairIdx = 0;
    for (let i = 0; i + 1 < tl.steps.length; i++) {
      if (tl.steps[i].audioMs > 0 && tl.steps[i + 1].audioMs > 0) { pairIdx = i; break; }
    }
    const curSt = tl.steps[pairIdx];
    const nextSt = tl.steps[pairIdx + 1];
    const before = await readRate();
    const nearEndMs = curSt.startMs + curSt.slotMs - 600;
    await setPlayButtonState(page, true);
    await page.evaluate((sec) => {
      const sl = document.getElementById('seekRange');
      sl.value = String(sec);
      sl.dispatchEvent(new Event('input', { bubbles: true }));
      sl.dispatchEvent(new Event('change', { bubbles: true }));
    }, nearEndMs / 1000);
    let trans = null;
    for (let i = 0; i < 120; i++) {
      await sleep(100);
      st = await readRate();
      if (st.found && st.src && st.src !== before.src &&
          st.seekSec >= nextSt.startMs / 1000 - 0.05 &&
          !st.paused && st.readyState >= 2 && st.currentTime > 0.02) {
        trans = st;
        break;
      }
    }
    if (!trans) {
      const last = await readRate();
      fail('rate: auto step transition with src switch not observed (src=' + last.src + ' seekSec=' + last.seekSec + ' nextStart=' + (nextSt.startMs / 1000) + ')');
    } else {
      await sleep(180);
      await settle(page, 2);
      st = await readRate();
      if (st.btnText.replace(/\s/g, '') !== '1.5x') fail('rate: label after auto transition=' + st.btnText + ' expected 1.5x');
      if (assertRate(st, 1.5, 'rate: after auto transition')) {
        ok('rate: after auto transition to next mp3 (' + nextSt.id + ') -> 1.5x kept (playbackRate=' + st.playbackRate.toFixed(2) + ', defaultPlaybackRate=' + st.defaultPlaybackRate.toFixed(2) + ')');
      }
    }

    /* 3) 別ステップへのシーク（src 切替）→ 一時停止→再開後も倍速維持 */
    const other = tl.byId['kg2-mirror'];
    if (!other) {
      fail('rate: step kg2-mirror not found in timeline');
    } else {
      await setPlayButtonState(page, true);
      const beforeSeek = await readRate();
      const targetMs = other.startMs + other.slotMs * 0.40;
      await page.evaluate((sec) => {
        const sl = document.getElementById('seekRange');
        sl.value = String(sec);
        sl.dispatchEvent(new Event('input', { bubbles: true }));
        sl.dispatchEvent(new Event('change', { bubbles: true }));
      }, targetMs / 1000);
      let seeked = null;
      for (let i = 0; i < 100; i++) {
        await sleep(100);
        st = await readRate();
        if (st.found && st.src && st.src !== beforeSeek.src &&
            st.seekSec >= other.startMs / 1000 &&
            !st.paused && st.readyState >= 2 && st.currentTime > 0.02) {
          seeked = st;
          break;
        }
      }
      if (!seeked) {
        fail('rate: seek with src switch not observed');
      } else {
        await sleep(150);
        st = await readRate();
        if (assertRate(st, 1.5, 'rate: after seek to ' + other.id)) {
          ok('rate: after seek to ' + other.id + ' -> 1.5x kept');
        }
      }

      await setPlayButtonState(page, false);
      await settle(page, 2);
      await setPlayButtonState(page, true);
      st = await waitPlaying(0.02);
      await settle(page, 2);
      st = await readRate();
      if (assertRate(st, 1.5, 'rate: after pause/resume')) {
        ok('rate: after pause/resume -> 1.5x kept');
      }
    }

    /* 4) 1.0x に戻し、長押し一時 2.0x と復帰（defaultPlaybackRate も追従） */
    await clickRateBtn(); /* 1.5 -> 0.75 */
    await clickRateBtn(); /* 0.75 -> 1.0 */
    st = await readRate();
    if (st.btnText.replace(/\s/g, '') !== '1.0x') fail('rate: label after reset=' + st.btnText + ' expected 1.0x');
    if (assertRate(st, 1.0, 'rate: reset to 1.0x')) ok('rate: reset to 1.0x -> playbackRate/defaultPlaybackRate = 1.0');

    await page.evaluate(() => {
      const b = document.getElementById('rateBtn');
      if (b) b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, button: 0, pointerType: 'touch' }));
    });
    await sleep(520);
    await settle(page, 2);
    st = await readRate();
    if (st.btnText.replace(/\s/g, '') !== '1.0x') fail('rate: temp hold changed label to ' + st.btnText);
    if (assertRate(st, 2.0, 'rate: long-press temp 2.0x')) ok('rate: long-press hold -> temp 2.0x on both rates (label stays 1.0x)');

    await page.evaluate(() => {
      const b = document.getElementById('rateBtn');
      if (b) b.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, cancelable: true, button: 0, pointerType: 'touch' }));
    });
    await settle(page, 3);
    st = await readRate();
    if (assertRate(st, 1.0, 'rate: release temp -> back to 1.0x')) ok('rate: release long-press -> back to 1.0x on both rates');
    if (st.btnText.replace(/\s/g, '') !== '1.0x') fail('rate: label after temp release=' + st.btnText + ' expected 1.0x');
  } finally {
    await page.close();
  }
}

async function fsState(page) {
  return page.evaluate(() => {
    const btn = document.getElementById('stageFsBtn');
    const icon = document.getElementById('stageFsIcon');
    const p = icon ? icon.querySelector('path') : null;
    const br = btn ? btn.getBoundingClientRect() : null;
    let hit = false;
    if (btn && br && br.width > 0 && br.height > 0) {
      const cx = br.left + br.width / 2;
      const cy = br.top + br.height / 2;
      const el = document.elementFromPoint(cx, cy);
      hit = !!(el && (el === btn || btn.contains(el)));
    }
    const cs = btn ? getComputedStyle(btn) : null;
    const endEl = document.getElementById('end');
    const startEl = document.getElementById('start');
    return {
      isFs: document.body.classList.contains('is-fs'),
      aria: btn ? btn.getAttribute('aria-label') : '',
      icon: p ? (p.getAttribute('d') || '') : '',
      hidden: btn ? !!btn.hidden : true,
      visible: !!(btn && br && br.width > 0 && br.height > 0 && cs && cs.display !== 'none' && cs.visibility !== 'hidden'),
      hit,
      cx: br ? br.left + br.width / 2 : 0,
      cy: br ? br.top + br.height / 2 : 0,
      overflowX: Math.max(0, document.documentElement.scrollWidth - window.innerWidth),
      overlayEndShown: !!(endEl && !endEl.hidden),
      startShown: !!(startEl && !startEl.hidden),
      nativeFs: !!(document.fullscreenElement || document.webkitFullscreenElement)
    };
  });
}

async function touchTapWithDrift(page, x, y, driftX, driftY) {
  const client = await page.createCDPSession();
  try {
    await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y, id: 1, radiusX: 2, radiusY: 2, force: 1 }] });
    await sleep(30);
    if (driftX || driftY) {
      await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + driftX, y: y + driftY, id: 1, radiusX: 2, radiusY: 2, force: 1 }] });
      await sleep(30);
    }
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  } finally {
    try { await client.detach(); } catch (e) { /* noop */ }
  }
  await sleep(120);
}

async function checkStageFsToggle(browser, baseUrl, errors) {
  console.log('[verify] #stageFsBtn トグル検証（PC / モバイル / ended / 単元復帰）');

  /* ---- PC 1280x800 ---- */
  const pc = await browser.newPage();
  await pc.setViewport({ width: 1280, height: 800 });
  wireErrors(pc, errors, 'FS-PC');
  await pc.goto(baseUrl, { waitUntil: 'networkidle2' });
  await settle(pc, 3);
  await pc.click('.unit-card[data-unit="kierkegaard"]');
  await settle(pc, 4);
  await sleep(120);

  const p0 = await fsState(pc);
  if (!p0.visible || p0.hidden) fail('FS-PC: #stageFsBtn not visible in normal playback (' + JSON.stringify(p0) + ')');
  if (p0.isFs) fail('FS-PC: body.is-fs already set before click');
  if (p0.aria !== '全画面表示') fail('FS-PC: initial aria-label unexpected: ' + p0.aria);
  if (p0.overflowX !== 0) fail('FS-PC: horizontal overflow before fs (' + p0.overflowX + ')');
  if (!p0.hit) fail('FS-PC: #stageFsBtn not topmost hit target before fs');
  const iconEnter = p0.icon;

  /* 1 回目: 通常 → 全画面 → 即解除 */
  await pc.click('#stageFsBtn');
  const p1 = await fsState(pc);
  if (!p1.isFs) fail('FS-PC: click 1 did not enter fullscreen (body.is-fs false)');
  if (p1.aria !== '全画面を終了') fail('FS-PC: click 1 aria-label not synced: ' + p1.aria);
  if (p1.icon === iconEnter) fail('FS-PC: click 1 icon not swapped');
  if (p1.overflowX !== 0) fail('FS-PC: horizontal overflow in fs (' + p1.overflowX + ')');
  if (!p1.hit) fail('FS-PC: #stageFsBtn not topmost hit target in fs');
  await pc.click('#stageFsBtn');
  const p2 = await fsState(pc);
  if (p2.isFs) fail('FS-PC: click 2 did not exit fullscreen');
  if (p2.aria !== '全画面表示') fail('FS-PC: click 2 aria-label not synced: ' + p2.aria);
  if (p2.icon !== iconEnter) fail('FS-PC: click 2 icon not restored');
  if (!p2.hit) fail('FS-PC: #stageFsBtn not topmost hit target after exit');

  /* 2 回目: 再進入 → 解除 */
  await pc.click('#stageFsBtn');
  const p3 = await fsState(pc);
  if (!p3.isFs) fail('FS-PC: re-enter click 3 failed');
  await pc.click('#stageFsBtn');
  const p4 = await fsState(pc);
  if (p4.isFs) fail('FS-PC: exit click 4 failed');
  if (p1.isFs && p1.aria === '全画面を終了' && !p2.isFs && p3.isFs && !p4.isFs &&
      p4.aria === '全画面表示' && p4.icon === iconEnter && p4.hit) {
    ok('FS-PC: #stageFsBtn toggles reliably (normal→fs→exit→fs→exit)');
  }

  /* 全画面中に returnToUnits → 自動解除 */
  await pc.click('#stageFsBtn');
  await sleep(60);
  const r0 = await fsState(pc);
  if (!r0.isFs) fail('FS-PC: enter before returnToUnits failed');
  await pc.evaluate(() => { const b = document.getElementById('backToUnits'); if (b) b.click(); });
  await settle(pc, 2);
  await sleep(200);
  const r1 = await fsState(pc);
  if (r1.isFs) fail('FS-PC: returnToUnits did not exit fullscreen (body.is-fs remains)');
  if (r1.nativeFs) fail('FS-PC: returnToUnits left native fullscreen active');
  if (!r1.startShown) fail('FS-PC: returnToUnits did not show start overlay');
  if (!r1.hidden) fail('FS-PC: #stageFsBtn should be hidden on unit select');
  if (r1.aria !== '全画面表示') fail('FS-PC: aria-label not reset after returnToUnits: ' + r1.aria);
  if (!r1.isFs && !r1.nativeFs && r1.startShown && r1.hidden) {
    ok('FS-PC: returnToUnits exits fullscreen and restores unit select');
  }

  /* ended 中: 全画面中でも解除ボタンを維持・解除可能 */
  await pc.click('.unit-card[data-unit="kierkegaard"]');
  await settle(pc, 4);
  await sleep(80);
  await pc.click('#stageFsBtn');
  await sleep(60);
  const e0 = await fsState(pc);
  if (!e0.isFs) fail('FS-PC: enter before ended test failed');
  await pc.evaluate(() => {
    const sl = document.getElementById('seekRange');
    sl.value = sl.max;
    sl.dispatchEvent(new Event('input', { bubbles: true }));
    sl.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await sleep(500);
  await settle(pc, 3);
  await sleep(150);
  const e1 = await fsState(pc);
  if (!e1.overlayEndShown) fail('FS-PC: ended overlay not shown after seeking to end');
  if (!e1.isFs) fail('FS-PC: ended while fs cleared body.is-fs');
  if (e1.hidden) fail('FS-PC: #stageFsBtn hidden during ended while fullscreen');
  if (!e1.hit) fail('FS-PC: #stageFsBtn not topmost hit target during ended overlay');
  if (e1.aria !== '全画面を終了') fail('FS-PC: aria-label during ended fs unexpected: ' + e1.aria);
  if (e1.overlayEndShown && e1.isFs && !e1.hidden && e1.hit) {
    ok('FS-PC: #stageFsBtn remains visible/hittable on ended overlay while fullscreen');
  }
  await pc.click('#stageFsBtn');
  const e2 = await fsState(pc);
  if (e2.isFs) fail('FS-PC: could not exit fullscreen during ended overlay');
  if (!e2.hidden) fail('FS-PC: #stageFsBtn should hide after exiting fullscreen on ended');
  if (e2.overlayEndShown && !e2.isFs && e2.hidden) ok('FS-PC: exits fullscreen from ended overlay');
  await pc.close();

  /* ---- Mobile 390x844 hasTouch ---- */
  const mob = await browser.newPage();
  await mob.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  wireErrors(mob, errors, 'FS-MOBILE');
  await mob.goto(baseUrl, { waitUntil: 'networkidle2' });
  await settle(mob, 3);
  const cardRect = await mob.evaluate(() => {
    const c = document.querySelector('.unit-card[data-unit="kierkegaard"]');
    if (!c) return null;
    try { c.scrollIntoView({ block: 'center' }); } catch (e) { /* noop */ }
    const b = c.getBoundingClientRect();
    return { x: b.left + b.width / 2, y: b.top + b.height / 2 };
  });
  if (!cardRect) fail('FS-MOBILE: unit card not found');
  else await mob.touchscreen.tap(cardRect.x, cardRect.y);
  await settle(mob, 4);
  await mob.evaluate(() => document.getElementById('stageBox').scrollIntoView({ block: 'center' }));
  await settle(mob, 2);
  await sleep(120);

  const m0 = await fsState(mob);
  if (!m0.visible || m0.hidden) fail('FS-MOBILE: #stageFsBtn not visible before tap (' + JSON.stringify(m0) + ')');
  if (m0.isFs) fail('FS-MOBILE: body.is-fs already set before tap');
  if (m0.aria !== '全画面表示') fail('FS-MOBILE: initial aria-label unexpected: ' + m0.aria);
  if (m0.overflowX !== 0) fail('FS-MOBILE: horizontal overflow before fs (' + m0.overflowX + ')');
  if (!m0.hit) fail('FS-MOBILE: #stageFsBtn not topmost hit target before tap');

  /* タップ（指ブレ 8px を含む）: 通常 → 全画面 → 解除 */
  await touchTapWithDrift(mob, m0.cx, m0.cy, 8, 0);
  const m1 = await fsState(mob);
  if (!m1.isFs) fail('FS-MOBILE: tap with 8px drift did not enter fullscreen');
  if (m1.aria !== '全画面を終了') fail('FS-MOBILE: enter aria-label not synced: ' + m1.aria);
  if (m1.overflowX !== 0) fail('FS-MOBILE: horizontal overflow in fs (' + m1.overflowX + ')');
  if (!m1.hit) fail('FS-MOBILE: #stageFsBtn not topmost hit target in fs');
  await touchTapWithDrift(mob, m1.cx, m1.cy, -8, 0);
  const m2 = await fsState(mob);
  if (m2.isFs) fail('FS-MOBILE: tap with drift did not exit fullscreen');
  if (m2.aria !== '全画面表示') fail('FS-MOBILE: exit aria-label not synced: ' + m2.aria);
  if (m2.overflowX !== 0) fail('FS-MOBILE: horizontal overflow after exit (' + m2.overflowX + ')');
  if (!m2.hit) fail('FS-MOBILE: #stageFsBtn not topmost hit target after exit');

  /* 2 回目（ブレなしの素タップ）: 再進入 → 解除 */
  await touchTapWithDrift(mob, m2.cx, m2.cy, 0, 0);
  const m3 = await fsState(mob);
  if (!m3.isFs) fail('FS-MOBILE: plain tap did not re-enter fullscreen');
  await touchTapWithDrift(mob, m3.cx, m3.cy, 0, 0);
  const m4 = await fsState(mob);
  if (m4.isFs) fail('FS-MOBILE: plain tap did not exit fullscreen');
  if (m1.isFs && !m2.isFs && m3.isFs && !m4.isFs && m1.hit && m2.hit && m0.hit &&
      m0.overflowX === 0 && m1.overflowX === 0 && m2.overflowX === 0) {
    ok('FS-MOBILE: #stageFsBtn responds to touch (normal→fs→exit→fs→exit), topmost hit & overflowX=0');
  }

  /* 全画面中に returnToUnits → 自動解除 */
  await touchTapWithDrift(mob, m4.cx, m4.cy, 0, 0);
  const mr0 = await fsState(mob);
  if (!mr0.isFs) fail('FS-MOBILE: enter before returnToUnits failed');
  await mob.evaluate(() => { const b = document.getElementById('backToUnits'); if (b) b.click(); });
  await settle(mob, 2);
  await sleep(200);
  const mr1 = await fsState(mob);
  if (mr1.isFs) fail('FS-MOBILE: returnToUnits did not exit fullscreen');
  if (mr1.nativeFs) fail('FS-MOBILE: returnToUnits left native fullscreen active');
  if (!mr1.startShown) fail('FS-MOBILE: returnToUnits did not show start overlay');
  if (!mr1.isFs && !mr1.nativeFs && mr1.startShown) ok('FS-MOBILE: returnToUnits exits fullscreen');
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
    await checkStageFsToggle(browser, baseUrl, errors);
    await checkScriptView(browser, baseUrl, errors, tl);
    await checkQuantum(browser, baseUrl, errors);
    await checkSisyphus(browser, baseUrl, errors);
    await checkScriptViewSisyphus(browser, baseUrl, errors);
    await checkRatePersistence(browser, baseUrl, errors, tl);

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
