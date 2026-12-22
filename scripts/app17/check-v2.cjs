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

  const seenChars = new Set();
  const checkedGlyphObjects = new WeakSet();
  const checkedMarkupObjects = new WeakSet();

  const verifyMarkupAndLicense = (label, obj) => {
    if (!obj || typeof obj !== 'object') return;
    if (checkedMarkupObjects.has(obj)) return;
    checkedMarkupObjects.add(obj);
    if (typeof obj.markup === 'string') {
      if (hasUnnormalizedMarkup(obj.markup)) {
        err(`[${label}] markup が未正規化です（#000 / inkscape: / <metadata）`);
      }
    }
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

    // 原形イラスト（1枚絵 or 部品合成）
    const hasWhole = engine.hasWholeIllustration(entry);
    if (!hasWhole) {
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

    // ステージ計画
    const plan = engine.buildStagePlan(entry);
    if (!plan || plan.hasGlyph !== true) {
      err(`[${ch}] buildStagePlan.hasGlyph が true ではありません`);
    } else if (!(plan.N >= 3)) {
      err(`[${ch}] buildStagePlan.N が 3 未満です: ${plan.N}`);
    } else if (!Array.isArray(plan.stops) || plan.stops.length !== plan.N) {
      err(`[${ch}] buildStagePlan.stops の長さが N と一致しません`);
    } else {
      if (plan.stops[0] !== 0) err(`[${ch}] buildStagePlan.stops[0] が 0 ではありません: ${plan.stops[0]}`);
      if (plan.stops[plan.N - 1] !== 1) err(`[${ch}] buildStagePlan.stops[N-1] が 1 ではありません: ${plan.stops[plan.N - 1]}`);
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
