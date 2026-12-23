#!/usr/bin/env node
'use strict';

/**
 * app17 v2 Phase 2 工程1:
 * Aランク（＋非本命 S ランクの微調整対象）の原形イラストを Stage 1（古文字）の実インク BBox へ
 * 安全な範囲（非等比 1.18 倍以内・縮小 0.78 倍まで・拡大 1.48 倍まで・[4,196] 枠内）で一括整合する。
 *
 * - illustrationSvg: 使用側の式を
 *     '<g data-origin-fit="1" transform="translate(tx ty) scale(sx sy)">' + 元式 + '</g>'
 *   でラップする（定数変数参照 / 文字列・テンプレート・配列リテラル双方に対応）。
 *   既存の data-origin-fit ラッパーは外してから再適用し、元のインク BBox から計算するため冪等。
 * - illustrationParts: 各 part.box の x/y/w/h を同じアフィン変換で小数1桁に更新（[2,198] 枠内）。
 *   再実行時の二重変換を防ぐため item に originFit: 1 を付与し、付与済みはスキップする。
 *
 * 除外: 本命 S ランク 55 字 / 薄線完成済み 4 字（一,二,三,十）/ 姉
 */

const fs = require('fs');
const path = require('path');

const audit = require('./audit-origin-stage1.cjs');

const ROOT = path.resolve(__dirname, '..', '..');
const V2_DIR = path.join(ROOT, 'site', 'app17', 'v2');

const MAIN_S_CHARS = (
  '空,虫,年,引,風,後,何,友,雪,同,時,刀,行,次,発,対,植,有,係,重,取,死,物,漢,別,辺,望,位,念,祝,伝,陸,仲,初,牧,飛,辞,徳,復,比,往,暴,述,増,得,識,過,殺,視,延,后,危,降,骨,論'
).split(',').map((s) => s.trim()).filter(Boolean);
const THIN_CHARS = ['一', '二', '三', '十'];
const KEEP_CHARS = ['姉'];
const NON_MAIN_S_CHARS = (
  '町,午,来,南,自,才,長,母,書,身,童,所,息,礼,羊,習,意,欠,挙,良,奈,便,氏,児,束,阜,産,季,差,続,省,帯,末,武,務,史,余,豊,非,喜,勤,幼,干,至'
).split(',').map((s) => s.trim()).filter(Boolean);
const EXCLUDED = new Set([].concat(MAIN_S_CHARS, THIN_CHARS, KEEP_CHARS, ['']));

const MIN_SCALE = 0.78;
const MAX_SCALE = 1.48; // 「1.45倍程度まで」＋サイズ比<=1.38を満たすための余裕
const MAX_RATIO = 1.18;
const FRAME_MIN = 4;
const FRAME_MAX = 196;
const PARTS_FRAME_MIN = 2;
const PARTS_FRAME_MAX = 198;

function clampNum(v, lo, hi) {
  return v < lo ? lo : (v > hi ? hi : v);
}

function roundTo(v, digits) {
  const p = Math.pow(10, digits);
  const r = Math.round(v * p) / p;
  return Object.is(r, -0) ? 0 : r;
}

function fmt(v, digits) {
  const s = String(roundTo(v, digits === undefined ? 4 : digits));
  return s;
}

function markerOf(parts) {
  return parts.map(function (p) {
    if (!p || !p.box) return '';
    return [p.box.x, p.box.y, p.box.w, p.box.h].join(',');
  }).join('|');
}

// ---------- SVG マークアップから元の Stage 0 BBox を計測（audit と同一サンプリング） ----------
function stripRuntimeWrapper(svg) {
  const s = String(svg || '');
  const m = s.match(/^<g data-origin-fit="1"[^>]*>([\s\S]*)<\/g>$/);
  if (!m) return s;
  // 内側にも </g> があるので最後の </g> だけを外す
  const open = s.match(/^<g data-origin-fit="1"[^>]*>/);
  if (!open) return s;
  const rest = s.slice(open[0].length);
  if (!rest.endsWith('</g>')) return s;
  return rest.slice(0, -'</g>'.length);
}

function measureMarkupBBox(markup) {
  if (!markup || !String(markup).trim()) return null;
  const pts = [];
  audit.sampleMarkupPoints(String(markup), function (x, y) {
    pts.push([x, y]);
  });
  return pts.length ? audit.pointsBBox(pts) : null;
}

// ---------- スケール・並進の計算 ----------
function computeFit(b0, b1, frameMin, frameMax) {
  const fMin = frameMin === undefined ? FRAME_MIN : frameMin;
  const fMax = frameMax === undefined ? FRAME_MAX : frameMax;
  const b0cx = b0.x + b0.w / 2;
  const b0cy = b0.y + b0.h / 2;
  const b1cx = b1.x + b1.w / 2;
  const b1cy = b1.y + b1.h / 2;
  const centerDist = Math.sqrt((b0cx - b1cx) * (b0cx - b1cx) + (b0cy - b1cy) * (b0cy - b1cy));
  const rawSx = b1.w / Math.max(1e-6, b0.w);
  const rawSy = b1.h / Math.max(1e-6, b0.h);
  if (centerDist < 4 && Math.abs(rawSx - 1) < 0.04 && Math.abs(rawSy - 1) < 0.04) {
    return { skip: true, centerDist: centerDist, rawSx: rawSx, rawSy: rawSy };
  }

  const span = fMax - fMin;
  const maxByFrameW = span / Math.max(1e-6, b0.w);
  const maxByFrameH = span / Math.max(1e-6, b0.h);

  let sx = Math.min(clampNum(rawSx, MIN_SCALE, MAX_SCALE), maxByFrameW);
  let sy = Math.min(clampNum(rawSy, MIN_SCALE, MAX_SCALE), maxByFrameH);

  // 非等比スケールを MAX_RATIO 以内に収める（小さい軸を上限内で持ち上げ、不可能なら大きい軸を下げる）
  for (let it = 0; it < 8; it++) {
    sx = clampNum(sx, MIN_SCALE, Math.min(MAX_SCALE, maxByFrameW));
    sy = clampNum(sy, MIN_SCALE, Math.min(MAX_SCALE, maxByFrameH));
    let changed = false;
    if (sx / sy > MAX_RATIO) {
      const targetSy = sx / MAX_RATIO;
      const capSy = Math.min(MAX_SCALE, maxByFrameH);
      if (targetSy <= capSy) {
        sy = targetSy;
        changed = true;
      } else {
        sy = capSy;
        sx = Math.min(sx, sy * MAX_RATIO);
        changed = true;
      }
    } else if (sy / sx > MAX_RATIO) {
      const targetSx = sy / MAX_RATIO;
      const capSx = Math.min(MAX_SCALE, maxByFrameW);
      if (targetSx <= capSx) {
        sx = targetSx;
        changed = true;
      } else {
        sx = capSx;
        sy = Math.min(sy, sx * MAX_RATIO);
        changed = true;
      }
    }
    if (!changed) break;
  }
  sx = clampNum(sx, MIN_SCALE, Math.min(MAX_SCALE, maxByFrameW));
  sy = clampNum(sy, MIN_SCALE, Math.min(MAX_SCALE, maxByFrameH));
  if (sx / sy > MAX_RATIO) sx = sy * MAX_RATIO;
  if (sy / sx > MAX_RATIO) sy = sx * MAX_RATIO;
  sx = Math.min(sx, maxByFrameW);
  sy = Math.min(sy, maxByFrameH);

  const w = sx * b0.w;
  const h = sy * b0.h;
  let cx = b1cx;
  let cy = b1cy;
  if (w <= span) cx = clampNum(cx, fMin + w / 2, fMax - w / 2);
  else cx = (fMin + fMax) / 2;
  if (h <= span) cy = clampNum(cy, fMin + h / 2, fMax - h / 2);
  else cy = (fMin + fMax) / 2;
  const tx = cx - sx * b0cx;
  const ty = cy - sy * b0cy;
  return {
    skip: false,
    sx: sx,
    sy: sy,
    tx: tx,
    ty: ty,
    centerDist: centerDist,
    rawSx: rawSx,
    rawSy: rawSy
  };
}

function transformBoxes(parts, fit) {
  return parts.map(function (p) {
    const box = p && p.box ? p.box : null;
    if (!box) return null;
    const bx = fit.sx * Number(box.x) + fit.tx;
    const by = fit.sy * Number(box.y) + fit.ty;
    const bw = fit.sx * Number(box.w);
    const bh = fit.sy * Number(box.h);
    return { x: roundTo(bx, 1), y: roundTo(by, 1), w: roundTo(bw, 1), h: roundTo(bh, 1) };
  });
}

function measurePartsBBox(app, parts) {
  try {
    const pls = audit.getStage0Placements(app, { illustrationParts: parts });
    const pts = audit.collectPoints(pls);
    if (!pts) return null;
    const shape = audit.buildShape(pts);
    return shape ? shape.bbox : null;
  } catch (e) {
    return null;
  }
}

// ---------- ソース走査ユーティリティ ----------
function skipCommentAndWs(src, i) {
  for (;;) {
    while (i < src.length && /\s/.test(src[i])) i++;
    if (src.startsWith('//', i)) {
      while (i < src.length && src[i] !== '\n') i++;
      continue;
    }
    if (src.startsWith('/*', i)) {
      const e = src.indexOf('*/', i + 2);
      i = e < 0 ? src.length : e + 2;
      continue;
    }
    break;
  }
  return i;
}

function skipString(src, i) {
  const q = src[i];
  if (q === '"' || q === "'") {
    i++;
    while (i < src.length) {
      if (src[i] === '\\') { i += 2; continue; }
      if (src[i] === q) return i + 1;
      i++;
    }
    return i;
  }
  if (q === '`') {
    i++;
    while (i < src.length) {
      if (src[i] === '\\') { i += 2; continue; }
      if (src[i] === '`') return i + 1;
      if (src[i] === '$' && src[i + 1] === '{') {
        i += 2;
        let depth = 1;
        while (i < src.length && depth > 0) {
          const c = src[i];
          if (c === '"' || c === "'" || c === '`') { i = skipString(src, i); continue; }
          if (c === '{') depth++;
          else if (c === '}') depth--;
          i++;
        }
        continue;
      }
      i++;
    }
    return i;
  }
  return i + 1;
}

function findExprEnd(src, start) {
  let i = start;
  let depth = 0;
  while (i < src.length) {
    const ch = src[i];
    if (ch === '"' || ch === "'" || ch === '`') { i = skipString(src, i); continue; }
    if (ch === '/' && src[i + 1] === '/') {
      while (i < src.length && src[i] !== '\n') i++;
      continue;
    }
    if (ch === '/' && src[i + 1] === '*') {
      const e = src.indexOf('*/', i + 2);
      i = e < 0 ? src.length : e + 2;
      continue;
    }
    if (ch === '(' || ch === '[' || ch === '{') { depth++; i++; continue; }
    if (ch === ')' || ch === ']' || ch === '}') {
      if (depth === 0) return i;
      depth--;
      i++;
      continue;
    }
    if (ch === ',' && depth === 0) return i;
    i++;
  }
  return i;
}

function findMatchingBracket(src, openIdx, openCh, closeCh) {
  let depth = 0;
  let i = openIdx;
  while (i < src.length) {
    const ch = src[i];
    if (ch === '"' || ch === "'" || ch === '`') { i = skipString(src, i); continue; }
    if (ch === '/' && src[i + 1] === '/') {
      while (i < src.length && src[i] !== '\n') i++;
      continue;
    }
    if (ch === '/' && src[i + 1] === '*') {
      const e = src.indexOf('*/', i + 2);
      i = e < 0 ? src.length : e + 2;
      continue;
    }
    if (ch === openCh) depth++;
    else if (ch === closeCh) {
      depth--;
      if (depth === 0) return i;
    }
    i++;
  }
  return -1;
}

const WRAP_PREFIX_RE = /^'<g data-origin-fit="1" transform="[^"]*">'\s*\+\s*/;
const WRAP_SUFFIX_RE = /\s*\+\s*'<\/g>'\s*$/;

function stripExprWrapper(text) {
  let t = String(text || '').trim();
  if (WRAP_PREFIX_RE.test(t) && WRAP_SUFFIX_RE.test(t)) {
    t = t.replace(WRAP_PREFIX_RE, '').replace(WRAP_SUFFIX_RE, '');
  }
  return t.trim();
}

function buildWrappedExpr(innerExpr, fit) {
  const prefix = "'<g data-origin-fit=\"1\" transform=\"translate(" +
    fmt(fit.tx) + ' ' + fmt(fit.ty) + ') scale(' + fmt(fit.sx) + ' ' + fmt(fit.sy) + ')\">\'';
  return prefix + ' + ' + innerExpr + " + '</g>'";
}

function findCharObjects(src) {
  const out = [];
  const re = /\bchar\s*:\s*(['"])([^'"]+)\1/g;
  let m;
  while ((m = re.exec(src)) !== null) {
    out.push({ char: m[2], start: m.index, end: re.lastIndex });
  }
  return out;
}

// ---------- メイン ----------
function main() {
  const report = audit.auditAll();
  const app = audit.loadApp();
  const byChar = new Map();
  for (const r of report.records) byChar.set(r.char, r);

  // 対象の決定
  const targets = [];
  for (const r of report.records) {
    if (EXCLUDED.has(r.char)) continue;
    let isTarget = false;
    if (r.rank === 'A') isTarget = true;
    else if (r.rank === 'S' && NON_MAIN_S_CHARS.includes(r.char)) isTarget = true;
    if (isTarget) targets.push(r.char);
  }

  const files = fs.readdirSync(V2_DIR)
    .filter(function (f) { return /^(grade|pictograph|ideograph|phono).*\.js$/.test(f); })
    .sort();
  const fileTexts = new Map();
  const fileOps = new Map();
  for (const f of files) {
    fileTexts.set(f, fs.readFileSync(path.join(V2_DIR, f), 'utf8'));
    fileOps.set(f, []);
  }

  function addOp(file, op) {
    fileOps.get(file).push(op);
  }

  function findKeyAfter(src, charEnd, key, limitIdx) {
    let idx = src.indexOf(key, charEnd);
    const limit = Math.min(limitIdx, charEnd + 4000);
    if (idx < 0 || idx > limit) return -1;
    return idx;
  }

  let applied = 0;
  let skipped = 0;
  let appliedParts = 0;
  let appliedSvg = 0;
  const missingSource = [];

  for (const ch of targets) {
    const entry = app.engine.getV2Entry(ch);
    const rec = byChar.get(ch);
    if (!entry || !rec) { missingSource.push(ch + '(entry)'); continue; }
    const b1 = rec.metrics && rec.metrics.stage1BBox;
    if (!b1) { skipped++; continue; }

    const isParts = Array.isArray(entry.illustrationParts) && entry.illustrationParts.length > 0;
    if (isParts) {
      if (entry.originFit === 1) { skipped++; continue; }
      // ソース上のアイテムを探す
      let targetLoc = null;
      for (const f of files) {
        const src = fileTexts.get(f);
        const chars = findCharObjects(src);
        for (let ci = 0; ci < chars.length; ci++) {
          if (chars[ci].char !== ch) continue;
          const nextCharIdx = ci + 1 < chars.length ? chars[ci + 1].start : src.length;
          const partsKey = findKeyAfter(src, chars[ci].end, 'illustrationParts', nextCharIdx);
          if (partsKey >= 0) {
            targetLoc = { file: f, src: src, charObj: chars[ci], nextCharIdx: nextCharIdx, partsKey: partsKey };
            break;
          }
        }
        if (targetLoc) break;
      }
      if (!targetLoc) { missingSource.push(ch + '(parts)'); continue; }

      // preserveAspectRatio:'none' を前提に元の実インク BBox を再計測（meet のままだと非等比変換が伝わらない）
      const baseParts = entry.illustrationParts.map(function (p) {
        const o = {};
        for (const k of Object.keys(p)) o[k] = p[k];
        o.preserveAspectRatio = 'none';
        return o;
      });
      const b0 = measurePartsBBox(app, baseParts) || rec.metrics.stage0BBox;
      if (!b0) { skipped++; continue; }
      // parts は実際の描画が非等比でも枠内に収まりやすいよう ±2px の余裕を許容（外周 [4,196] を厳守すると店の幅が出ない）
      const fit = computeFit(b0, b1, -2, 202);
      if (fit.skip) { skipped++; continue; }

      // illustrationParts 配列の box を更新
      const src = targetLoc.src;
      const colon = src.indexOf(':', targetLoc.partsKey);
      let arrStart = skipCommentAndWs(src, colon + 1);
      if (src[arrStart] !== '[') { missingSource.push(ch + '(parts array)'); continue; }
      const arrEnd = findMatchingBracket(src, arrStart, '[', ']');
      if (arrEnd < 0) { missingSource.push(ch + '(parts end)'); continue; }
      const arrText = src.slice(arrStart, arrEnd + 1);
      const newBoxes = transformBoxes(entry.illustrationParts, fit);

      const boxRe = /box\s*:\s*\{([^}]*)\}/g;
      let bm;
      let bi = 0;
      const boxOps = [];
      while ((bm = boxRe.exec(arrText)) !== null) {
        const idx = bi++;
        const nb = newBoxes[idx];
        if (!nb) continue;
        const braceStart = arrStart + bm.index + bm[0].indexOf('{');
        const braceEnd = arrStart + bm.index + bm[0].lastIndexOf('}');
        let boxText = src.slice(braceStart, braceEnd + 1);
        boxText = boxText.replace(/(\bx\s*:\s*)(-?(?:\d+\.?\d*|\.\d+))/, '$1' + fmt(nb.x, 1));
        boxText = boxText.replace(/(\by\s*:\s*)(-?(?:\d+\.?\d*|\.\d+))/, '$1' + fmt(nb.y, 1));
        boxText = boxText.replace(/(\bw\s*:\s*)(-?(?:\d+\.?\d*|\.\d+))/, '$1' + fmt(nb.w, 1));
        boxText = boxText.replace(/(\bh\s*:\s*)(-?(?:\d+\.?\d*|\.\d+))/, '$1' + fmt(nb.h, 1));
        boxOps.push({ start: braceStart, end: braceEnd + 1, text: boxText });
        // preserveAspectRatio 未指定なら 'none' を付与（同じアフィン変換を描画へ伝える）
        const rest = arrText.slice(bm.index + bm[0].length);
        const closeRel = rest.indexOf('}');
        const specTail = closeRel >= 0 ? rest.slice(0, closeRel) : rest.slice(0, 200);
        if (!/preserveAspectRatio/.test(specTail)) {
          boxOps.push({ start: braceEnd + 1, end: braceEnd + 1, text: ", preserveAspectRatio: 'none'" });
        }
      }
      if (boxOps.length === 0) { missingSource.push(ch + '(parts box)'); continue; }
      for (const op of boxOps) addOp(targetLoc.file, op);
      // 再実行防止マーカー: char: 'X', の直後に originFit: 1, を挿入
      const cm = /^\bchar\s*:\s*(['"])[^'"]+\1\s*,?/.exec(src.slice(targetLoc.charObj.start));
      if (cm) {
        const insertPos = targetLoc.charObj.start + cm[0].length;
        addOp(targetLoc.file, { start: insertPos, end: insertPos, text: ' originFit: 1,' });
      }
      applied++;
      appliedParts++;
      continue;
    }

    // illustrationSvg（使用側の式をラップ）
    if (typeof entry.illustrationSvg !== 'string' || !entry.illustrationSvg.trim()) {
      skipped++;
      continue;
    }
    const baseMarkup = stripRuntimeWrapper(entry.illustrationSvg);
    const b0 = measureMarkupBBox(baseMarkup) || rec.metrics.stage0BBox;
    if (!b0) { skipped++; continue; }
    const fit = computeFit(b0, b1);
    if (fit.skip) { skipped++; continue; }

    let targetLoc = null;
    for (const f of files) {
      const src = fileTexts.get(f);
      const chars = findCharObjects(src);
      for (let ci = 0; ci < chars.length; ci++) {
        if (chars[ci].char !== ch) continue;
        const nextCharIdx = ci + 1 < chars.length ? chars[ci + 1].start : src.length;
        // parts エントリでないことを確認
        const partsKey = findKeyAfter(src, chars[ci].end, 'illustrationParts', nextCharIdx);
        if (partsKey >= 0) continue;
        const svgKey = findKeyAfter(src, chars[ci].end, 'illustrationSvg', nextCharIdx);
        if (svgKey < 0) continue;
        targetLoc = { file: f, src: src, charObj: chars[ci], svgKey: svgKey };
        break;
      }
      if (targetLoc) break;
    }
    if (!targetLoc) { missingSource.push(ch + '(svg)'); continue; }
    const src = targetLoc.src;
    const colon = src.indexOf(':', targetLoc.svgKey);
    const exprStart = skipCommentAndWs(src, colon + 1);
    const exprEnd = findExprEnd(src, exprStart);
    const exprText = src.slice(exprStart, exprEnd);
    const innerExpr = stripExprWrapper(exprText);
    const newExpr = buildWrappedExpr(innerExpr, fit);
    addOp(targetLoc.file, { start: exprStart, end: exprEnd, text: newExpr });
    applied++;
    appliedSvg++;
  }

  // 変更を適用（オフセット降順）
  let changedFiles = 0;
  for (const f of files) {
    const ops = fileOps.get(f);
    if (!ops || ops.length === 0) continue;
    ops.sort(function (a, b) { return b.start - a.start || b.end - a.end; });
    let src = fileTexts.get(f);
    let prevStart = Infinity;
    for (const op of ops) {
      if (op.end > prevStart) {
        throw new Error('overlapping source edit detected in ' + f + ' at ' + op.start);
      }
      src = src.slice(0, op.start) + op.text + src.slice(op.end);
      prevStart = op.start;
    }
    fs.writeFileSync(path.join(V2_DIR, f), src, 'utf8');
    changedFiles++;
  }

  console.log('fit-origin-to-stage1: targets=' + targets.length +
    ' applied=' + applied + ' (svg=' + appliedSvg + ', parts=' + appliedParts + ')' +
    ' skipped=' + skipped + ' files=' + changedFiles);
  if (missingSource.length) {
    console.log('source not located: ' + missingSource.join(', '));
  }
}

if (require.main === module) {
  try {
    main();
  } catch (err) {
    console.error('FATAL:', err && err.stack ? err.stack : err);
    process.exitCode = 1;
  }
}
