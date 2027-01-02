#!/usr/bin/env node
'use strict';

/**
 * app17 v2 検品チェッカー
 *
 * 使い方:
 *   node scripts/app17/check-v2.cjs
 *   node scripts/app17/check-v2.cjs --allow-legacy-phono
 *   node scripts/app17/check-v2.cjs --require-grade=1
 *   node scripts/app17/check-v2.cjs --allow-legacy-phono --require-grade=1,2
 *
 * - site/app17/index.html のスクリプト読込順に vm で全 v1 + v2 スクリプトを読み込み検査する
 * - v2 エントリ重複・mode 妥当性・v1 440 字実在・古文字/ライセンス/正規化・
 *   部品合成・原形イラスト・ステージ計画を検証する
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { measureMarkupBBox, parseViewBox } = require('./svg-bbox.cjs');

const ROOT = path.resolve(__dirname, '..', '..');
const APP_DIR = path.join(ROOT, 'site', 'app17');
const INDEX_HTML = path.join(APP_DIR, 'index.html');
const VALID_MODES = ['pictograph', 'ideograph', 'phono'];
const LEGACY_PHONO_CHARS = ['湖', '暗'];

// 複合部品 glyphRef の異体字エイリアス（部首の正字体 ↔ 偏旁形）。
// 古文字ライブラリ側が偏旁形キーしか持たない場合に同じ部品として解決する。
const PART_GLYPH_ALIASES = {
  示: ['礻'],
  水: ['氵'],
  言: ['訁'],
  糸: ['糹'],
  金: ['釒'],
  手: ['扌'],
  心: ['忄'],
  火: ['灬'],
  犬: ['犭'],
  玉: ['王'],
  肉: ['月'],
  辵: ['辶'],
  衣: ['衤'],
  食: ['飠'],
  刀: ['刂'],
  人: ['亻'],
  竹: ['⺮'],
  攵: ['攴'],
  阜: ['阝'],
  邑: ['阝'],
  艸: ['艹']
};

const SCRIPT_RE = /<script\s+src="\.\/((?:data\/[^"]+|kanji-data|morph|v2\/[^"]+)\.js)"><\/script>/g;

function loadApp17Vm() {
  const indexHtml = fs.readFileSync(INDEX_HTML, 'utf8');
  const matched = [];
  let m;
  while ((m = SCRIPT_RE.exec(indexHtml)) !== null) {
    matched.push(m[1]);
  }
  SCRIPT_RE.lastIndex = 0;
  const ctx = {
    window: {},
    console,
    Math,
    Number,
    String,
    Array,
    Object,
    JSON,
    Set,
    Map,
    RegExp,
    parseFloat,
    parseInt,
    isNaN,
    isFinite,
  };
  ctx.globalThis = ctx;
  ctx.self = ctx.window;
  vm.createContext(ctx);
  for (const rel of matched) {
    const code = fs.readFileSync(path.join(APP_DIR, rel), 'utf8');
    vm.runInContext(code, ctx, { filename: rel });
  }
  return ctx.window;
}

function isPdLicense(license) {
  if (typeof license !== 'string') return false;
  const s = license.trim().toLowerCase();
  if (!s) return false;
  if (/^public\s+domain\b/.test(s)) return true;
  if (/^pd(?:-|$)/.test(s)) return true;
  if (/^cc0(?:\b|$)/.test(s)) return true;
  return false;
}

function hasUnnormalizedMarkup(markup) {
  return /#000/i.test(markup) || /inkscape:/i.test(markup) || /<metadata/i.test(markup);
}

function isWhiteFillValue(value) {
  const v = String(value || '').trim().toLowerCase().replace(/\s+/g, ' ');
  if (!v) return false;
  if (v === 'white' || v === '#fff' || v === '#ffffff') return true;
  let m = v.match(/^#([0-9a-f]{6})$/);
  if (m) {
    const n = m[1];
    return parseInt(n.slice(0, 2), 16) >= 224 &&
      parseInt(n.slice(2, 4), 16) >= 224 &&
      parseInt(n.slice(4, 6), 16) >= 224;
  }
  m = v.match(/^#([0-9a-f]{3})$/);
  if (m) {
    const n = m[1];
    return parseInt(n[0] + n[0], 16) >= 224 &&
      parseInt(n[1] + n[1], 16) >= 224 &&
      parseInt(n[2] + n[2], 16) >= 224;
  }
  m = v.match(/^rgb\(\s*([0-9]+(?:\.[0-9]+)?)\s*,\s*([0-9]+(?:\.[0-9]+)?)\s*,\s*([0-9]+(?:\.[0-9]+)?)\s*\)$/);
  if (m) return Number(m[1]) >= 224 && Number(m[2]) >= 224 && Number(m[3]) >= 224;
  return false;
}

function hasWhiteFillMarkup(markup) {
  if (typeof markup !== 'string' || !markup) return false;
  const re = /fill\s*=\s*"([^"]*)"|fill\s*=\s*'([^']*)'|style\s*=\s*"([^"]*)"/gi;
  let m;
  while ((m = re.exec(markup)) !== null) {
    let value = m[1] !== undefined ? m[1] : (m[2] !== undefined ? m[2] : null);
    if (value === null && m[3] !== undefined) {
      const fm = m[3].match(/(?:^|;)\s*fill\s*:\s*([^;]+)/i);
      if (fm) value = fm[1];
    }
    if (value !== null && isWhiteFillValue(value)) return true;
  }
  return false;
}

function hasBlackoutBackgroundMarkup(markup) {
  if (typeof markup !== 'string' || !markup) return false;
  // 白背景全面パス（例: 殺/甲骨文の M -0.5,-0.5 〜 127.5,127.5）の取り残し
  if (/M\s*-?0?\.5\s*,\s*-?0?\.5\b/i.test(markup)) return true;
  // 将（小篆）の右下白透かしパス
  if (/m377\.9\s+391\.2/i.test(markup) || /m396\.5\s+388\.5/i.test(markup)) return true;
  return false;
}

function parseGrades(value) {
  if (value === null || value === undefined || value === '') return [];
  const raw = String(value).trim().toLowerCase();
  if (raw === 'all') return [1, 2, 3, 4, 5, 6];
  const out = [];
  raw.split(',').forEach((part) => {
    const n = Number(part.trim());
    if (Number.isInteger(n) && n >= 1 && n <= 6 && !out.includes(n)) out.push(n);
  });
  return out;
}

function checkV2(options) {
  let win;
  let allowLegacyPhono = false;
  let requireGrade = null;
  let engine = null;

  if (options && options.APP17V2Engine) {
    win = options;
    engine = options.APP17V2Engine;
  } else {
    const opts = options && typeof options === 'object' ? options : {};
    allowLegacyPhono = Boolean(opts.allowLegacyPhono);
    requireGrade = opts.requireGrade !== undefined ? opts.requireGrade : null;
    engine = opts.engine || null;
    win = opts.window || null;
  }

  const errors = [];
  const warnings = [];
  const err = (msg) => { errors.push(msg); };
  const warn = (msg) => { warnings.push(msg); };

  if (!win) {
    win = loadApp17Vm();
    if (!engine) engine = win.APP17V2Engine;
  }
  if (!engine) {
    err('window.APP17V2Engine が読み込まれていません');
    return { ok: false, errors, warnings, entryCount: 0, checkedGrades: [], entries: [] };
  }

  const items = Array.isArray(win.APP17_V2_ITEMS) ? win.APP17_V2_ITEMS : [];
  const v1Data = win.KANJI_ORIGIN_DATA || {};
  const v1Items = Array.isArray(v1Data.items) ? v1Data.items : [];
  const v1Chars = new Set(v1Items.map((it) => it && it.char).filter(Boolean));
  const v1GradeByChar = new Map(v1Items.filter((it) => it && it.char).map((it) => [it.char, Number(it.grade)]));

  const seenChars = new Set();
  const checkedGlyphObjects = new WeakSet();
  const checkedMarkupObjects = new WeakSet();
  const checkedInkBoxObjects = new WeakSet();

  const verifyInkBox = (label, obj) => {
    if (!obj || typeof obj !== 'object') return;
    if (typeof obj.markup !== 'string' || !obj.markup.trim()) return;
    if (checkedInkBoxObjects.has(obj)) return;
    checkedInkBoxObjects.add(obj);
    const ib = obj.inkBox;
    const ok = Array.isArray(ib) && ib.length === 4 &&
      ib.every((n) => typeof n === 'number' && Number.isFinite(n)) &&
      ib[2] > 0 && ib[3] > 0;
    if (!ok) err(`[${label}] 実インクBBox（inkBox）が欠落または不正です`);
  };

  // 部品古文字（composite）の実効描画BBox検証（box 配置 + tight inkBox + ソフトフィット）
  const THIN_STROKE_REFS = new Set(['一', '丨', '十', '丿', '丶', '乙']);
  const PART_SOFT_FIT_MAX_STRETCH = 2.0;
  const ENCLOSURE_REFS = new Set(['广', '辶', '門', '囗', '冂', '疒', '厂', '勹', '穴', '弋', '匚', '匸', '行', '氣', '气', '廴', '走']);
  const STRICT_OVERLAP_CHARS = new Set(['姉', '湖', '暗']);
  const validateCompositeBalance = (label, parts) => {
    const glyphs = win.APP17_V2_ANCIENT_GLYPHS || {};
    const effs = [];
    parts.forEach((part, idx) => {
      const box = part && part.box;
      if (!box || ![box.x, box.y, box.w, box.h].every((n) => typeof n === 'number' && Number.isFinite(n)) || !(box.w > 0 && box.h > 0)) return;
      const plabel = label + '.parts[' + idx + ']';
      let src = engine.resolveGlyphPartSource({ glyphRef: part.glyphRef, eraIndex: part.eraIndex });
      if (!src) {
        const aliases = PART_GLYPH_ALIASES[part.glyphRef] || [];
        for (const alt of aliases) {
          const as = engine.resolveGlyphPartSource({ glyphRef: alt, eraIndex: part.eraIndex });
          if (as) { src = as; break; }
        }
      }
      if (!src) return;
      const vb = parseViewBox(src.viewBox || '0 0 300 300');
      const bx = Number(box.x), by = Number(box.y), bw = Number(box.w), bh = Number(box.h);
      if (part.clipRect && typeof part.clipRect === 'object') {
        const cr = part.clipRect;
        const cx = Number(cr.x), cy = Number(cr.y), cw = Number(cr.w), ch = Number(cr.h);
        if (![cx, cy, cw, ch].every(Number.isFinite) || !(cw > 0 && ch > 0)) {
          err(`[${plabel}] clipRect が不正です`);
          return;
        }
        const ink = measureMarkupBBox(src.markup || '');
        if (!ink) { effs.push({ x: bx, y: by, w: bw, h: bh }); return; }
        const x0 = Math.max(ink.x, vb.x + vb.w * cx);
        const y0 = Math.max(ink.y, vb.y + vb.h * cy);
        const x1 = Math.min(ink.x + ink.w, vb.x + vb.w * (cx + cw));
        const y1 = Math.min(ink.y + ink.h, vb.y + vb.h * (cy + ch));
        const clipped = (x1 > x0 && y1 > y0) ? { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } : ink;
        const par = part.preserveAspectRatio || 'xMidYMid meet';
        if (par === 'none') {
          const sx = bw / vb.w, sy = bh / vb.h;
          effs.push({ x: bx + (clipped.x - vb.x) * sx, y: by + (clipped.y - vb.y) * sy, w: clipped.w * sx, h: clipped.h * sy });
        } else {
          const s = Math.min(bw / vb.w, bh / vb.h);
          const ox = bx + (bw - vb.w * s) / 2;
          const oy = by + (bh - vb.h * s) / 2;
          effs.push({ x: ox + (clipped.x - vb.x) * s, y: oy + (clipped.y - vb.y) * s, w: clipped.w * s, h: clipped.h * s });
        }
        return;
      }
      const ib = src.inkBox;
      if (Array.isArray(ib) && ib.length === 4 && ib.every((n) => Number.isFinite(n)) && ib[2] > 0 && ib[3] > 0) {
        if (part.preserveAspectRatio === 'none') {
          effs.push({ x: bx, y: by, w: bw, h: bh });
          return;
        }
        const iw = ib[2], ih = ib[3];
        const inkAspect = iw / ih;
        const boxAspect = bw / bh;
        let ew, eh;
        if (inkAspect > boxAspect) {
          ew = bw;
          const h0 = bw / inkAspect;
          eh = h0 * Math.min(bh / Math.max(1e-6, h0), PART_SOFT_FIT_MAX_STRETCH);
        } else {
          eh = bh;
          const w0 = bh * inkAspect;
          ew = w0 * Math.min(bw / Math.max(1e-6, w0), PART_SOFT_FIT_MAX_STRETCH);
        }
        effs.push({ x: bx + (bw - ew) / 2, y: by + (bh - eh) / 2, w: ew, h: eh });
        return;
      }
      effs.push({ x: bx, y: by, w: bw, h: bh });
    });
    if (!effs.length) return;
    let ux0 = Infinity, uy0 = Infinity, ux1 = -Infinity, uy1 = -Infinity;
    effs.forEach((e) => {
      if (e.x < ux0) ux0 = e.x;
      if (e.y < uy0) uy0 = e.y;
      if (e.x + e.w > ux1) ux1 = e.x + e.w;
      if (e.y + e.h > uy1) uy1 = e.y + e.h;
      if (e.x < -2 || e.y < -2 || e.x + e.w > 202 || e.y + e.h > 202) {
        err(`[${label}] 部品古文字が 200x200 枠外にはみ出します (${e.x.toFixed(1)},${e.y.toFixed(1)} ${e.w.toFixed(1)}x${e.h.toFixed(1)})`);
      }
    });
    const uw = ux1 - ux0, uh = uy1 - uy0;
    if (uw < 72 || uh < 90) {
      err(`[${label}] 部品古文字の実効全体サイズが小さい/細長すぎます (${uw.toFixed(1)}x${uh.toFixed(1)}, 下限 72x90)`);
    }
    if (parts.length === 2 && !parts.some((p) => THIN_STROKE_REFS.has(p.glyphRef))) {
      const a0 = effs[0].w * effs[0].h;
      const a1 = effs[1].w * effs[1].h;
      const ratio = Math.max(a0, a1) / Math.max(1, Math.min(a0, a1));
      if (ratio > 8.0) {
        err(`[${label}] 2部品間の面積比が 8 倍を超えています (${ratio.toFixed(2)}x)`);
      }
    }
    // 過度な縦横引き伸ばし（ペシャンコ歪み > 2.3x）
    if (effs.length === parts.length) {
      effs.forEach((e, i) => {
        const part = parts[i];
        if (!part || part.clipRect) return;
        const src = engine.resolveGlyphPartSource({ glyphRef: part.glyphRef, eraIndex: part.eraIndex });
        if (!src) return;
        let srcAr = null;
        if (Array.isArray(src.inkBox) && src.inkBox[2] > 0 && src.inkBox[3] > 0) {
          srcAr = src.inkBox[2] / src.inkBox[3];
        } else {
          const vb = parseViewBox(src.viewBox || '0 0 300 300');
          srcAr = vb.w / vb.h;
        }
        if (!(srcAr > 0) || srcAr > 4.0 || srcAr < 0.25) return;
        const effAr = e.w / Math.max(0.1, e.h);
        const stretch = Math.max(effAr / srcAr, srcAr / effAr);
        if (stretch > 2.3) {
          err(`[${label}] 部品古文字の過度な引き伸ばし(>2.3x)があります (part${i}: ${stretch.toFixed(2)}x)`);
        }
      });
    }
    // 非囲み部品同士の重なり（>25%、姉・湖・暗は >15%）
    const hasEnclosure = parts.some((p) => ENCLOSURE_REFS.has(p.glyphRef));
    const hasThinStroke = parts.some((p) => THIN_STROKE_REFS.has(p.glyphRef));
    if (!hasEnclosure && !hasThinStroke) {
      const limit = STRICT_OVERLAP_CHARS.has(label) ? 0.15 : 0.25;
      for (let i = 0; i < effs.length; i++) {
        for (let j = i + 1; j < effs.length; j++) {
          const a = effs[i], b = effs[j];
          const ox = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x));
          const oy = Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
          const ov = (ox * oy) / Math.max(1, Math.min(a.w * a.h, b.w * b.h));
          if (ov > limit) {
            err(`[${label}] 非囲み部品同士の重なりが ${Math.round(limit * 100)}% を超えています (${Math.round(ov * 100)}%)`);
          }
        }
      }
    }
  };

  const verifyMarkupAndLicense = (label, obj) => {
    if (!obj || typeof obj !== 'object') return;
    if (checkedMarkupObjects.has(obj)) return;
    checkedMarkupObjects.add(obj);
    if (typeof obj.markup === 'string') {
      if (hasUnnormalizedMarkup(obj.markup)) {
        err(`[${label}] markup が未正規化です（#000 / inkscape: / <metadata）`);
      }
    }
    verifyInkBox(label, obj);
    if (obj.license !== undefined) {
      if (!isPdLicense(obj.license)) {
        err(`[${label}] ライセンスが PD/CC0 ではありません: ${JSON.stringify(obj.license)}`);
      }
    }
  };

  const verifyGlyph = (label, glyph) => {
    if (!glyph || typeof glyph !== 'object') return;
    if (checkedGlyphObjects.has(glyph)) return;
    checkedGlyphObjects.add(glyph);
    if (typeof glyph.markup === 'string') {
      if (hasUnnormalizedMarkup(glyph.markup)) {
        err(`[${label}] 古文字 markup が未正規化です（#000 / inkscape: / <metadata）`);
      }
      if (hasWhiteFillMarkup(glyph.markup)) {
        err(`[${label}] 古文字 markup に白背景・白透かし由来の高明度 fill が残存しています`);
      }
      if (hasBlackoutBackgroundMarkup(glyph.markup)) {
        err(`[${label}] 古文字 markup に全面背景パス／白透かしパスが混入しています（黒潰れ再発防止）`);
      }
      verifyInkBox(label, glyph);
    }
    if (!isPdLicense(glyph.license)) {
      err(`[${label}] 古文字ライセンスが PD/CC0 ではありません: ${JSON.stringify(glyph.license)}`);
    }
    if (Array.isArray(glyph.eras)) {
      glyph.eras.forEach((era, idx) => {
        verifyEra(label + '.eras[' + idx + ']', era);
      });
    }
  };

  const verifyEra = (label, era) => {
    if (!era || typeof era !== 'object') {
      err(`[${label}] era が不正です`);
      return;
    }
    if (typeof era.radicalRef === 'string') {
      const ref = engine.getAncientGlyph(era.radicalRef);
      if (!ref) {
        err(`[${label}] radicalRef "${era.radicalRef}" を解決できません`);
      } else {
        verifyGlyph(label + '->' + era.radicalRef, ref);
      }
      return;
    }
    if (Array.isArray(era.parts) && era.parts.length > 0) {
      era.parts.forEach((part, idx) => {
        const plabel = label + '.parts[' + idx + ']';
        if (!part || typeof part !== 'object' || typeof part.glyphRef !== 'string') {
          err(`[${plabel}] composite 部品の glyphRef が不正です`);
          return;
        }
        const spec = { glyphRef: part.glyphRef };
        if (Number.isInteger(part.eraIndex)) spec.eraIndex = part.eraIndex;
        let src = engine.resolveGlyphPartSource(spec);
        let usedAlias = null;
        if (!src) {
          const aliases = PART_GLYPH_ALIASES[part.glyphRef] || [];
          for (const alt of aliases) {
            const altSpec = { glyphRef: alt };
            if (Number.isInteger(part.eraIndex)) altSpec.eraIndex = part.eraIndex;
            const altSrc = engine.resolveGlyphPartSource(altSpec);
            if (altSrc) {
              src = altSrc;
              usedAlias = alt;
              break;
            }
          }
        }
        if (!src) {
          err(`[${plabel}] resolveGlyphPartSource("${part.glyphRef}"${Number.isInteger(part.eraIndex) ? ', eraIndex=' + part.eraIndex : ''}) が失敗しました`);
        } else {
          if (usedAlias) {
            warn(`[${plabel}] composite 部品 glyphRef "${part.glyphRef}" を異体字「${usedAlias}」で解決しました`);
          }
          verifyMarkupAndLicense(plabel + '->' + part.glyphRef, src);
        }
        const box = part.box;
        if (!box || typeof box !== 'object') {
          err(`[${plabel}] box がありません`);
          return;
        }
        const nums = [box.x, box.y, box.w, box.h];
        if (!nums.every((n) => typeof n === 'number' && Number.isFinite(n))) {
          err(`[${plabel}] box の数値が不正です`);
        } else if (!(box.w > 0 && box.h > 0)) {
          err(`[${plabel}] box が正値ではありません (w=${box.w}, h=${box.h})`);
        }
      });
      return;
    }
    if (typeof era.markup === 'string') {
      verifyGlyph(label, era);
    } else if (era.license !== undefined && !isPdLicense(era.license)) {
      err(`[${label}] ライセンスが PD/CC0 ではありません: ${JSON.stringify(era.license)}`);
    }
  };

  items.forEach((entry, idx) => {
    if (!entry || typeof entry !== 'object') {
      err(`v2 エントリ[${idx}] がオブジェクトではありません`);
      return;
    }
    const ch = entry.char;
    if (typeof ch !== 'string' || !ch) {
      err(`v2 エントリ[${idx}] に char がありません`);
      return;
    }
    if (seenChars.has(ch)) {
      err(`[${ch}] v2 エントリが重複しています`);
    }
    seenChars.add(ch);

    if (!VALID_MODES.includes(entry.mode)) {
      err(`[${ch}] mode が不正です: ${JSON.stringify(entry.mode)}`);
    }
    if (!v1Chars.has(ch)) {
      err(`[${ch}] v1 側 440 字に存在しません`);
    }

    // 古文字（一次資料）存在・正規化・ライセンス
    const g = engine.getAncientGlyph(ch);
    if (!g) {
      err(`[${ch}] getAncientGlyph が存在しません`);
    } else {
      verifyGlyph(ch, g);
    }

    const grade = v1GradeByChar.get(ch) || 0;
    const requiresOrigin = !(grade >= 3);

    // 原形イラスト（1枚絵 or 部品合成）— 小3以降は Stage 0 廃止のため免除
    const hasWhole = engine.hasWholeIllustration(entry);
    if (requiresOrigin && !hasWhole) {
      const legacyAllowed = allowLegacyPhono && LEGACY_PHONO_CHARS.includes(ch) && entry.mode === 'phono';
      if (!legacyAllowed) {
        err(`[${ch}] 原形イラスト（illustrationSvg / illustrationParts）が無効です`);
      } else {
        warn(`[${ch}] 旧形声（原形イラストなし）を --allow-legacy-phono で許容しました`);
      }
    }

    // illustrationParts の解決と box 検査
    if (Array.isArray(entry.illustrationParts)) {
      if (entry.illustrationParts.length === 0) {
        err(`[${ch}] illustrationParts が空配列です`);
      }
      entry.illustrationParts.forEach((spec, i) => {
        const plabel = `[${ch}] illustrationParts[${i}]`;
        if (!spec || typeof spec !== 'object' || typeof spec.part !== 'string' || !spec.part) {
          err(`${plabel} に part がありません`);
          return;
        }
        const markup = engine.resolvePartMarkup(spec.part);
        if (typeof markup !== 'string' || !markup.trim()) {
          err(`${plabel} part "${spec.part}" を resolvePartMarkup で解決できません`);
        }
        const box = spec.box;
        if (!box || typeof box !== 'object') {
          err(`${plabel} box がありません`);
          return;
        }
        const nums = [box.x, box.y, box.w, box.h];
        if (!nums.every((n) => typeof n === 'number' && Number.isFinite(n))) {
          err(`${plabel} box の数値が不正です`);
          return;
        }
        if (!(box.w > 0 && box.h > 0)) {
          err(`${plabel} box が正値ではありません (w=${box.w}, h=${box.h})`);
        }
        if (box.x < -80 || box.x > 240 || box.y < -80 || box.y > 240) {
          err(`${plabel} box.x/y が範囲外です (-80..240): x=${box.x}, y=${box.y}`);
        }
        if (box.w > 320 || box.h > 320) {
          err(`${plabel} box.w/h が範囲外です (<=320): w=${box.w}, h=${box.h}`);
        }
      });
    }

    // ステージ計画（小1・小2は Stage 0 ありで N >= 3、小3以降は古文字⇔漢字で N >= 2）
    const minStages = requiresOrigin ? 3 : 2;
    const plan = engine.buildStagePlan(entry);
    if (!plan || plan.hasGlyph !== true) {
      err(`[${ch}] buildStagePlan.hasGlyph が true ではありません`);
    } else if (!(plan.N >= minStages)) {
      err(`[${ch}] buildStagePlan.N が ${minStages} 未満です: ${plan.N}`);
    } else if (!Array.isArray(plan.stops) || plan.stops.length !== plan.N) {
      err(`[${ch}] buildStagePlan.stops の長さが N と一致しません`);
    } else {
      if (plan.stops[0] !== 0) err(`[${ch}] buildStagePlan.stops[0] が 0 ではありません: ${plan.stops[0]}`);
      if (plan.stops[plan.N - 1] !== 1) err(`[${ch}] buildStagePlan.stops[N-1] が 1 ではありません: ${plan.stops[plan.N - 1]}`);
    }

    // 部品古文字バランス（実インクBBox基準の枠内・全体サイズ・部品面積比）
    if (g && typeof g === 'object') {
      const era0 = (Array.isArray(g.eras) && g.eras[0]) || g;
      const parts = (era0 && Array.isArray(era0.parts) && era0.parts.length) ? era0.parts :
        (Array.isArray(g.parts) && g.parts.length ? g.parts : null);
      if (parts) validateCompositeBalance(ch, parts);
    }
  });

  // 学年全字の v2 登録チェック
  const grades = parseGrades(requireGrade);
  const gradeReports = [];
  for (const grade of grades) {
    const gradeChars = v1Items
      .filter((it) => it && Number(it.grade) === grade && typeof it.char === 'string')
      .map((it) => it.char);
    const missing = gradeChars.filter((ch) => !seenChars.has(ch));
    gradeReports.push({ grade, total: gradeChars.length, missing });
    if (missing.length > 0) {
      err(`[grade ${grade}] v2 未登録 (${missing.length}/${gradeChars.length}): ${missing.join('')}`);
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    warnings,
    entryCount: items.length,
    entries: Array.from(seenChars),
    checkedGrades: grades,
    gradeReports,
  };
}

function parseCliArgs(argv) {
  const out = { allowLegacyPhono: false, requireGrade: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--allow-legacy-phono') { out.allowLegacyPhono = true; continue; }
    if (a === '--require-grade' && argv[i + 1] !== undefined) { out.requireGrade = argv[++i]; continue; }
    if (a.startsWith('--require-grade=')) { out.requireGrade = a.slice('--require-grade='.length); continue; }
  }
  return out;
}

function main() {
  const args = parseCliArgs(process.argv.slice(2));
  const result = checkV2(args);
  if (result.warnings.length > 0) {
    result.warnings.forEach((w) => console.log('WARN:', w));
  }
  if (!result.ok) {
    result.errors.forEach((e) => console.error('ERROR:', e));
    console.error('CHECK FAILED (' + result.errors.length + ' errors)');
    process.exitCode = 1;
    return;
  }
  console.log('OK v2 entries=' + result.entryCount + (result.checkedGrades.length ? ' grades=' + result.checkedGrades.join(',') : ''));
}

module.exports = {
  checkV2,
  loadApp17Vm,
  parseGrades,
  isPdLicense,
  VALID_MODES,
  LEGACY_PHONO_CHARS,
};

if (require.main === module) {
  try {
    main();
  } catch (err) {
    console.error('FATAL:', err && err.stack ? err.stack : err);
    process.exitCode = 1;
  }
}
