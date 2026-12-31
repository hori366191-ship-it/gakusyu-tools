#!/usr/bin/env node
'use strict';

/**
 * app17 ゲート 2: 三者対照レビューシート生成（オフライン単体 HTML）
 *
 * 正本: docs/app17-字源品質基準と再設計.md 第 3 章（ゲート 2）
 * 1 字 = 1 行の横並びカード:
 *   1. 基本・検品バッジ列（漢字・学年・六書・読み・原形絵情報・ゲート 1 自動検査アラート）
 *   2. 解説・学説・歴史ジャンプ列（memo / memoParts / components / ? 補足 / 主流学説メモ / 歴史ジャンプ区分）
 *   3. 視覚 3 コマ横並び列（① 原形絵 / ② 直後の古文字 / ③ 現代漢字）＋中間古文字の小コマ
 *
 * 使い方:
 *   node scripts/app17/build-review-sheet.cjs --grade=1
 *   node scripts/app17/build-review-sheet.cjs --chars=四,年,学,左,木 --out scripts/app17/.cache/review-sample.html
 *   node scripts/app17/build-review-sheet.cjs --grade=1 --out scripts/app17/.cache/review-sheet-grade1.html
 *
 * 出力先省略時: scripts/app17/.cache/review-sheet-grade<N>.html（--grade 無しは review-sheet.html）
 */
const fs = require('fs');
const path = require('path');
const {
  checkEtymologyQuality,
  getApp17Context,
  getV2Item,
  getAncientGlyph,
  getHistoryJump,
  getStagePlan,
  getOriginNote,
  getOriginNoteText,
  collectStrings,
  memoPartsToText,
  normalizeGrades,
  normalizeChars,
} = require('./check-etymology-quality.cjs');

const LEDGER_PATH = path.join(__dirname, 'etymology-ledger.json');

const JUMP_KIND_LABELS = {
  replace: '③ 別字交代',
  erode: '① 隷変',
  simplify: '② 旧字→新字体',
  add: '④ 部品後付け',
};

function esc(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function num(v, fallback) {
  const n = Number(v);
  return Number.isFinite(n) ? n : (fallback == null ? 0 : fallback);
}

function loadLedger() {
  try {
    if (!fs.existsSync(LEDGER_PATH)) return null;
    return JSON.parse(fs.readFileSync(LEDGER_PATH, 'utf8'));
  } catch (err) {
    return null;
  }
}

function ledgerTextFor(ledger, char) {
  if (!ledger) return '';
  let entry = null;
  if (Array.isArray(ledger)) {
    entry = ledger.find((e) => e && e.char === char) || null;
  } else if (typeof ledger === 'object') {
    if (Object.prototype.hasOwnProperty.call(ledger, char)) entry = ledger[char];
    else if (ledger.chars && Object.prototype.hasOwnProperty.call(ledger.chars, char)) entry = ledger.chars[char];
  }
  if (!entry) return '';
  if (typeof entry === 'string') return entry.trim();
  return collectStrings(entry, [], 0).join(' / ').trim();
}

function resolveOriginPart(win, part) {
  if (typeof part !== 'string' || !part) return null;
  const engine = win.APP17V2Engine;
  if (engine && typeof engine.resolvePartMarkup === 'function') {
    try {
      const m = engine.resolvePartMarkup(part);
      if (typeof m === 'string' && m.trim()) return { markup: m, viewBox: '0 0 200 200' };
    } catch (err) { /* fall through */ }
  }
  const rad = win.APP17_V2_RADICALS || {};
  if (typeof rad[part] === 'string' && rad[part].trim()) {
    return { markup: rad[part], viewBox: '0 0 200 200' };
  }
  return null;
}

function renderOriginSvg(win, v2) {
  if (v2 && typeof v2.illustrationSvg === 'string' && v2.illustrationSvg.trim()) {
    return '<svg class="rv-svg" viewBox="0 0 200 200" overflow="hidden" role="img" aria-label="原形絵">' +
      v2.illustrationSvg + '</svg>';
  }
  if (v2 && Array.isArray(v2.illustrationParts) && v2.illustrationParts.length > 0) {
    const r2 = (v) => Math.round(v * 100) / 100;
    const r3 = (v) => Math.round(v * 1000) / 1000;
    const inner = v2.illustrationParts.map((spec) => {
      if (!spec || typeof spec !== 'object') return '';
      const part = resolveOriginPart(win, spec.part);
      if (!part) return '';
      const b = spec.box || {};
      const x = num(b.x, 0), y = num(b.y, 0), w = num(b.w, 0), h = num(b.h, 0);
      if (!(w > 0 && h > 0)) return '';
      const nested = '<svg x="' + r2(x) + '" y="' + r2(y) + '" width="' + r2(w) + '" height="' + r2(h) +
        '" viewBox="' + esc(part.viewBox) + '" preserveAspectRatio="' +
        esc(spec.preserveAspectRatio || 'xMidYMid meet') + '" overflow="hidden">' + part.markup + '</svg>';
      const rot = Number(spec.rotate);
      const hasRot = Number.isFinite(rot) && rot !== 0;
      const flipX = Boolean(spec.flipX);
      if (hasRot || flipX) {
        const cx = x + w / 2;
        const cy = y + h / 2;
        let tr = 'translate(' + r3(cx) + ' ' + r3(cy) + ')';
        if (hasRot) tr += ' rotate(' + r3(rot) + ')';
        if (flipX) tr += ' scale(-1 1)';
        tr += ' translate(' + r3(-cx) + ' ' + r3(-cy) + ')';
        return '<g data-part="' + esc(spec.part) + '" transform="' + tr + '">' + nested + '</g>';
      }
      return nested;
    }).join('');
    if (inner) {
      return '<svg class="rv-svg" viewBox="0 0 200 200" overflow="hidden" role="img" aria-label="原形絵（パーツ合成）">' +
        inner + '</svg>';
    }
  }
  return '<div class="rv-missing">原形絵なし</div>';
}

function parseSimpleViewBox(vbStr) {
  const parts = String(vbStr || '0 0 300 300').trim().split(/[\s,]+/).map(Number);
  if (parts.length === 4 && parts.every(Number.isFinite) && parts[2] > 0 && parts[3] > 0) {
    return { x: parts[0], y: parts[1], w: parts[2], h: parts[3] };
  }
  return { x: 0, y: 0, w: 300, h: 300 };
}

function computeReviewCompositePlacement(part, source, box) {
  const bx = box.x, by = box.y, bw = box.w, bh = box.h;
  const glyphViewBox = (source && source.viewBox) || '0 0 300 300';
  const hasClip = Boolean(part && part.clipRect && typeof part.clipRect === 'object');
  if (!hasClip && source && Array.isArray(source.inkBox) && source.inkBox.length === 4) {
    let ix = Number(source.inkBox[0]);
    let iy = Number(source.inkBox[1]);
    let iw = Number(source.inkBox[2]);
    let ih = Number(source.inkBox[3]);
    if ([ix, iy, iw, ih].every(Number.isFinite) && iw > 0 && ih > 0) {
      const vb = parseSimpleViewBox(glyphViewBox);
      const x0 = Math.max(vb.x, ix), y0 = Math.max(vb.y, iy);
      const x1 = Math.min(vb.x + vb.w, ix + iw), y1 = Math.min(vb.y + vb.h, iy + ih);
      if (x1 - x0 > 0.05 && y1 - y0 > 0.05) { ix = x0; iy = y0; iw = x1 - x0; ih = y1 - y0; }
      const r2 = (v) => Math.round(v * 100) / 100;
      const tightViewBox = r2(ix) + ' ' + r2(iy) + ' ' + r2(iw) + ' ' + r2(ih);
      if (part && part.preserveAspectRatio === 'none') {
        return { x: bx, y: by, w: bw, h: bh, viewBox: tightViewBox, preserveAspectRatio: 'none' };
      }
      const maxStretch = 2.0;
      const inkAspect = iw / ih;
      let ew, eh;
      if (inkAspect > bw / bh) {
        ew = bw;
        const h0 = bw / inkAspect;
        eh = h0 * Math.min(bh / Math.max(1e-6, h0), maxStretch);
      } else {
        eh = bh;
        const w0 = bh * inkAspect;
        ew = w0 * Math.min(bw / Math.max(1e-6, w0), maxStretch);
      }
      return {
        x: r2(bx + (bw - ew) / 2),
        y: r2(by + (bh - eh) / 2),
        w: r2(ew),
        h: r2(eh),
        viewBox: tightViewBox,
        preserveAspectRatio: 'none',
      };
    }
  }
  return {
    x: bx,
    y: by,
    w: bw,
    h: bh,
    viewBox: glyphViewBox,
    preserveAspectRatio: (part && part.preserveAspectRatio) || 'none',
  };
}

function renderCompositeMarkup(win, parts, outerViewBox) {
  const glyphs = win.APP17_V2_ANCIENT_GLYPHS || {};
  const rad = win.APP17_V2_RADICALS || {};
  const inner = parts.map((p) => {
    if (!p || typeof p !== 'object') return '';
    const ref = p.glyphRef || p.part || p.glyph;
    if (!ref) return '';
    let source = null;
    let markup = '';
    let vb = '0 0 300 300';
    const g = glyphs[ref];
    if (g) {
      // engine.js の resolveGlyphPartSource と同じ仕様で eraIndex を解決する
      if (Number.isInteger(p.eraIndex)) {
        source = (Array.isArray(g.eras) && g.eras[p.eraIndex]) ? g.eras[p.eraIndex] : null;
      } else {
        source = g;
      }
    }
    if (source && typeof source.markup === 'string' && source.markup.trim()) {
      markup = source.markup;
      vb = source.viewBox || '0 0 300 300';
    } else if (!Number.isInteger(p.eraIndex) && typeof rad[ref] === 'string' && rad[ref].trim()) {
      markup = rad[ref];
      vb = '0 0 200 200';
    } else if (!Number.isInteger(p.eraIndex)) {
      const engine = win.APP17V2Engine;
      if (engine && typeof engine.resolvePartMarkup === 'function') {
        try {
          const m = engine.resolvePartMarkup(ref);
          if (typeof m === 'string' && m.trim()) { markup = m; vb = '0 0 200 200'; }
        } catch (err) { /* skip */ }
      }
    }
    if (!markup) return '';
    const b = p.box || {};
    const x = num(b.x, 0), y = num(b.y, 0), w = num(b.w, 0), h = num(b.h, 0);
    if (!(w > 0 && h > 0)) return '';
    const pl = computeReviewCompositePlacement(p, source || { viewBox: vb }, { x, y, w, h });
    return '<svg x="' + pl.x + '" y="' + pl.y + '" width="' + pl.w + '" height="' + pl.h +
      '" viewBox="' + esc(pl.viewBox) + '" preserveAspectRatio="' + esc(pl.preserveAspectRatio) + '">' + markup + '</svg>';
  }).join('');
  if (!inner) return '<div class="rv-missing">古文字なし</div>';
  return '<svg class="rv-svg rv-svg--ancient" viewBox="' + esc(outerViewBox || '0 0 200 200') +
    '" style="color:#1f1a15" role="img" aria-label="古文字"><g color="#1f1a15">' + inner + '</g></svg>';
}

function renderStageItemSvg(win, planItem) {
  if (!planItem || typeof planItem !== 'object') return '<div class="rv-missing">古文字なし</div>';
  const era = planItem.era || {};
  const glyph = planItem.glyph || {};
  const markup = (typeof glyph.markup === 'string' && glyph.markup.trim())
    ? glyph.markup
    : (typeof era.markup === 'string' ? era.markup : '');
  const viewBox = glyph.viewBox || era.viewBox || '0 0 300 300';
  if (markup && markup.trim()) {
    return '<svg class="rv-svg rv-svg--ancient" viewBox="' + esc(viewBox) +
      '" style="color:#1f1a15" role="img" aria-label="古文字"><g color="#1f1a15">' +
      markup + '</g></svg>';
  }
  const parts = (Array.isArray(glyph.parts) && glyph.parts) ||
    (Array.isArray(era.parts) && era.parts) ||
    (Array.isArray(glyph.compositeParts) && glyph.compositeParts) ||
    (Array.isArray(era.compositeParts) && era.compositeParts) ||
    (Array.isArray(planItem.composite) && planItem.composite) || null;
  if (parts && parts.length) {
    return renderCompositeMarkup(win, parts, glyph.viewBox || era.viewBox || '0 0 200 200');
  }
  return '<div class="rv-missing">古文字なし</div>';
}

function renderKanjiSvg(item) {
  const strokes = Array.isArray(item && item.strokes) ? item.strokes : [];
  const paths = [];
  for (const s of strokes) {
    if (!s || !Array.isArray(s.s2) || s.s2.length === 0) continue;
    const d = s.s2.map((p, i) => {
      const x = (num(p[0], 0) * 2).toFixed(2);
      const y = (num(p[1], 0) * 2).toFixed(2);
      return (i === 0 ? 'M' : 'L') + x + ' ' + y;
    }).join(' ');
    paths.push('<path d="' + d + '" fill="none" stroke="#14110e" stroke-width="6.5" ' +
      'stroke-linecap="round" stroke-linejoin="round"/>');
  }
  if (!paths.length) return '<div class="rv-missing">漢字なし</div>';
  return '<svg class="rv-svg" viewBox="0 0 200 200" role="img" aria-label="現代漢字">' +
    paths.join('') + '</svg>';
}

function renderOriginNoteDetails(win, item) {
  const note = getOriginNote(win, item);
  if (!note) return '';
  if (typeof note === 'string') {
    return '<details class="rv-note"><summary>? 補足（くわしい話）</summary><p>' +
      esc(note) + '</p></details>';
  }
  const title = typeof note.title === 'string' ? note.title : '';
  const sections = Array.isArray(note.sections) ? note.sections : [];
  const bodyHtml = sections.map((sec) => {
    if (!sec || typeof sec !== 'object') return '';
    const h = sec.heading ? '<h5>' + esc(sec.heading) + '</h5>' : '';
    const b = sec.body ? '<p>' + esc(sec.body) + '</p>' : '';
    return h + b;
  }).join('');
  const fallback = !bodyHtml ? '<p>' + esc(getOriginNoteText(win, item)) + '</p>' : '';
  return '<details class="rv-note"><summary>? 補足（くわしい話）</summary>' +
    (title ? '<p class="rv-note-title">' + esc(title) + '</p>' : '') +
    bodyHtml + fallback + '</details>';
}

function renderCheckList(issues) {
  if (!issues || issues.length === 0) {
    return '<div class="rv-checks rv-checks--ok"><span class="rv-ok">OK</span> 自動検査アラートなし</div>';
  }
  const lis = issues.map((s) => '<li>' + esc(s) + '</li>').join('');
  return '<div class="rv-checks rv-checks--alert"><div class="rv-alert-title">自動検査アラート（' +
    issues.length + '件）</div><ul>' + lis + '</ul></div>';
}

function renderCard(win, item, report, ledger) {
  const char = item.char;
  const grade = Number(item.grade);
  const category = item.category || '';
  const v2 = getV2Item(win, char);
  const jump = getHistoryJump(win, char, item, v2);
  const jumpKind = jump && jump.kind ? jump.kind : 'none';
  const jumpLabel = jump ? (JUMP_KIND_LABELS[jump.kind] || jump.kind) : 'なし';
  const charReport = report.byChar[char] || { issues: [] };
  const issues = charReport.issues || [];
  const hasAlert = issues.length > 0;
  const noteHtml = renderOriginNoteDetails(win, item);
  const memoPartsText = memoPartsToText(item.memoParts);
  const components = (v2 && Array.isArray(v2.components)) ? v2.components : [];
  const partsSummary = components.length
    ? components.map((c) => esc(c.glyph || '') + '（' + esc(c.label || '') + '）').join(' / ')
    : 'なし';
  const semanticInfo = [];
  if (item.semanticPart) semanticInfo.push('意味：' + esc(item.semanticPart));
  if (item.phoneticPart) phoneticInfoSafe(semanticInfo, item.phoneticPart);
  const semPartLine = semanticInfo.length ? semanticInfo.join(' / ') : '区別なし';

  let plan = null;
  try { plan = getStagePlan(win, item, v2); } catch (err) { plan = null; }
  const planItems = plan && Array.isArray(plan.items) ? plan.items : [];
  const ancientItems = planItems.filter((it) => it && (
    it.kind === 'ancient' || it.kind === 'radicalAncient' || it.kind === 'combinedAncient' ||
    (it.kind !== 'origin' && it.kind !== 'kanji' && it.era)
  ));
  const stage1 = ancientItems[0] || null;
  const extraAncients = ancientItems.slice(1);
  const stage1Label = stage1
    ? (stage1.label || (stage1.era && (stage1.era.scriptLabel || stage1.era.script)) || '古文字')
    : '古文字';
  const stage1Script = stage1 && stage1.era ? (stage1.era.scriptLabel || stage1.era.script || '') : '';
  const stage1DisplayLabel = stage1Label && stage1Script && stage1Label.indexOf(stage1Script) < 0
    ? stage1Script + '（' + stage1Label + '）'
    : (stage1Label || stage1Script || '古文字');

  const originSvg = renderOriginSvg(win, v2);
  const stage1Svg = renderStageItemSvg(win, stage1);
  const kanjiSvg = renderKanjiSvg(item);

  const extraHtml = extraAncients.length
    ? '<div class="rv-extra-row"><span class="rv-extra-title">ほかの古文字：</span>' +
      extraAncients.map((it) => {
        const lbl = it.label || (it.era && (it.era.scriptLabel || it.era.script)) || '古文字';
        return '<figure class="rv-extra-stage"><div class="rv-extra-svg">' +
          renderStageItemSvg(win, it) + '</div><figcaption>' + esc(lbl) + '</figcaption></figure>';
      }).join('') + '</div>'
    : '';

  const ledgerText = ledgerTextFor(ledger, char);
  const ledgerHtml = ledgerText
    ? '<div class="rv-ledger-value">' + esc(ledgerText) + '</div>'
    : '<div class="rv-ledger-value rv-muted">主流学説・根拠メモ：未記入（精査対象）</div>';

  const jumpNoteClass = jump
    ? (jump.strong === true ? 'rv-jump-note--strong' : 'rv-jump-note--quiet')
    : 'rv-jump-note--none';
  const jumpDetail = jump
    ? '<div class="rv-jump-head"><span class="rv-jump-badge rv-jump-badge--' + esc(jumpKind) + '">' +
      esc(jumpLabel) + '</span>' +
      (jump.pill ? '<span class="rv-jump-pill">' + esc(jump.pill) + '</span>' : '') +
      '<span class="rv-jump-range">区間 ' + esc(jump.from) + ' → ' + esc(jump.to) + '</span></div>' +
      (jump.label ? '<div class="rv-jump-label">' + esc(jump.label) + '</div>' : '') +
      (jump.body ? '<p class="rv-jump-body">' + esc(jump.body) + '</p>' : '')
    : '<div class="rv-jump-head"><span class="rv-jump-badge rv-jump-badge--none">なし</span></div>';

  const onText = Array.isArray(item.on) ? item.on.join('・') : (item.on || '');
  const kunText = Array.isArray(item.kun) ? item.kun.join('・') : (item.kun || '');
  const partsCount = v2 && Array.isArray(v2.illustrationParts) ? v2.illustrationParts.length : 0;
  const hasSvg = !!(v2 && typeof v2.illustrationSvg === 'string' && v2.illustrationSvg.trim());
  const inspoSummary = 'illustrationParts：' + (partsCount ? partsCount + ' パーツ' : 'なし') +
    ' / illustrationSvg：' + (hasSvg ? 'あり' : 'なし');

  const safeCharAttr = esc(char);
  const html = [];
  html.push('<article class="rv-card" data-char="' + safeCharAttr + '" data-grade="' + grade +
    '" data-category="' + esc(category) + '" data-jump-kind="' + esc(jumpKind) +
    '" data-has-alert="' + (hasAlert ? '1' : '0') + '">');
  // 列 1: 基本・検品バッジ
  html.push('<div class="rv-col rv-col--basic">');
  html.push('<div class="rv-char-row"><span class="rv-char">' + esc(char) + '</span>' +
    '<span class="rv-grade">小 ' + grade + '</span></div>');
  html.push('<div class="rv-badges"><span class="rv-badge rv-badge--cat">' + esc(category || '—') + '</span>' +
    '<span class="rv-badge rv-badge--jump rv-badge--jump-' + esc(jumpKind) + '">' +
    esc(jump ? jumpLabel : '歴史ジャンプなし') + '</span></div>');
  html.push('<div class="rv-readings"><span>音：' + esc(onText || '—') + '</span>' +
    '<span>訓：' + esc(kunText || '—') + '</span></div>');
  html.push('<div class="rv-parts-info">' + esc(inspoSummary) + '</div>');
  html.push(renderCheckList(issues));
  html.push('</div>');

  // 列 2: 解説・学説・歴史ジャンプ
  html.push('<div class="rv-col rv-col--text">');
  html.push('<div class="rv-block"><h4>解説文</h4><p class="rv-memo">' + esc(item.memo || '') + '</p>' +
    (memoPartsText && memoPartsText !== item.memo
      ? '<p class="rv-memo-parts">' + esc(memoPartsText) + '</p>' : '') + '</div>');
  html.push('<div class="rv-block"><h4>構成部品</h4><p>' + partsSummary + '</p>' +
    '<p class="rv-sub">' + semPartLine + '</p></div>');
  if (noteHtml) html.push('<div class="rv-block">' + noteHtml + '</div>');
  html.push('<div class="rv-block rv-ledger"><h4>主流学説・根拠メモ</h4>' + ledgerHtml + '</div>');
  html.push('<div class="rv-jump-note ' + jumpNoteClass + '"><h4>歴史ジャンプ区分</h4>' +
    jumpDetail + '</div>');
  html.push('</div>');

  // 列 3: 視覚 3 コマ横並び（① 原形絵 / ② 直後の古文字 / ③ 現代漢字）
  html.push('<div class="rv-col rv-col--visual">');
  html.push('<div class="rv-stage-row">');
  html.push('<figure class="rv-stage"><figcaption class="rv-stage-cap">① 原形絵</figcaption>' +
    '<div class="rv-stage-svg">' + originSvg + '</div>' +
    '<div class="rv-stage-sub">Stage 0（原形）</div></figure>');
  html.push('<figure class="rv-stage"><figcaption class="rv-stage-cap">② 直後の古文字</figcaption>' +
    '<div class="rv-stage-svg">' + stage1Svg + '</div>' +
    '<div class="rv-stage-sub">' + esc(stage1DisplayLabel) + '</div></figure>');
  html.push('<figure class="rv-stage"><figcaption class="rv-stage-cap">③ 現代漢字</figcaption>' +
    '<div class="rv-stage-svg">' + kanjiSvg + '</div>' +
    '<div class="rv-stage-sub">' + esc(char) + '（小 ' + grade + '）</div></figure>');
  html.push('</div>');
  if (extraHtml) html.push(extraHtml);
  html.push('</div>');
  html.push('</article>');
  return html.join('');
}

function phoneticInfoSafe(arr, v) {
  if (v) arr.push('音：' + esc(v));
}

function buildReviewSheetHtml(options = {}) {
  const win = getApp17Context();
  const grades = normalizeGrades(options.grades != null ? options.grades : options.grade);
  const chars = normalizeChars(options.chars);
  const checkOpts = {};
  if (options.grades != null || options.grade != null) checkOpts.grades = grades;
  if (chars) checkOpts.chars = chars;
  const report = checkEtymologyQuality(Object.assign({ window: win }, checkOpts));

  const allItems = (win.KANJI_ORIGIN_DATA && Array.isArray(win.KANJI_ORIGIN_DATA.items))
    ? win.KANJI_ORIGIN_DATA.items : [];
  const checkedChars = new Set(Object.keys(report.byChar));
  const items = allItems.filter((it) => it && checkedChars.has(it.char));

  const ledger = loadLedger();
  const cards = items.map((it) => renderCard(win, it, report, ledger)).join('\n');

  let alertCards = 0;
  let jumpCards = 0;
  for (const ch of Object.keys(report.byChar)) {
    const entry = report.byChar[ch];
    if (entry && Array.isArray(entry.issues) && entry.issues.length > 0) alertCards++;
    const it = allItems.find((x) => x && x.char === ch);
    const v2 = it ? getV2Item(win, ch) : null;
    const jump = getHistoryJump(win, ch, it, v2);
    if (jump) jumpCards++;
  }

  const gradeLabel = (options.grades != null || options.grade != null)
    ? ('小 ' + grades.join('・'))
    : '全学年';
  const title = 'app17 三者対照レビューシート（' + gradeLabel + (chars ? ' / ' + chars.join('') : '') + '）';

  return '<!DOCTYPE html>\n' +
    '<html lang="ja">\n<head>\n<meta charset="utf-8">\n' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
    '<title>' + esc(title) + '</title>\n' +
    '<style>\n' + REVIEW_SHEET_CSS + '\n</style>\n</head>\n<body>\n' +
    '<header class="rv-header">\n' +
    '  <h1>' + esc(title) + '</h1>\n' +
    '  <div class="rv-stats">' +
    '<span class="rv-stat">総字数：<strong id="rvStatTotal">' + items.length + '</strong></span>' +
    '<span class="rv-stat rv-stat--alert">アラートあり：<strong id="rvStatAlert">' + alertCards + '</strong> 字</span>' +
    '<span class="rv-stat rv-stat--jump">歴史ジャンプあり：<strong id="rvStatJump">' + jumpCards + '</strong> 字</span>' +
    '<span class="rv-stat">表示中：<strong id="rvVisibleCount">' + items.length + '</strong> 字</span>' +
    '</div>\n' +
    '  <div class="rv-filters">\n' +
    '    <label>六書種別 <select id="rvCategory">' +
    '<option value="">すべて</option>' +
    '<option value="象形">象形</option><option value="指事">指事</option>' +
    '<option value="会意">会意</option><option value="形声">形声</option></select></label>\n' +
    '    <label>歴史ジャンプ <select id="rvJumpFilter">' +
    '<option value="">すべて</option>' +
    '<option value="any">ジャンプあり</option>' +
    '<option value="none">なし</option>' +
    '<option value="replace">③ 別字交代</option>' +
    '<option value="erode">① 隷変</option>' +
    '<option value="simplify">② 旧字→新字体</option>' +
    '<option value="add">④ 部品後付け</option></select></label>\n' +
    '    <label class="rv-check"><input type="checkbox" id="rvAlertOnly"> アラートありのみ</label>\n' +
    '    <label>漢字検索 <input type="search" id="rvSearch" placeholder="漢字・解説文で絞り込み"></label>\n' +
    '  </div>\n' +
    '</header>\n' +
    '<main class="rv-list">\n' + cards + '\n</main>\n' +
    '<script>\n' + REVIEW_SHEET_JS + '\n</script>\n' +
    '</body>\n</html>\n';
}

const REVIEW_SHEET_CSS = `
:root {
  --bg: #f6f3ec;
  --paper: #fffdf8;
  --ink: #26201a;
  --sub: #6c6258;
  --line: #d9d0c2;
  --accent: #b84b2c;
  --accent-soft: #fbeae3;
  --jump-strong: #b3261e;
  --jump-quiet: #6b5d4d;
  --ok: #2e7d4f;
  --ok-soft: #e7f4ec;
  --alert: #b3261e;
  --alert-soft: #fdecea;
}
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
body {
  background: var(--bg);
  color: var(--ink);
  font-family: "Hiragino Kaku Gothic ProN", "Yu Gothic", "Meiryo", sans-serif;
  font-size: 14px;
  line-height: 1.55;
}
.rv-header {
  position: sticky; top: 0; z-index: 5;
  background: var(--paper);
  border-bottom: 2px solid var(--line);
  padding: 12px 16px 10px;
}
.rv-header h1 { margin: 0 0 8px; font-size: 18px; letter-spacing: 0.02em; }
.rv-stats { display: flex; flex-wrap: wrap; gap: 8px 16px; margin-bottom: 8px; font-size: 13px; }
.rv-stat { background: #f1ece2; border-radius: 999px; padding: 3px 10px; }
.rv-stat--alert { background: var(--alert-soft); color: var(--alert); }
.rv-stat--jump { background: #fdf0e4; color: #8a4b12; }
.rv-filters { display: flex; flex-wrap: wrap; gap: 8px 14px; align-items: center; font-size: 13px; }
.rv-filters label { display: inline-flex; align-items: center; gap: 5px; }
.rv-filters select, .rv-filters input[type="search"] {
  font: inherit; padding: 3px 6px; border: 1px solid var(--line); border-radius: 4px; background: #fff;
}
.rv-list { padding: 14px 16px 40px; max-width: 1500px; margin: 0 auto; }
.rv-card {
  display: grid;
  grid-template-columns: 180px minmax(250px, 1fr) minmax(390px, 1.35fr);
  gap: 12px;
  background: var(--paper);
  border: 1px solid var(--line);
  border-radius: 8px;
  padding: 10px 12px;
  margin-bottom: 10px;
  page-break-inside: avoid;
  break-inside: avoid;
}
.rv-col { min-width: 0; }
.rv-col--basic { border-right: 1px dashed var(--line); padding-right: 10px; }
.rv-char-row { display: flex; align-items: baseline; gap: 8px; }
.rv-char { font-family: "Yu Mincho", "MS Mincho", serif; font-size: 42px; line-height: 1.1; font-weight: 700; }
.rv-grade { font-size: 12px; color: var(--sub); border: 1px solid var(--line); border-radius: 4px; padding: 1px 5px; }
.rv-badges { display: flex; flex-wrap: wrap; gap: 4px; margin: 4px 0; }
.rv-badge { display: inline-block; font-size: 11px; padding: 1px 7px; border-radius: 999px; border: 1px solid var(--line); background: #f7f3ea; }
.rv-badge--cat { background: #eef2f7; border-color: #c6d3e0; }
.rv-badge--jump-replace { background: var(--accent-soft); border-color: #e7a58f; color: var(--jump-strong); font-weight: 700; }
.rv-badge--jump-erode, .rv-badge--jump-simplify, .rv-badge--jump-add { background: #f4efe6; color: var(--jump-quiet); }
.rv-badge--jump-none { color: var(--sub); }
.rv-readings { display: flex; flex-direction: column; font-size: 12px; color: var(--sub); }
.rv-parts-info { font-size: 11px; color: var(--sub); margin-top: 3px; word-break: break-all; }
.rv-checks { margin-top: 6px; font-size: 11px; border-radius: 5px; padding: 4px 6px; }
.rv-checks--ok { background: var(--ok-soft); color: var(--ok); }
.rv-checks--alert { background: var(--alert-soft); color: var(--alert); }
.rv-checks ul { margin: 3px 0 0; padding-left: 16px; }
.rv-checks li { margin: 2px 0; }
.rv-alert-title { font-weight: 700; }
.rv-ok { font-weight: 700; }
.rv-col--text h4, .rv-jump-note h4 { margin: 0 0 3px; font-size: 12px; color: var(--sub); letter-spacing: 0.03em; }
.rv-block { margin-bottom: 6px; }
.rv-memo { margin: 0; font-size: 14px; }
.rv-memo-parts { margin: 2px 0 0; font-size: 12px; color: var(--sub); }
.rv-sub { margin: 2px 0 0; font-size: 12px; color: var(--sub); }
.rv-note { background: #f5f1e8; border: 1px solid var(--line); border-radius: 5px; padding: 4px 8px; font-size: 12px; }
.rv-note summary { cursor: pointer; font-weight: 600; }
.rv-note h5 { margin: 6px 0 2px; font-size: 12px; }
.rv-note p { margin: 2px 0; }
.rv-note-title { font-weight: 700; }
.rv-ledger-value { font-size: 12px; background: #f7f4ee; border-radius: 5px; padding: 4px 7px; }
.rv-muted { color: var(--sub); font-style: italic; }
.rv-jump-note { border-radius: 5px; padding: 5px 7px; font-size: 12px; border: 1px solid var(--line); background: #f7f4ee; }
.rv-jump-note--strong { border: 2px dashed var(--jump-strong); background: var(--accent-soft); }
.rv-jump-note--quiet { border-color: #cfc4b4; background: #f4efe7; }
.rv-jump-note--none { color: var(--sub); }
.rv-jump-head { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
.rv-jump-badge { font-weight: 700; padding: 1px 6px; border-radius: 4px; border: 1px solid var(--line); background: #fff; }
.rv-jump-badge--replace { color: var(--jump-strong); border-color: #e0a091; background: #fff3ef; }
.rv-jump-badge--erode, .rv-jump-badge--simplify, .rv-jump-badge--add { color: var(--jump-quiet); }
.rv-jump-pill { font-size: 11px; padding: 1px 6px; border-radius: 999px; background: #fff; border: 1px solid var(--line); }
.rv-jump-range { font-size: 11px; color: var(--sub); }
.rv-jump-label { font-weight: 700; margin-top: 2px; }
.rv-jump-body { margin: 2px 0 0; }
.rv-col--visual { min-width: 0; }
.rv-stage-row { display: flex; gap: 8px; }
.rv-stage { flex: 1 1 0; margin: 0; min-width: 0; text-align: center; }
.rv-stage-cap { font-size: 11px; font-weight: 700; color: var(--sub); margin-bottom: 2px; }
.rv-stage-svg {
  background: #fdfaf3;
  border: 1px solid var(--line);
  border-radius: 6px;
  padding: 3px;
  aspect-ratio: 1 / 1;
  display: flex;
  align-items: center;
  justify-content: center;
}
.rv-stage-svg .rv-svg { width: 100%; height: 100%; display: block; }
.rv-stage-sub { font-size: 11px; color: var(--sub); margin-top: 2px; word-break: break-all; }
.rv-extra-row { display: flex; flex-wrap: wrap; gap: 8px; align-items: flex-end; margin-top: 6px; }
.rv-extra-title { font-size: 11px; color: var(--sub); }
.rv-extra-stage { margin: 0; text-align: center; width: 78px; }
.rv-extra-svg {
  background: #fdfaf3; border: 1px solid var(--line); border-radius: 5px; padding: 2px; aspect-ratio: 1 / 1;
  display: flex; align-items: center; justify-content: center;
}
.rv-extra-svg .rv-svg { width: 100%; height: 100%; display: block; }
.rv-extra-stage figcaption { font-size: 10px; color: var(--sub); }
.rv-missing { font-size: 11px; color: var(--sub); }
@media (max-width: 980px) {
  .rv-card { grid-template-columns: 1fr; }
  .rv-col--basic { border-right: 0; border-bottom: 1px dashed var(--line); padding-right: 0; padding-bottom: 6px; }
}
@media print {
  body { background: #fff; }
  .rv-header { position: static; }
  .rv-filters { display: none; }
  .rv-card { break-inside: avoid; page-break-inside: avoid; }
}
`;

const REVIEW_SHEET_JS = `
(function () {
  var search = document.getElementById('rvSearch');
  var category = document.getElementById('rvCategory');
  var jumpFilter = document.getElementById('rvJumpFilter');
  var alertOnly = document.getElementById('rvAlertOnly');
  var cards = Array.prototype.slice.call(document.querySelectorAll('.rv-card'));
  var visibleCount = document.getElementById('rvVisibleCount');
  function apply() {
    var q = search ? search.value.trim().toLowerCase() : '';
    var cat = category ? category.value : '';
    var jf = jumpFilter ? jumpFilter.value : '';
    var onlyAlert = alertOnly ? alertOnly.checked : false;
    var shown = 0;
    cards.forEach(function (card) {
      var ok = true;
      if (cat && card.getAttribute('data-category') !== cat) ok = false;
      var jk = card.getAttribute('data-jump-kind') || 'none';
      if (jf === 'any' && jk === 'none') ok = false;
      if (jf === 'none' && jk !== 'none') ok = false;
      if (jf && jf !== 'any' && jf !== 'none' && jk !== jf) ok = false;
      if (onlyAlert && card.getAttribute('data-has-alert') !== '1') ok = false;
      if (ok && q) {
        var text = (card.textContent || '').toLowerCase();
        if (text.indexOf(q) < 0) ok = false;
      }
      card.style.display = ok ? '' : 'none';
      if (ok) shown++;
    });
    if (visibleCount) visibleCount.textContent = String(shown);
  }
  [search, category, jumpFilter, alertOnly].forEach(function (el) {
    if (!el) return;
    el.addEventListener('input', apply);
    el.addEventListener('change', apply);
  });
})();
`;

function defaultOutPath(args) {
  if (args.out) return path.resolve(process.cwd(), args.out);
  const cacheDir = path.join(__dirname, '.cache');
  if (args.grades != null) {
    const grades = normalizeGrades(args.grades);
    if (grades.length === 1) return path.join(cacheDir, 'review-sheet-grade' + grades[0] + '.html');
    return path.join(cacheDir, 'review-sheet-grades-' + grades.join('-') + '.html');
  }
  return path.join(cacheDir, 'review-sheet.html');
}

function parseCliArgs(argv) {
  const out = { grades: null, chars: null, out: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--grade' || a === '--grades') {
      if (argv[i + 1] !== undefined) out.grades = argv[++i];
      continue;
    }
    if (a.startsWith('--grade=')) { out.grades = a.slice('--grade='.length); continue; }
    if (a.startsWith('--grades=')) { out.grades = a.slice('--grades='.length); continue; }
    if (a === '--chars') {
      if (argv[i + 1] !== undefined) out.chars = argv[++i];
      continue;
    }
    if (a.startsWith('--chars=')) { out.chars = a.slice('--chars='.length); continue; }
    if (a === '--out') {
      if (argv[i + 1] !== undefined) out.out = argv[++i];
      continue;
    }
    if (a.startsWith('--out=')) { out.out = a.slice('--out='.length); continue; }
    if (a === '--help' || a === '-h') out.help = true;
  }
  return out;
}

function main() {
  const args = parseCliArgs(process.argv.slice(2));
  if (args.help) {
    console.log('Usage: node scripts/app17/build-review-sheet.cjs [--grade=1] [--chars=四,年,学,左,木] [--out <path>]');
    return;
  }
  const opts = {};
  if (args.grades != null) opts.grades = args.grades;
  else if (args.chars == null) opts.grades = 1; // CLI 省略時は小 1 を対象にする
  if (args.chars != null) opts.chars = args.chars;
  const html = buildReviewSheetHtml(opts);
  const outPath = defaultOutPath(args);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, html, 'utf8');
  const cardCount = (html.match(/data-char="/g) || []).length;
  console.log('review sheet written: ' + outPath + ' (' + cardCount + ' chars, ' + html.length + ' bytes)');
}

module.exports = {
  buildReviewSheetHtml,
  renderOriginSvg,
  renderStageItemSvg,
  renderKanjiSvg,
};

if (require.main === module) {
  try {
    main();
  } catch (err) {
    console.error('FATAL:', err && err.stack ? err.stack : err);
    process.exitCode = 1;
  }
}
