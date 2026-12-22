#!/usr/bin/env node
'use strict';

/**
 * app17 現行学習指導要領（平成29年告示／2020年度全面実施・全1,026字）
 * 学年別漢字配当表マスタ生成スクリプト
 *
 * 使い方:
 *   node scripts/app17/fetch-kyouiku-kanji.cjs
 *   node scripts/app17/fetch-kyouiku-kanji.cjs --out=scripts/app17/kyouiku-kanji.json
 *   node scripts/app17/fetch-kyouiku-kanji.cjs --wikitext=<local-wikitext.txt>
 *
 * - 日本語 Wikipedia「学年別漢字配当表」の wikitext を取得し、
 *   「== 第N学年（M字） ==」節の [[wikt:字|字]] から各学年の配当漢字を抽出する
 * - 字数（80/160/200/202/193/191・合計1,026・重複0）を機械検証する
 * - 小1〜小3の440字が site/app17/kanji-data.js の既存440字と完全一致することを検証する
 * - 外部 npm パッケージ不使用（Node.js 標準モジュールのみ）
 */
const fs = require('fs');
const path = require('path');

const USER_AGENT = 'GakusyuToolsApp17/2.0 (https://github.com/hori366191-ship-it/gakusyu-tools; educational)';
const PAGE_TITLE = '学年別漢字配当表';
const API_URL = 'https://ja.wikipedia.org/w/api.php?action=parse&page=' +
  encodeURIComponent(PAGE_TITLE) + '&prop=wikitext|revid&format=json';

const DEFAULT_OUT = path.join(__dirname, 'kyouiku-kanji.json');
const ROOT = path.resolve(__dirname, '..', '..');
const KANJI_DATA_PATH = path.join(ROOT, 'site', 'app17', 'kanji-data.js');

const EXPECTED_COUNTS = { 1: 80, 2: 160, 3: 200, 4: 202, 5: 193, 6: 191 };
const EXPECTED_TOTAL = 1026;

function parseArgs(argv) {
  const out = { out: DEFAULT_OUT, wikitext: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--out' && argv[i + 1]) { out.out = argv[++i]; continue; }
    if (a.startsWith('--out=')) { out.out = a.slice('--out='.length); continue; }
    if (a === '--wikitext' && argv[i + 1]) { out.wikitext = argv[++i]; continue; }
    if (a.startsWith('--wikitext=')) { out.wikitext = a.slice('--wikitext='.length); continue; }
  }
  return out;
}

async function fetchWikitext() {
  const res = await fetch(API_URL, {
    headers: {
      'User-Agent': USER_AGENT,
      'Accept': 'application/json',
    },
  });
  if (!res.ok) {
    throw new Error('Wikipedia API HTTP ' + res.status);
  }
  const json = await res.json();
  if (!json || !json.parse || !json.parse.wikitext || typeof json.parse.wikitext['*'] !== 'string') {
    throw new Error('Wikipedia API: wikitext を取得できませんでした');
  }
  return {
    wikitext: json.parse.wikitext['*'],
    revisionId: json.parse.revid !== undefined ? json.parse.revid : null,
  };
}

/**
 * wikitext から「第N学年（M字）」節の配当漢字を抽出する
 * @param {string} wikitext
 * @returns {{ [grade:number]: string[] }}
 */
function parseKyouikuWikitext(wikitext) {
  const heads = [...wikitext.matchAll(/^==\s*第([1-6])学年（(\d+)字）\s*==\s*$/gm)];
  const grades = {};
  for (let i = 0; i < heads.length; i++) {
    const grade = Number(heads[i][1]);
    const start = heads[i].index + heads[i][0].length;
    let end = wikitext.length;
    const nextIdx = wikitext.slice(start).search(/^==[^=]/m);
    if (nextIdx >= 0) end = start + nextIdx;
    const body = wikitext.slice(start, end);
    const chars = [];
    const re = /\[\[wikt:([^\]|]+)(?:\|([^\]]+))?\]\]/g;
    let m;
    while ((m = re.exec(body)) !== null) {
      const ch = (m[2] || m[1]).trim();
      if (!ch) continue;
      for (const c of Array.from(ch)) chars.push(c);
    }
    if (!grades[grade]) grades[grade] = [];
    grades[grade].push(...chars);
  }
  return grades;
}

/**
 * 抽出結果の機械検証（字数・重複・小1〜小3の既存440字完全一致）
 * @param {{ [grade:number]: string[] }} grades
 * @returns {{ errors: string[], report: object }}
 */
function validateGrades(grades) {
  const errors = [];
  const report = {};
  const all = [];
  const seen = new Map();
  for (let g = 1; g <= 6; g++) {
    const list = Array.isArray(grades[g]) ? grades[g] : [];
    report[g] = { count: list.length, expected: EXPECTED_COUNTS[g] };
    if (list.length !== EXPECTED_COUNTS[g]) {
      errors.push(`grade${g}: 字数が一致しません（取得 ${list.length} / 期待 ${EXPECTED_COUNTS[g]}）`);
    }
    for (const ch of list) {
      all.push(ch);
      if (seen.has(ch)) {
        errors.push(`重複: ${ch}（grade${seen.get(ch)} と grade${g}）`);
      } else {
        seen.set(ch, g);
      }
    }
  }
  if (all.length !== EXPECTED_TOTAL) {
    errors.push(`合計字数が一致しません（取得 ${all.length} / 期待 ${EXPECTED_TOTAL}）`);
  }

  // 小1〜小3 440字 ↔ 既存 site/app17/kanji-data.js 440字 完全一致
  let existing = null;
  try {
    // eslint-disable-next-line global-require
    existing = require(KANJI_DATA_PATH);
  } catch (err) {
    errors.push(`kanji-data.js を読み込めません: ${err.message}`);
  }
  if (existing) {
    const items = Array.isArray(existing.items) ? existing.items : [];
    for (let g = 1; g <= 3; g++) {
      const want = items.filter((it) => it && Number(it.grade) === g && typeof it.char === 'string').map((it) => it.char);
      const got = new Set(Array.isArray(grades[g]) ? grades[g] : []);
      const wantSet = new Set(want);
      const onlyExisting = want.filter((c) => !got.has(c));
      const onlyFetched = [...got].filter((c) => !wantSet.has(c));
      report[g].existingCount = want.length;
      report[g].matchExisting = onlyExisting.length === 0 && onlyFetched.length === 0 && want.length === got.size;
      if (!report[g].matchExisting) {
        errors.push(
          `grade${g}: kanji-data.js と不一致（kanji-dataのみ: ${onlyExisting.join('') || '-'} / 取得のみ: ${onlyFetched.join('') || '-'}）`
        );
      }
    }
  }
  return { errors, report, total: all.length, uniqueTotal: seen.size };
}

function buildJson(grades, revisionId) {
  const sortedGrades = {};
  for (let g = 1; g <= 6; g++) sortedGrades[String(g)] = grades[g] || [];
  const charGrade = {};
  for (let g = 1; g <= 6; g++) {
    for (const ch of sortedGrades[String(g)]) charGrade[ch] = g;
  }
  return {
    source: 'https://ja.wikipedia.org/wiki/' + encodeURIComponent(PAGE_TITLE),
    sourceTitle: PAGE_TITLE,
    revisionId: revisionId !== undefined ? revisionId : null,
    standard: '小学校学習指導要領（平成29年告示／2020年度全面実施）',
    total: EXPECTED_TOTAL,
    counts: { '1': 80, '2': 160, '3': 200, '4': 202, '5': 193, '6': 191 },
    grades: sortedGrades,
    charGrade: charGrade,
  };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  let wikitext;
  let revisionId = null;
  if (args.wikitext) {
    wikitext = fs.readFileSync(path.resolve(process.cwd(), args.wikitext), 'utf8');
  } else {
    const fetched = await fetchWikitext();
    wikitext = fetched.wikitext;
    revisionId = fetched.revisionId;
  }

  const grades = parseKyouikuWikitext(wikitext);
  const { errors, report, total, uniqueTotal } = validateGrades(grades);

  for (let g = 1; g <= 6; g++) {
    const r = report[g] || {};
    console.log(`grade${g}: ${r.count}/${r.expected}` + (r.matchExisting !== undefined ? ` existingMatch=${r.matchExisting}` : ''));
  }
  console.log(`total=${total} unique=${uniqueTotal}`);

  if (errors.length > 0) {
    for (const e of errors) console.error('ERROR:', e);
    throw new Error('学年別漢字配当表の検証に失敗しました（' + errors.length + '件）');
  }

  const outPath = path.resolve(process.cwd(), args.out);
  const json = buildJson(grades, revisionId);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(json, null, 2) + '\n', 'utf8');
  console.log('WROTE', outPath);
}

module.exports = {
  parseArgs,
  parseKyouikuWikitext,
  validateGrades,
  buildJson,
  EXPECTED_COUNTS,
  EXPECTED_TOTAL,
};

if (require.main === module) {
  main().catch((err) => {
    console.error('FATAL:', err && err.stack ? err.stack : err);
    process.exitCode = 1;
  });
}
