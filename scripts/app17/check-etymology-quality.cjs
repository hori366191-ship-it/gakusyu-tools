#!/usr/bin/env node
'use strict';

/**
 * app17 ゲート 1: 字源品質の自動チェッカー
 *
 * 正本: docs/app17-字源品質基準と再設計.md 第 3 章（ゲート 1）
 * - 検査 1: 禁止モチーフ検査（解説文・originNote・原形絵 SVG コメント・部品ラベル）
 * - 検査 2: 共通部首統一検査（対象部首を持つ合体字が illustrationParts を使っているか）
 * - 検査 3: 三者整合・歴史ジャンプ検査（解説文・Stage 1 古文字・原形絵・historyJump）
 *
 * 使い方:
 *   node scripts/app17/check-etymology-quality.cjs
 *   node scripts/app17/check-etymology-quality.cjs --grade=1
 *   node scripts/app17/check-etymology-quality.cjs --grade=1,2 --chars=四,年
 *   node scripts/app17/check-etymology-quality.cjs --json-out scripts/app17/.cache/qa.json
 *   node scripts/app17/check-etymology-quality.cjs --fail-on-issues
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..', '..');
const APP_DIR = path.join(ROOT, 'site', 'app17');
const INDEX_HTML = path.join(APP_DIR, 'index.html');

const SCRIPT_RE = /<script\s+src="\.\/((?:data\/[^"]+|kanji-data|morph|v2\/[^"]+)\.js)"><\/script>/g;

/** 禁止モチーフ語（docs/app17-字源品質基準と再設計.md 3.1 準拠） */
const BANNED_MOTIF_WORDS = [
  '吹き出し',
  'ふきだし',
  '眼鏡',
  'メガネ',
  '雑誌',
  '本立て',
  '看板',
  '半券',
  '横断歩道',
  '信号',
  '時計',
  'ノート',
  '黒板',
  'ペン',
  '鉛筆',
  'ハート',
  'リボン',
  'ブーツ',
  '電球',
  '掛け軸',
  '巻物',
  '音符記号',
  '音札',
  '交差した筆',
  '二本の筆',
];

/** 対象主要部首（3.2 準拠） */
const TARGET_RADICALS = [
  '言', '氵', '木', '亻', '糸', '宀', '辶', '扌', '阝', '口',
  '禾', '艹', '日', '人', '土', '貝', '心', '竹', '广', '力',
  '金', '火', '女', '月', '目', '足', '刀', '車', '馬', '門', '雨',
  '田',
];

const TARGET_RADICAL_SET = new Set(TARGET_RADICALS);

/** 部首の異体字・偏旁形を正本の部首へ寄せる */
const RADICAL_ALIASES = {
  '水': '氵', '氵': '氵',
  '言': '言', '訁': '言', '讠': '言',
  '木': '木',
  '人': '亻', '亻': '亻',
  '糸': '糸', '糹': '糸', '纟': '糸',
  '宀': '宀',
  '辵': '辶', '辶': '辶',
  '手': '扌', '扌': '扌',
  '阜': '阝', '邑': '阝', '阝': '阝', '⻖': '阝', '⻏': '阝',
  '口': '口', '器口': '口', '禾': '禾',
  '艸': '艹', '艹': '艹',
  '日': '日', '土': '土',
  '貝': '貝', '贝': '貝',
  '心': '心', '忄': '心',
  '竹': '竹', '⺮': '竹',
  '广': '广', '力': '力',
  '金': '金', '釒': '金', '钅': '金',
  '火': '火', '灬': '火',
  '女': '女',
  '月': '月', '肉': '月',
  '目': '目', '足': '足',
  '刀': '刀', '刂': '刀',
  '車': '車', '车': '車',
  '馬': '馬', '马': '馬',
  '門': '門', '门': '門',
  '雨': '雨', '田': '田',
  // 玉（3粒の玉）と王（斧）は字源が異なるため同一視しない
  '玉': '玉',
};

const VALID_JUMP_KINDS = ['replace', 'erode', 'simplify', 'add'];

/** 字源そのものが該当する正当な例外（最小ホワイトリスト） */
const MOTIF_WHITELIST = {
  '冊': new Set(['巻物', '掛け軸', '竹簡', '木簡']),
  '典': new Set(['巻物', '掛け軸', '竹簡', '木簡']),
  '編': new Set(['巻物', '掛け軸', '竹簡', '木簡']),
  '中': new Set(['旗']),
};

/** 解説文中の正当な熟語例示（illustrationSvg では依然として禁止） */
const TEXT_COMPOUND_WHITELIST = {
  '板': new Set(['黒板', '看板']),
  '筆': new Set(['鉛筆']),
  '信': new Set(['信号']),
  '雑': new Set(['雑誌']),
};

function escapeRegExp(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const BANNED_PATTERNS = BANNED_MOTIF_WORDS.map((word) => {
  if (word === '交差した筆') {
    return { word, re: /交差した[^。\n]{0,12}筆/ };
  }
  if (word === '二本の筆') {
    return { word, re: /(?:二本|２本|2本)の[^。\n]{0,6}筆/ };
  }
  if (word === '本立て') {
    // 「三本立てて」などの動詞表現（数詞＋本＋立てて）の誤検知を回避する
    return { word, re: /本立て(?!て)/ };
  }
  return { word, re: new RegExp(escapeRegExp(word)) };
});

let cachedWin = null;

function loadApp17Vm() {
  const indexHtml = fs.readFileSync(INDEX_HTML, 'utf8');
  const files = [];
  SCRIPT_RE.lastIndex = 0;
  let m;
  while ((m = SCRIPT_RE.exec(indexHtml)) !== null) files.push(m[1]);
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
    Boolean,
    Date,
    Error,
    TypeError,
    parseFloat,
    parseInt,
    isNaN,
    isFinite,
  };
  ctx.globalThis = ctx;
  ctx.self = ctx.window;
  vm.createContext(ctx);
  for (const rel of files) {
    const full = path.join(APP_DIR, rel);
    let code;
    try {
      code = fs.readFileSync(full, 'utf8');
    } catch (err) {
      // 並行作業中に index だけ先に更新された場合でも落ちないようにする
      continue;
    }
    try {
      vm.runInContext(code, ctx, { filename: rel });
    } catch (err) {
      // 個別スクリプトの読込失敗は致命的でなければ続行する
      if (process.env.APP17_QA_DEBUG) console.error('VM load warn:', rel, err.message);
    }
  }
  return ctx.window;
}

function getApp17Context() {
  if (!cachedWin) cachedWin = loadApp17Vm();
  return cachedWin;
}

const v2IndexCache = new WeakMap();

function buildV2Index(win) {
  if (v2IndexCache.has(win)) return v2IndexCache.get(win);
  const map = new Map();
  const add = (entry) => {
    if (entry && typeof entry === 'object' && typeof entry.char === 'string') {
      if (!map.has(entry.char)) map.set(entry.char, entry);
    }
  };
  const src = win.APP17_V2_ITEMS;
  if (Array.isArray(src)) src.forEach(add);
  else if (src && typeof src === 'object') Object.keys(src).forEach((k) => add(src[k]));
  const entries = win.APP17_V2_ENTRIES;
  if (entries && typeof entries === 'object') {
    if (Array.isArray(entries)) entries.forEach(add);
    else Object.keys(entries).forEach((k) => add(entries[k]));
  }
  v2IndexCache.set(win, map);
  return map;
}

function getV2Item(win, char) {
  const engine = win.APP17V2Engine;
  if (engine && typeof engine.getV2Entry === 'function') {
    try {
      const entry = engine.getV2Entry(char);
      if (entry) return entry;
    } catch (err) { /* fall through */ }
  }
  return buildV2Index(win).get(char) || null;
}

function getAncientGlyph(win, char) {
  const engine = win.APP17V2Engine;
  if (engine && typeof engine.getAncientGlyph === 'function') {
    try {
      const g = engine.getAncientGlyph(char);
      if (g) return g;
    } catch (err) { /* fall through */ }
  }
  const glyphs = win.APP17_V2_ANCIENT_GLYPHS || {};
  return glyphs[char] || null;
}

function getHistoryJump(win, char, item, v2) {
  const engine = win.APP17V2Engine;
  let jump = null;
  if (engine && typeof engine.getHistoryJump === 'function') {
    try {
      jump = engine.getHistoryJump(char);
    } catch (err) { jump = null; }
  }
  if (!jump && win.APP17_V2_HISTORY_JUMPS && win.APP17_V2_HISTORY_JUMPS[char]) {
    jump = win.APP17_V2_HISTORY_JUMPS[char];
  }
  if (!jump && item && item.historyJump) jump = item.historyJump;
  if (!jump && v2 && v2.historyJump) jump = v2.historyJump;
  return jump && typeof jump === 'object' ? jump : null;
}

function getStagePlan(win, item, v2) {
  const engine = win.APP17V2Engine;
  if (!engine || typeof engine.buildStagePlan !== 'function') return null;
  try {
    return engine.buildStagePlan(v2 || item);
  } catch (err) {
    try { return engine.buildStagePlan(item); } catch (err2) { return null; }
  }
}

function collectStrings(value, out, depth) {
  const d = depth == null ? 0 : depth;
  if (d > 8 || value == null) return out;
  if (typeof value === 'string') {
    if (value.trim()) out.push(value);
    return out;
  }
  if (Array.isArray(value)) {
    for (const v of value) collectStrings(v, out, d + 1);
    return out;
  }
  if (typeof value === 'object') {
    for (const k of Object.keys(value)) {
      // メタ情報ではなく本文テキストだけを拾う
      collectStrings(value[k], out, d + 1);
    }
  }
  return out;
}

function getOriginNote(win, item) {
  const notes = (win.KANJI_ORIGIN_DATA && win.KANJI_ORIGIN_DATA.originNotes) || {};
  if (item && item.noteKey && notes[item.noteKey]) return notes[item.noteKey];
  if (item && notes[item.char]) return notes[item.char];
  return null;
}

function getOriginNoteText(win, item) {
  const arr = [];
  const note = getOriginNote(win, item);
  if (note) collectStrings(note, arr, 0);
  if (item && typeof item.note === 'string' && item.note.trim()) arr.push(item.note);
  return arr.join('\n');
}

function memoPartsToText(memoParts) {
  if (!Array.isArray(memoParts)) return '';
  return memoParts.map((p) => {
    if (typeof p === 'string') return p;
    if (p && typeof p.text === 'string') return p.text;
    return '';
  }).join('');
}

function normalizeGrades(grades) {
  if (grades == null || grades === '' || (Array.isArray(grades) && grades.length === 0)) {
    return [1, 2, 3, 4, 5, 6];
  }
  let raw = grades;
  if (typeof raw === 'string') raw = raw.split(/[,、\s]+/);
  else if (typeof raw === 'number') raw = [raw];
  if (!Array.isArray(raw)) raw = [raw];
  const out = [];
  for (const g of raw) {
    const n = Number(g);
    if (Number.isInteger(n) && n >= 1 && n <= 6 && out.indexOf(n) < 0) out.push(n);
  }
  return out.length ? out : [1, 2, 3, 4, 5, 6];
}

function normalizeChars(chars) {
  if (chars == null || chars === '') return null;
  let raw = chars;
  if (typeof raw === 'string') raw = raw.split(/[,、\s]+/);
  if (!Array.isArray(raw)) return null;
  const list = raw.map((c) => String(c).trim()).filter(Boolean);
  return list.length ? list : null;
}

function normalizePartChar(part) {
  if (part == null) return '';
  const s = String(part).trim();
  if (!s) return '';
  return RADICAL_ALIASES[s] || (s.length === 1 ? s : '');
}

function componentGlyphList(v2) {
  if (!v2 || !Array.isArray(v2.components)) return [];
  return v2.components.map((c) => (c && typeof c === 'object' ? c.glyph : c)).filter(Boolean).map(String);
}

function componentIncludes(list, target) {
  const tgt = String(target || '').trim();
  if (!tgt) return false;
  const tgtNorm = normalizePartChar(tgt);
  for (const g of list) {
    if (g === tgt) return true;
    const gn = normalizePartChar(g);
    if (tgtNorm && gn && tgtNorm === gn) return true;
    // 部品が複数文字（例: 音符が2字）の場合は包含で判定
    if (g.includes(tgt)) return true;
  }
  return false;
}

function extractQuotedSingleChars(text) {
  if (!text) return [];
  const out = [];
  const re = /[「『]([^」』]{1,4})[」』]/g;
  let m;
  while ((m = re.exec(text)) !== null) {
    const token = m[1].trim();
    if (/^[\u3400-\u9fff]$/.test(token)) out.push(token);
  }
  return Array.from(new Set(out));
}

function findBannedHits(char, grade, field, text) {
  const hits = [];
  if (!text || typeof text !== 'string') return hits;
  const allowed = MOTIF_WHITELIST[char] || null;
  const compoundAllowed = (field !== 'illustrationSvg') ? (TEXT_COMPOUND_WHITELIST[char] || null) : null;
  const seen = new Set();
  for (const p of BANNED_PATTERNS) {
    if (allowed && allowed.has(p.word)) continue;
    if (compoundAllowed && compoundAllowed.has(p.word)) continue;
    if (seen.has(p.word)) continue;
    const re = new RegExp(p.re.source, p.re.flags.indexOf('g') >= 0 ? p.re.flags : p.re.flags + 'g');
    const m = re.exec(text);
    if (!m) continue;
    seen.add(p.word);
    const start = Math.max(0, m.index - 20);
    const end = Math.min(text.length, m.index + m[0].length + 20);
    const snippet = text.slice(start, end).replace(/\s+/g, ' ').trim();
    hits.push({ char, grade, field, word: p.word, snippet });
  }
  return hits;
}

function getGlyphOriginalForms(win, char, item, v2) {
  const forms = new Set();
  const add = (v) => { if (typeof v === 'string' && v.trim()) forms.add(v.trim()); };
  if (item) add(item.originalForm);
  if (v2) add(v2.originalForm);
  const g = getAncientGlyph(win, char);
  if (g) {
    add(g.originalForm);
    if (Array.isArray(g.eras)) g.eras.forEach((e) => { if (e) add(e.originalForm); });
  }
  return Array.from(forms);
}

function checkEtymologyQuality(options = {}) {
  const win = options.window || options.win || getApp17Context();
  const grades = normalizeGrades(options.grades != null ? options.grades : options.grade);
  const gradeSet = new Set(grades);
  const charList = normalizeChars(options.chars);
  const charSet = charList ? new Set(charList) : null;

  const allItems = (win.KANJI_ORIGIN_DATA && Array.isArray(win.KANJI_ORIGIN_DATA.items))
    ? win.KANJI_ORIGIN_DATA.items
    : [];
  const items = allItems.filter((it) => {
    if (!it || typeof it.char !== 'string') return false;
    if (options.grades != null || options.grade != null) {
      if (!gradeSet.has(Number(it.grade))) return false;
    } else if (charSet) {
      // --chars のみ指定時は全学年から探す（grades 指定が無い場合）
    } else if (!gradeSet.has(Number(it.grade))) {
      return false;
    }
    if (charSet && !charSet.has(it.char)) return false;
    return true;
  });

  const bannedMotifHits = [];
  const radicalUnificationIssues = [];
  const consistencyIssues = [];
  const historyJumpIssues = [];
  const byChar = {};

  for (const item of items) {
    const char = item.char;
    const grade = Number(item.grade);
    const v2 = getV2Item(win, char);
    const issues = [];

    // ── 検査 1: 禁止モチーフ検査 ──
    const noteText = getOriginNoteText(win, item);
    const memoPartsText = memoPartsToText(item.memoParts);
    const componentLabels = (v2 && Array.isArray(v2.components) ? v2.components : [])
      .map((c) => (c && typeof c.label === 'string' ? c.label : ''))
      .filter(Boolean)
      .join(' / ');
    const fields = [
      ['memo', item.memo || ''],
      ['memoParts', memoPartsText],
      ['originNote', noteText],
      ['components', componentLabels],
    ];
    // Stage 0 イラスト前提の SVG 検査は小1・小2のみ実行する
    if (grade <= 2) {
      fields.push(['illustrationSvg', v2 && typeof v2.illustrationSvg === 'string' ? v2.illustrationSvg : '']);
    }
    for (const [field, text] of fields) {
      const hits = findBannedHits(char, grade, field, text);
      for (const h of hits) {
        bannedMotifHits.push(h);
        issues.push(`禁止モチーフ「${h.word}」(${h.field})`);
      }
    }

    // ── 検査 2: 共通部首統一検査（Stage 0 イラストありの小1・小2のみ） ──
    const jump = getHistoryJump(win, char, item, v2);
    const jumpBodyText = jump && typeof jump.body === 'string' ? jump.body : '';
    const mode = v2 && typeof v2.mode === 'string' ? v2.mode : '';
    const v2Glyphs = componentGlyphList(v2);
    const hasPartStructure = Boolean(
      item.semanticPart || item.phoneticPart || v2Glyphs.length > 0 ||
      (v2 && Array.isArray(v2.illustrationParts) && v2.illustrationParts.length > 0)
    );
    if (grade <= 2 && v2 && mode !== 'pictograph' && hasPartStructure) {
      const candidateRadicals = new Map();
      const addCandidateRadical = (raw) => {
        const s = String(raw || '').trim();
        const r = normalizePartChar(s);
        if (!r || !TARGET_RADICAL_SET.has(r)) return;
        if (!candidateRadicals.has(r)) candidateRadicals.set(r, new Set());
        candidateRadicals.get(r).add(r);
        if (s) candidateRadicals.get(r).add(s);
      };
      if (item.semanticPart) addCandidateRadical(item.semanticPart);
      for (const g of v2Glyphs) addCandidateRadical(g);
      const hasIllustrationParts = Array.isArray(v2.illustrationParts) && v2.illustrationParts.length > 0;
      const hasSingleSvg = typeof v2.illustrationSvg === 'string' && v2.illustrationSvg.trim().length > 0;
      const isLateAddedJump = Boolean(
        jump &&
        jump.kind === 'add' &&
        typeof jump.from !== 'boolean' &&
        Number.isFinite(Number(jump.from)) &&
        Number(jump.from) >= 1 &&
        jumpBodyText
      );
      if (candidateRadicals.size > 0 && !hasIllustrationParts && hasSingleSvg) {
        for (const [radical, rawTokens] of candidateRadicals.entries()) {
          // Stage 0（原形）〜Stage 1（最初期古文字）では一体象形であり、Stage 2 以降に後付け・形声化された部首は除外
          if (isLateAddedJump && Array.from(rawTokens).some((tok) => jumpBodyText.includes(tok))) {
            continue;
          }
          const entry = {
            char,
            grade,
            radical,
            reason: `共通部首「${radical}」を持つ合体字だが illustrationParts を使わず単体の illustrationSvg で描かれている`,
          };
          radicalUnificationIssues.push(entry);
          issues.push(entry.reason);
        }
      }
    }

    // ── 検査 3: 三者整合・歴史ジャンプ検査 ──
    const fullMemoText = [item.memo || '', memoPartsText].filter(Boolean).join('\n');
    const originalForms = getGlyphOriginalForms(win, char, item, v2);
    let planLazy = null;
    const getPlan = () => {
      if (planLazy === null) planLazy = getStagePlan(win, item, v2) || undefined;
      return planLazy || null;
    };

    const consistencyReasons = [];
    const explainedMissing = new Set();

    // 例1: semanticPart / phoneticPart と v2 components の食い違い
    for (const [label, rawPart] of [['semanticPart', item.semanticPart], ['phoneticPart', item.phoneticPart]]) {
      if (!rawPart) continue;
      const part = String(rawPart).trim();
      if (!part) continue;
      if (v2Glyphs.length > 0) {
        if (!componentIncludes(v2Glyphs, part)) {
          consistencyReasons.push(`${label}「${part}」が v2 components（${v2Glyphs.join('・')}）に含まれない`);
          explainedMissing.add(part);
        }
      } else if (mode && mode !== 'pictograph') {
        consistencyReasons.push(`${label}「${part}」があるが v2 components が未定義`);
        explainedMissing.add(part);
      }
    }

    // 音符（phoneticPart）が componentOrigins に登録されているか検査
    if (item.phoneticPart) {
      const ph = String(item.phoneticPart).trim();
      const compOrigins = win.KANJI_ORIGIN_DATA && win.KANJI_ORIGIN_DATA.componentOrigins;
      if (ph && compOrigins && typeof compOrigins === 'object' && !Object.prototype.hasOwnProperty.call(compOrigins, ph)) {
        consistencyReasons.push(`phoneticPart「${ph}」が componentOrigins に未登録`);
      }
    }

    // 例3（および例1 の解説文側）: 解説文が挙げる「◯」部品が components に無い
    if (mode !== 'pictograph' || /組み合わ|合わせ|合わさ/.test(fullMemoText)) {
      const quoted = extractQuotedSingleChars(fullMemoText);
      for (const q of quoted) {
        if (q === char) continue;
        if (componentIncludes(v2Glyphs, q)) continue;
        if (explainedMissing.has(q)) continue;
        // a) 旧字・本字（圓/氣/學 等）の字名としての言及は部品欠落ではない
        if (originalForms.some((f) => f === q || f.indexOf(q) >= 0 || normalizePartChar(f) === normalizePartChar(q))) continue;
        // b) ④ 部品後付け（add）で、後から加わった部品を歴史ジャンプ本文が説明している場合は正当
        if (jump && jump.kind === 'add' && jumpBodyText.indexOf(q) >= 0) continue;
        if (item.semanticPart && normalizePartChar(item.semanticPart) === normalizePartChar(q)) continue;
        if (item.phoneticPart && normalizePartChar(item.phoneticPart) === normalizePartChar(q)) continue;
        consistencyReasons.push(`解説文が挙げる部品「${q}」が v2 components（${v2Glyphs.length ? v2Glyphs.join('・') : 'なし'}）と一致しない`);
        explainedMissing.add(q);
      }
    }

    // 例2: 「口の形の枠＋八」を語るのに Stage 1／原形絵が横画4本（亖系）で亖への言及が無い
    const svgText = v2 && typeof v2.illustrationSvg === 'string' ? v2.illustrationSvg : '';
    const talksFrameAndEight = /(口|枠)/.test(fullMemoText) && /八/.test(fullMemoText);
    if (talksFrameAndEight) {
      const rowMarkers = (svgText.match(/(?:一|二|三|四|五|六|七|八|九|十|\d+)\s*(?:段目|本目)/g) || []).length;
      const plan = getPlan();
      const stage1Label = plan && Array.isArray(plan.items) && plan.items[1]
        ? String(plan.items[1].label || '') : '';
      const shiPalace = /亖/.test(stage1Label) || /亖/.test(svgText) || /亖/.test(fullMemoText);
      const fourRows = rowMarkers >= 4 || (/一段目/.test(svgText) && /四段目/.test(svgText));
      const mentionsShi = /亖|4\s*本|四\s*本|四本|よっつ|横画|横線|棒/.test(fullMemoText);
      if ((shiPalace || fourRows) && !mentionsShi) {
        consistencyReasons.push('解説文は「口の形の枠＋八」を語るが、Stage 1 古文字／原形絵は横画4本（亖系）で、解説文に亖・4本への言及が無い');
      }
    }

    // 例4: 旧字・本字（originalForm）があるのに解説文で言及されていない
    let historyReasons = [];
    if (originalForms.length > 0) {
      const searchText = [fullMemoText, noteText].filter(Boolean).join('\n');
      for (const form of originalForms) {
        const mentioned = searchText.includes(form) ||
          /旧字|旧字体|本字|もとの字|もともと|舊|新字体|略し|略字|簡略/.test(searchText);
        if (!mentioned) {
          consistencyReasons.push(`旧字・本字「${form}」を持つが解説文に旧字・本字への言及が無い`);
        }
      }
      if (!jump) {
        historyReasons.push(`旧字・本字「${originalForms.join('・')}」があるが historyJump が未登録`);
      }
    }

    for (const reason of consistencyReasons) {
      consistencyIssues.push({
        char,
        grade,
        reason,
        memo: item.memo || '',
        v2Summary: v2Glyphs.length ? v2Glyphs.join('・') : 'components なし',
      });
      issues.push(reason);
    }

    // 例5: historyJump の妥当性
    if (jump) {
      const plan = getPlan();
      const stopsLen = plan && Array.isArray(plan.stops) ? plan.stops.length : 0;
      const from = jump.from;
      const to = jump.to;
      const outOfRange = !Number.isInteger(from) || !Number.isInteger(to) ||
        from < 0 || to <= from || (stopsLen > 0 && to >= stopsLen);
      if (outOfRange) {
        historyReasons.push(`historyJump の区間 (${from}..${to}) が stops（length=${stopsLen}）の範囲外`);
      }
      if (jump.kind && VALID_JUMP_KINDS.indexOf(jump.kind) < 0) {
        historyReasons.push(`historyJump の kind「${jump.kind}」が不正`);
      }
      if (jump.kind === 'replace') {
        if (jump.strong !== true) {
          historyReasons.push('kind="replace" なのに strong !== true（別字交代の強調が欠落）');
        }
        if (typeof jump.pill !== 'string' || !jump.pill.trim()) {
          historyReasons.push('kind="replace" なのに pill が欠落');
        }
        if (typeof jump.body !== 'string' || !jump.body.trim()) {
          historyReasons.push('kind="replace" なのに body が欠落');
        }
      }
    }

    for (const reason of historyReasons) {
      historyJumpIssues.push({ char, grade, reason });
      issues.push(reason);
    }

    byChar[char] = {
      grade,
      category: item.category || '',
      issues,
    };
  }

  const summary = {
    checkedCount: items.length,
    bannedMotifCount: bannedMotifHits.length,
    radicalUnificationCount: radicalUnificationIssues.length,
    consistencyCount: consistencyIssues.length,
    historyJumpCount: historyJumpIssues.length,
    totalIssues: bannedMotifHits.length + radicalUnificationIssues.length +
      consistencyIssues.length + historyJumpIssues.length,
  };

  return {
    summary,
    bannedMotifHits,
    radicalUnificationIssues,
    consistencyIssues,
    historyJumpIssues,
    byChar,
  };
}

function parseCliArgs(argv) {
  const out = { grades: null, chars: null, jsonOut: null, failOnIssues: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--fail-on-issues') { out.failOnIssues = true; continue; }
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
    if (a === '--json-out') {
      if (argv[i + 1] !== undefined) out.jsonOut = argv[++i];
      continue;
    }
    if (a.startsWith('--json-out=')) { out.jsonOut = a.slice('--json-out='.length); continue; }
    if (a === '--help' || a === '-h') out.help = true;
  }
  return out;
}

function main() {
  const args = parseCliArgs(process.argv.slice(2));
  if (args.help) {
    console.log('Usage: node scripts/app17/check-etymology-quality.cjs [--grade=1[,2...]] [--chars=四,年] [--json-out <path>] [--fail-on-issues]');
    return;
  }
  const opts = {};
  if (args.grades != null) opts.grades = args.grades;
  if (args.chars != null) opts.chars = args.chars;
  const report = checkEtymologyQuality(opts);

  if (args.jsonOut) {
    const outPath = path.resolve(process.cwd(), args.jsonOut);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, JSON.stringify(report, null, 2), 'utf8');
  }

  const s = report.summary;
  console.log(
    'app17 etymology QA summary: checked=' + s.checkedCount +
    ' bannedMotif=' + s.bannedMotifCount +
    ' radicalUnification=' + s.radicalUnificationCount +
    ' consistency=' + s.consistencyCount +
    ' historyJump=' + s.historyJumpCount +
    ' totalIssues=' + s.totalIssues
  );
  if (s.bannedMotifCount > 0) {
    console.log('  bannedMotif hits: ' + report.bannedMotifHits.map((h) => `${h.char}(${h.field}:${h.word})`).join(', '));
  }
  if (s.radicalUnificationCount > 0) {
    console.log('  radical unification: ' + report.radicalUnificationIssues.map((h) => `${h.char}(${h.radical})`).join(', '));
  }
  if (s.consistencyCount > 0) {
    console.log('  consistency: ' + report.consistencyIssues.map((h) => `${h.char}(${h.reason})`).join(' / '));
  }
  if (s.historyJumpCount > 0) {
    console.log('  historyJump: ' + report.historyJumpIssues.map((h) => `${h.char}(${h.reason})`).join(' / '));
  }

  if (args.failOnIssues && s.totalIssues > 0) {
    process.exitCode = 1;
  }
}

module.exports = {
  checkEtymologyQuality,
  BANNED_MOTIF_WORDS,
  TARGET_RADICALS,
  // レビューシート生成などから再利用する補助 API
  loadApp17Vm,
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
};

if (require.main === module) {
  try {
    main();
  } catch (err) {
    console.error('FATAL:', err && err.stack ? err.stack : err);
    process.exitCode = 1;
  }
}
