#!/usr/bin/env node
'use strict';

/**
 * app17 — KanjiVG 原本 SVG から形声文字の画別役割（semantic / phonetic）を抽出するユーティリティ
 *
 * 対象: scripts/app17/.cache/kanjivg/<5桁小文字hex>.svg（KanjiVG 原本 XML）
 * 用途: 小4〜小6の軽量 v1 メタデータ（site/app17/data/grade4-*.js 等）の strokes[].role を
 *       100% 画数一致で算出・検証する。
 *
 * 使い方（CLI）:
 *   node scripts/app17/kvg-role-extractor.cjs 課 形声 言 果
 *   node scripts/app17/kvg-role-extractor.cjs --char=課 --category=形声 --semantic=言 --phonetic=果
 *   node scripts/app17/kvg-role-extractor.cjs --json='{"char":"課","category":"形声","semanticPart":"言","phoneticPart":"果"}'
 *   node scripts/app17/kvg-role-extractor.cjs 課 形声 言 果 --override='{"semantic":[1,2,3,4,5,6,7],"phonetic":[8,9,10,11,12,13,14,15]}'
 *   node scripts/app17/kvg-role-extractor.cjs 語 会意
 *
 * 使い方（Node CommonJS）:
 *   const { extractRoles, extractRolesArray, loadKvgTree, parseKvgSvg } = require('./kvg-role-extractor.cjs');
 *   const result = extractRoles('課', { category: '形声', semanticPart: '言', phoneticPart: '果' });
 *   result.roles // ['semantic','semantic',...,'phonetic',...]
 *
 * ルール:
 * - category === '形声' 以外（象形・指事・会意）: 全画 'main'。
 * - category === '形声': 意符（semanticPart）に属する画を 'semantic'、音符（phoneticPart）に属する画を
 *   'phonetic' に分類する。KanjiVG の <g kvg:element=... kvg:original=... kvg:radical=... kvg:phon=...>
 *   ツリーと <path id="kvg:XXXXX-sN"> の所属から自動判定し、部首等価テーブル（氵↔水, 艹↔艸, 亻↔人,
 *   扌↔手, 阝↔阜/邑, 辶↔辵, 礻↔示, 衤↔衣, 飠↔食, 灬↔火, 忄↔心, 犭↔犬, 刂↔刀, 攵↔攴 等）で照合する。
 * - 自動判定で semantic または phonetic が 0 画になる場合は、(1) 呼び出し側の override（明示的インデックス）、
 *   (2) 抽出器内蔵の例外オーバーライド、(3) 未一致画を反対側へ補完するフォールバック、の順で解決する。
 * - 形声文字は必ず semantic >= 1 かつ phonetic >= 1、非形声文字は全画 'main' になることを保証する
 *   （解決不能な不整合は例外を投げる）。
 */

const fs = require('fs');
const path = require('path');

const DEFAULT_CACHE_DIR = path.join(__dirname, '.cache', 'kanjivg');
const VALID_ROLES = ['semantic', 'phonetic', 'main'];
const PHONO_CATEGORY = '形声';
const NON_PHONO_CATEGORIES = ['象形', '指事', '会意'];

// 部首・偏旁の等価テーブル（同じ意味部品の字形ゆれ・変形を同一視する）
const RADICAL_EQUIV_GROUPS = [
  ['艹', '艸', '⺿', '⺾', '⻀'],
  ['水', '氵', '氺'],
  ['言', '訁', '讠'],
  ['糸', '糹', '纟'],
  ['金', '釒', '钅', '𨤍'],
  ['手', '扌', '龵'],
  ['心', '忄', '㣺', '⺗'],
  ['火', '灬', '炏'],
  ['犬', '犭', '⺨'],
  ['玉', '王', '𤣩'],
  ['肉', '月'],
  ['辵', '辶', '⻌', '⻍'],
  ['示', '礻', '⺬'],
  ['衣', '衤'],
  ['食', '飠', '饣', '𩙿'],
  ['刀', '刂'],
  ['人', '亻', '𠆢', '⺅'],
  ['竹', '⺮', '𥫗'],
  ['攵', '攴'],
  ['阜', '阝', '⻖'],
  ['邑', '阝', '⻏'],
  ['老', '耂'],
  ['爪', '爫', '⺥'],
  ['牛', '牜', '⺧'],
  ['欠', '⺈'],
  ['矦', '侯'],
  ['网', '罒', '⺲', '網'],
  ['頁', '页', '⺞'],
  ['見', '见'],
  ['貝', '贝'],
  ['馬', '马', '⺫'],
  ['鳥', '鸟'],
  ['魚', '鱼'],
  ['車', '车'],
  ['門', '门'],
  ['長', '长'],
  ['風', '风'],
  ['雨', '⻗'],
  ['青', '靑'],
  ['麦', '麥'],
  ['黄', '黃'],
  ['黒', '黑'],
  ['斉', '齊'],
  ['歯', '齒'],
  ['竜', '龍']
];

// 左は阜（こざとへん）、右は邑（おおざと）として扱う
const LEFT_RADICAL_KUNI = ['阝', '⻖'];
const RIGHT_RADICAL_KUNI = ['阝', '⻏'];

// 自動判定で片方が 0 画になる例外字の内蔵オーバーライド（1始まりの画番号）
// 新学年で例外が見つかった場合はここに追記するか、呼び出し側の override で指定する。
const EXCEPTION_OVERRIDES = {
  // 徳: 彳（意符）+ 㥁（音符 = 直＋心）。KanjiVG の kvg:phon は「直」部分にしか付かないため、
  // 心（11〜14画）も音符側へ含める明示指定（1始まりの画番号）。
  徳: { semantic: [1, 2, 3], phonetic: [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14] }
};

function normalizeTextPart(s) {
  return String(s == null ? '' : s).trim();
}

// 音符属性の字形ゆれ（末尾のラテン文字 V 等の異体印）を落とす
function normalizePhonValue(s) {
  return normalizeTextPart(s).replace(/[A-Za-z]+$/g, '').trim();
}

function normalizeRadical(s) {
  const str = normalizeTextPart(s);
  if (!str) return '';
  for (const grp of RADICAL_EQUIV_GROUPS) {
    if (grp.includes(str)) return grp[0];
  }
  return str;
}

// 位置依存の正規化（阝 を 阜/邑 に振り分け）
function normalizeRadicalAt(s, position) {
  const str = normalizeTextPart(s);
  if (!str) return '';
  if (LEFT_RADICAL_KUNI.includes(str) && position === 'left') return '阜';
  if (RIGHT_RADICAL_KUNI.includes(str) && position === 'right') return '邑';
  return normalizeRadical(str);
}

function sameRadical(a, b) {
  const na = normalizeRadical(a);
  const nb = normalizeRadical(b);
  return Boolean(na && nb && na === nb);
}

// 候補（KanjiVG の部品名）と対象部品（semanticPart / phoneticPart）の照合
function partMatches(candidate, target, position) {
  const c = normalizeTextPart(candidate);
  const t = normalizeTextPart(target);
  if (!c || !t) return false;

  // 対象が複数部品の連結（例: '言+吾'）なら、いずれかの部品に一致したら true
  if (t.includes('+')) {
    return t.split('+').some(function (piece) { return partMatches(c, piece.trim(), position); });
  }

  // 位置情報を考慮した 阝（阜/邑）の照合
  const nc = normalizeRadicalAt(c, position);
  const nt = normalizeRadicalAt(t, position);
  if (nc && nt && nc === nt) return true;

  // 対象が「阝」単体の場合は左右どちらでも一致とみなす
  if ((t === '阝' || t === '⻖' || t === '⻏') && (c === '阝' || c === '⻖' || c === '⻏')) {
    return true;
  }
  // 対象が「阜」または「邑」で、候補が位置不明の「阝」の場合も一致扱い
  if ((t === '阜' || t === '邑') && c === '阝') return true;

  return false;
}

function svgPathForChar(char, cacheDir) {
  if (!char || typeof char !== 'string') throw new Error('svgPathForChar: char is required');
  const hex = char.codePointAt(0).toString(16).padStart(5, '0');
  return path.join(cacheDir || DEFAULT_CACHE_DIR, hex + '.svg');
}

function parseAttrs(attrStr) {
  const attrs = {};
  const re = /([:\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
  let m;
  while ((m = re.exec(attrStr || '')) !== null) {
    attrs[m[1]] = m[2] !== undefined ? m[2] : m[3];
  }
  return attrs;
}

/**
 * KanjiVG SVG 文字列を解析し、group ツリー（祖先チェーン付き）と path ストロークを返す。
 * 返値: { char, totalStrokes, strokes: [{ index, number, id, d, ancestors: [group...] }] }
 */
function parseKvgSvg(svg) {
  const source = String(svg || '').replace(/<!--[\s\S]*?-->/g, '');
  const tagRe = /<\s*(\/?)\s*([a-zA-Z][\w:-]*)((?:"[^"]*"|'[^']*'|[^>])*?)(\/?)\s*>/g;
  const stack = [];
  const groups = [];
  const strokeList = [];
  let m;
  let rootChar = null;

  while ((m = tagRe.exec(source)) !== null) {
    const closing = m[1] === '/';
    const rawName = m[2];
    const localName = rawName.includes(':') ? rawName.split(':').pop() : rawName;
    const attrStr = m[3] || '';
    const selfClose = m[4] === '/';

    if (localName !== 'g' && localName !== 'path') continue;

    if (closing) {
      if (localName === 'g') {
        if (stack.length > 0) stack.pop();
      }
      continue;
    }

    const attrs = parseAttrs(attrStr);

    if (localName === 'g') {
      const node = {
        attrs: attrs,
        element: normalizeTextPart(attrs['kvg:element']),
        original: normalizeTextPart(attrs['kvg:original']),
        radical: normalizeTextPart(attrs['kvg:radical']),
        phon: normalizeTextPart(attrs['kvg:phon']),
        position: normalizeTextPart(attrs['kvg:position']),
        variant: normalizeTextPart(attrs['kvg:variant']),
        partial: normalizeTextPart(attrs['kvg:partial']),
        depth: stack.length,
        parent: stack.length > 0 ? stack[stack.length - 1] : null,
        children: []
      };
      if (node.parent) node.parent.children.push(node);
      groups.push(node);
      if (!rootChar && node.element && groups.length <= 3) {
        // ルート要素は「文字そのもの」の name を持つ場合がある（例: kvg:element="課"）
        const rootCandidate = groups.find(function (g) { return g.depth === 1 && g.element; });
        if (rootCandidate) rootChar = rootCandidate.element;
      }
      stack.push(node);
      if (selfClose) stack.pop();
    } else {
      // path
      const id = normalizeTextPart(attrs.id);
      const sk = /-s(\d+)$/.exec(id);
      const number = sk ? Number(sk[1]) : null;
      const stroke = {
        number: number,
        id: id,
        d: normalizeTextPart(attrs.d),
        ancestors: stack.slice()
      };
      strokeList.push(stroke);
    }
  }

  strokeList.sort(function (a, b) {
    if (a.number !== null && b.number !== null) return a.number - b.number;
    if (a.number !== null) return -1;
    if (b.number !== null) return 1;
    return 0;
  });

  const strokes = strokeList.map(function (st, i) {
    st.index = i;
    return st;
  });

  // ルート文字の確定（要素を持つ最初の g の element）
  if (!rootChar) {
    const elGroup = groups.find(function (g) { return g.element; });
    rootChar = elGroup ? elGroup.element : null;
  }

  return {
    char: rootChar,
    totalStrokes: strokes.length,
    strokes: strokes,
    groups: groups
  };
}

function loadKvgTree(char, opts) {
  const o = opts || {};
  const cacheDir = o.cacheDir || DEFAULT_CACHE_DIR;
  const file = svgPathForChar(char, cacheDir);
  if (!fs.existsSync(file)) {
    throw new Error('KanjiVG SVG not found for ' + char + ': ' + file);
  }
  const svg = fs.readFileSync(file, 'utf8');
  const parsed = parseKvgSvg(svg);
  if (parsed.char !== char) {
    // ルート element が異体字表記等で一致しない場合でも、指定文字を優先する
    parsed.rootElement = parsed.char;
    parsed.char = char;
  }
  return parsed;
}

// 祖先グループから最も内側の一致候補を探す（root 文字そのもののグループは除外）
function findBestAncestorMatch(ancestors, target, char, matchMode) {
  let best = null;
  for (let i = 0; i < ancestors.length; i++) {
    const g = ancestors[i];
    // ルート文字自身（element === char）は部品一致の対象から外す
    if (g.element && g.element === char && g.depth <= 1) continue;

    const candidates = [];
    if (g.element) candidates.push(g.element);
    if (g.original) candidates.push(g.original);

    let matched = false;
    let exact = false;
    for (const cand of candidates) {
      if (partMatches(cand, target, g.position)) {
        matched = true;
        if (normalizeTextPart(cand) === normalizeTextPart(target)) exact = true;
        break;
      }
    }

    if (matchMode === 'phonetic') {
      if (g.phon) {
        const phonNorm = normalizePhonValue(g.phon);
        if (partMatches(g.phon, target, g.position) || partMatches(phonNorm, target, g.position)) {
          matched = true;
          exact = true;
        } else if (!matched && target) {
          // kvg:phon は付いているが表記が異なる場合（例: '監V'）も候補にする
          if (normalizeTextPart(target) && (phonNorm === normalizeTextPart(target) ||
              normalizePhonValue(target) === phonNorm)) {
            matched = true;
            exact = true;
          }
        }
      }
    }

    if (matched) {
      // 同じ部品名が入れ子にも現れる場合（例: 梨の音符「利」の中の「木」）は、
      // ルートに近い外側の部品を優先する（表層の意符・音符を採用）。
      const score = (exact ? 100 : 50) - g.depth;
      if (!best || score > best.score) {
        best = { group: g, depth: g.depth, exact: exact, score: score };
      }
    }
  }
  return best;
}

function validateRoleArray(roles, total) {
  if (!Array.isArray(roles)) throw new Error('roles must be an array');
  if (roles.length !== total) {
    throw new Error('roles length mismatch: expected ' + total + ', got ' + roles.length);
  }
  for (let i = 0; i < roles.length; i++) {
    if (!VALID_ROLES.includes(roles[i])) {
      throw new Error('invalid role at index ' + i + ': ' + roles[i]);
    }
  }
  return roles.slice();
}

// override を画別 role 配列へ正規化（1始まりの画番号指定、または完全配列を許可）
function normalizeOverride(override, total) {
  if (override === undefined || override === null) return null;

  if (Array.isArray(override)) {
    if (override.length === total && override.every(function (r) { return typeof r === 'string'; })) {
      return validateRoleArray(override, total);
    }
    // 数字だけの配列: 指定画を semantic、それ以外を phonetic とする（簡易指定）
    if (override.every(function (v) { return typeof v === 'number'; })) {
      const roles = new Array(total).fill('phonetic');
      for (const n of override) {
        if (n < 1 || n > total) throw new Error('override stroke number out of range: ' + n);
        roles[n - 1] = 'semantic';
      }
      return roles;
    }
    throw new Error('override array must be either full role strings or 1-based stroke numbers');
  }

  if (typeof override === 'object') {
    if (Array.isArray(override.roles)) {
      return validateRoleArray(override.roles, total);
    }
    const roles = new Array(total).fill(null);
    let specified = false;
    const maps = [
      ['semantic', 'semantic'],
      ['semanticStrokes', 'semantic'],
      ['semanticIndices', 'semantic'],
      ['phonetic', 'phonetic'],
      ['phoneticStrokes', 'phonetic'],
      ['phoneticIndices', 'phonetic'],
      ['main', 'main'],
      ['mainStrokes', 'main']
    ];
    for (const pair of maps) {
      const arr = override[pair[0]];
      if (Array.isArray(arr)) {
        specified = true;
        for (const n of arr) {
          if (typeof n !== 'number' || n < 1 || n > total) {
            throw new Error('override stroke number out of range: ' + n);
          }
          roles[n - 1] = pair[1];
        }
      }
    }
    const byStroke = override.strokes || override.byStroke || override.indexRoles;
    if (byStroke && typeof byStroke === 'object') {
      specified = true;
      for (const key of Object.keys(byStroke)) {
        const n = Number(key);
        const role = byStroke[key];
        if (!Number.isInteger(n) || n < 1 || n > total) {
          throw new Error('override stroke number out of range: ' + key);
        }
        if (!VALID_ROLES.includes(role)) throw new Error('invalid override role: ' + role);
        roles[n - 1] = role;
      }
    }
    if (!specified) return null;
    return roles; // null は後段で自動判定結果とマージ
  }

  throw new Error('unsupported override value');
}

function mergeOverrideRoles(autoRoles, overrideRoles) {
  if (!overrideRoles) return autoRoles.slice();
  const out = new Array(autoRoles.length);
  for (let i = 0; i < autoRoles.length; i++) {
    const ov = overrideRoles[i];
    out[i] = (ov === null || ov === undefined) ? autoRoles[i] : ov;
  }
  return out;
}

function countRoles(roles) {
  const counts = { semantic: 0, phonetic: 0, main: 0 };
  for (const r of roles) counts[r] = (counts[r] || 0) + 1;
  return counts;
}

function classifyPhonoByTree(tree, char, semanticPart, phoneticPart) {
  const total = tree.totalStrokes;
  const roles = new Array(total).fill(null);
  const warnings = [];
  let unmatched = [];

  for (let i = 0; i < tree.strokes.length; i++) {
    const st = tree.strokes[i];
    const sem = semanticPart ? findBestAncestorMatch(st.ancestors, semanticPart, char, 'semantic') : null;
    const pho = phoneticPart ? findBestAncestorMatch(st.ancestors, phoneticPart, char, 'phonetic') : null;

    if (sem && pho) {
      if (sem.score > pho.score) roles[i] = 'semantic';
      else if (pho.score > sem.score) roles[i] = 'phonetic';
      else if (sem.depth >= pho.depth) roles[i] = 'semantic';
      else roles[i] = 'phonetic';
    } else if (sem) {
      roles[i] = 'semantic';
    } else if (pho) {
      roles[i] = 'phonetic';
    } else {
      roles[i] = null;
      unmatched.push(i);
    }
  }

  // フォールバック1: 部品名の直接一致がなかった画を、kvg:phon の有無で音符へ寄せる
  if (unmatched.length > 0) {
    for (const i of unmatched) {
      const st = tree.strokes[i];
      const phonAncestor = st.ancestors.find(function (g) { return g.phon; });
      if (phonAncestor) roles[i] = 'phonetic';
    }
  }

  // フォールバック2: それでも未判定なら、片側が確定済みの場合は残りを反対側へ補完
  let semCount = roles.filter(function (r) { return r === 'semantic'; }).length;
  let phoCount = roles.filter(function (r) { return r === 'phonetic'; }).length;

  if (semCount === 0 && phoCount === 0) {
    // kvg:radical（general/tradit/nelson）や kvg:phon を手がかりに再試行
    for (let i = 0; i < tree.strokes.length; i++) {
      const st = tree.strokes[i];
      const phonAncestor = st.ancestors.find(function (g) { return g.phon; });
      const radicalAncestor = st.ancestors.find(function (g) { return g.radical && g.depth >= 1; });
      if (phonAncestor && radicalAncestor) {
        if (phonAncestor.depth >= radicalAncestor.depth) roles[i] = 'phonetic';
        else roles[i] = 'semantic';
      } else if (phonAncestor) roles[i] = 'phonetic';
      else if (radicalAncestor) roles[i] = 'semantic';
    }
    semCount = roles.filter(function (r) { return r === 'semantic'; }).length;
    phoCount = roles.filter(function (r) { return r === 'phonetic'; }).length;
  }

  // 片方だけ 0 画のとき、未判定画を反対側へ寄せる
  if (semCount === 0 && phoCount > 0) {
    for (let i = 0; i < total; i++) if (!roles[i]) roles[i] = 'semantic';
  } else if (phoCount === 0 && semCount > 0) {
    for (let i = 0; i < total; i++) if (!roles[i]) roles[i] = 'phonetic';
  } else if (semCount > 0 && phoCount > 0) {
    // 両側が確定していて未判定画が残る場合は、未判定画をまとめて画数の少ない側へ割り当てる
    const assignRole = semCount < phoCount ? 'semantic' : 'phonetic';
    for (let i = 0; i < total; i++) {
      if (roles[i]) continue;
      roles[i] = assignRole;
    }
  } else {
    // まだ両者 0 の場合は、画番号の前半を semantic、後半を phonetic とする最終フォールバック
    if (total >= 2) {
      const cut = Math.max(1, Math.floor(total / 2));
      for (let i = 0; i < total; i++) roles[i] = i < cut ? 'semantic' : 'phonetic';
      warnings.push('fallback-split-by-index applied');
    }
  }

  // 未判定が残っていたら補完（通常ここには来ない）
  for (let i = 0; i < total; i++) {
    if (!roles[i]) roles[i] = semCount <= phoCount ? 'semantic' : 'phonetic';
  }

  return { roles: roles, warnings: warnings };
}

function resolveSpec(char, category, semanticPart, phoneticPart, override, options) {
  // オブジェクト形式の単一引数も受理: extractRoles(char, { category, ... })
  if (category && typeof category === 'object' && !Array.isArray(category)) {
    const spec = category;
    return {
      char: char,
      category: spec.category,
      semanticPart: spec.semanticPart,
      phoneticPart: spec.phoneticPart,
      override: spec.override !== undefined ? spec.override : (override !== undefined ? override : spec.overrides),
      options: options || {}
    };
  }
  return {
    char: char,
    category: category,
    semanticPart: semanticPart,
    phoneticPart: phoneticPart,
    override: override,
    options: options || {}
  };
}

/**
 * 指定文字・カテゴリ・部品から画別ロールを算出する。
 * 引数:
 *   extractRoles(char, { category, semanticPart, phoneticPart, override }, options)
 *   extractRoles(char, category, semanticPart, phoneticPart, override, options)
 * 返値: { char, category, semanticPart, phoneticPart, strokeCount, roles, counts, source, warnings }
 */
function extractRoles(char, category, semanticPart, phoneticPart, override, options) {
  const spec = resolveSpec(char, category, semanticPart, phoneticPart, override, options);
  if (!spec.char || typeof spec.char !== 'string') throw new Error('extractRoles: char is required');
  const cat = normalizeTextPart(spec.category) || '会意';
  const opts = spec.options || {};
  const tree = opts.tree || loadKvgTree(spec.char, opts);
  const total = tree.totalStrokes;
  if (!total) throw new Error('extractRoles: no strokes found in KanjiVG SVG for ' + spec.char);

  // 非形声文字は全画 main
  if (cat !== PHONO_CATEGORY) {
    const roles = new Array(total).fill('main');
    // 非形声に override が渡された場合も role の妥当性だけ検証し、全 main を保証する
    if (spec.override !== undefined && spec.override !== null) {
      const ov = normalizeOverride(spec.override, total);
      if (ov && ov.some(function (r) { return r && r !== 'main'; })) {
        throw new Error('extractRoles: non-phono category "' + cat + '" for ' + spec.char + ' must be all main');
      }
    }
    return {
      char: spec.char,
      category: cat,
      semanticPart: spec.semanticPart || null,
      phoneticPart: spec.phoneticPart || null,
      strokeCount: total,
      roles: roles,
      counts: countRoles(roles),
      source: 'non-phono',
      warnings: []
    };
  }

  const semPart = normalizeTextPart(spec.semanticPart);
  const phoPart = normalizeTextPart(spec.phoneticPart);
  if (!semPart || !phoPart) {
    throw new Error('extractRoles: phono category requires semanticPart and phoneticPart for ' + spec.char);
  }

  // 1) 自動判定
  const autoRes = classifyPhonoByTree(tree, spec.char, semPart, phoPart);
  let roles = autoRes.roles.slice();
  const warnings = autoRes.warnings.slice();
  let source = 'auto';

  // 2) 呼び出し側の override（明示指定）
  let overrideRaw = spec.override;
  if ((overrideRaw === undefined || overrideRaw === null) && EXCEPTION_OVERRIDES[spec.char]) {
    overrideRaw = EXCEPTION_OVERRIDES[spec.char];
    source = 'builtin-exception';
  }
  if (overrideRaw !== undefined && overrideRaw !== null) {
    const overrideRoles = normalizeOverride(overrideRaw, total);
    if (overrideRoles) {
      roles = mergeOverrideRoles(roles, overrideRoles);
      source = 'override';
    }
  }

  let counts = countRoles(roles);

  // 3) 自動判定で片側が 0 画のままなら、明示 override がなかった場合に反対側へ補完する救済
  if ((counts.semantic === 0 || counts.phonetic === 0) && source !== 'override') {
    if (counts.semantic === 0) {
      // phonetic とされた画のうち、semanticPart の位置らしい最小画番号を semantic に移す救済は行わず、
      // 未判定画（main/null）のみを semantic にする
      let moved = false;
      for (let i = 0; i < total; i++) {
        if (!roles[i]) { roles[i] = 'semantic'; moved = true; }
      }
      if (!moved) {
        // 既に全画 phonetic なら、最初の画を semantic として救済（最終フォールバック）
        roles[0] = 'semantic';
        warnings.push('semantic-zero fallback: first stroke reassigned to semantic');
      }
    } else if (counts.phonetic === 0) {
      let moved = false;
      for (let i = 0; i < total; i++) {
        if (!roles[i]) { roles[i] = 'phonetic'; moved = true; }
      }
      if (!moved) {
        roles[total - 1] = 'phonetic';
        warnings.push('phonetic-zero fallback: last stroke reassigned to phonetic');
      }
    }
    counts = countRoles(roles);
  }

  // 4) 形声文字の不変条件を保証（満たせない場合は例外）
  if (!(counts.semantic >= 1 && counts.phonetic >= 1)) {
    throw new Error(
      'extractRoles: failed to classify phono roles for ' + spec.char +
      ' (semantic=' + counts.semantic + ', phonetic=' + counts.phonetic + ')'
    );
  }
  if (counts.main > 0) {
    // 形声では main を残さない（未判定は反対側へ寄せて解消する）
    for (let i = 0; i < total; i++) {
      if (roles[i] === 'main') {
        roles[i] = counts.semantic <= counts.phonetic ? 'semantic' : 'phonetic';
      }
    }
    counts = countRoles(roles);
    warnings.push('main roles normalized into semantic/phonetic for phono char');
  }

  return {
    char: spec.char,
    category: cat,
    semanticPart: semPart,
    phoneticPart: phoPart,
    strokeCount: total,
    roles: roles,
    counts: counts,
    source: source,
    warnings: warnings
  };
}

function extractRolesArray(char, category, semanticPart, phoneticPart, override, options) {
  return extractRoles(char, category, semanticPart, phoneticPart, override, options).roles;
}

// データ定義（v1 item）から直接ロールを算出
function extractRolesForItem(item, options) {
  if (!item || !item.char) throw new Error('extractRolesForItem: item.char is required');
  return extractRoles(item.char, {
    category: item.category,
    semanticPart: item.semanticPart,
    phoneticPart: item.phoneticPart,
    override: item.roleOverride || item.roleOverrides || item.override
  }, options);
}

function roleArrayToString(roles) {
  return roles.map(function (r) {
    if (r === 'semantic') return 's';
    if (r === 'phonetic') return 'p';
    return 'm';
  }).join('');
}

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------
function parseCliArgs(argv) {
  const out = { positional: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--json' && argv[i + 1] !== undefined) { out.json = argv[++i]; continue; }
    if (a.startsWith('--json=')) { out.json = a.slice('--json='.length); continue; }
    if (a === '--char' && argv[i + 1] !== undefined) { out.char = argv[++i]; continue; }
    if (a.startsWith('--char=')) { out.char = a.slice('--char='.length); continue; }
    if (a === '--category' && argv[i + 1] !== undefined) { out.category = argv[++i]; continue; }
    if (a.startsWith('--category=')) { out.category = a.slice('--category='.length); continue; }
    if (a === '--semantic' && argv[i + 1] !== undefined) { out.semantic = argv[++i]; continue; }
    if (a.startsWith('--semantic=')) { out.semantic = a.slice('--semantic='.length); continue; }
    if (a === '--phonetic' && argv[i + 1] !== undefined) { out.phonetic = argv[++i]; continue; }
    if (a.startsWith('--phonetic=')) { out.phonetic = a.slice('--phonetic='.length); continue; }
    if (a === '--override' && argv[i + 1] !== undefined) { out.override = argv[++i]; continue; }
    if (a.startsWith('--override=')) { out.override = a.slice('--override='.length); continue; }
    if (a === '--cache' && argv[i + 1] !== undefined) { out.cacheDir = argv[++i]; continue; }
    if (a.startsWith('--cache=')) { out.cacheDir = a.slice('--cache='.length); continue; }
    if (a.startsWith('--')) continue;
    out.positional.push(a);
  }
  return out;
}

function main(argv) {
  const args = parseCliArgs(argv || process.argv.slice(2));
  let spec;
  if (args.json) {
    spec = JSON.parse(args.json);
  } else {
    const pos = args.positional;
    spec = {
      char: args.char || pos[0],
      category: args.category || pos[1],
      semanticPart: args.semantic || pos[2],
      phoneticPart: args.phonetic || pos[3],
      override: args.override !== undefined ? JSON.parse(args.override) : (pos[4] !== undefined ? JSON.parse(pos[4]) : undefined),
      cacheDir: args.cacheDir
    };
  }
  const result = extractRoles(spec.char, {
    category: spec.category,
    semanticPart: spec.semanticPart,
    phoneticPart: spec.phoneticPart,
    override: spec.override
  }, { cacheDir: spec.cacheDir });
  console.log(JSON.stringify(result, null, 2));
  return result;
}

if (require.main === module) {
  try {
    main();
  } catch (err) {
    console.error('kvg-role-extractor error:', err && err.message ? err.message : err);
    process.exitCode = 1;
  }
}

module.exports = {
  DEFAULT_CACHE_DIR,
  RADICAL_EQUIV_GROUPS,
  EXCEPTION_OVERRIDES,
  VALID_ROLES,
  normalizeRadical,
  normalizePhonValue,
  sameRadical,
  partMatches,
  svgPathForChar,
  parseKvgSvg,
  loadKvgTree,
  extractRoles,
  extractRolesArray,
  extractRoleArray: extractRolesArray,
  getRoles: extractRolesArray,
  computeRoles: extractRolesArray,
  extractRolesForItem,
  roleArrayToString
};
