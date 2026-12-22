#!/usr/bin/env node
'use strict';

/**
 * app17 v2 古文字一次資料（Wikimedia Commons / Public Domain）一括取得スクリプト
 *
 * 使い方:
 *   node scripts/app17/fetch-ancient-svgs.cjs --grade=all --include-parts
 *   node scripts/app17/fetch-ancient-svgs.cjs --grade=1
 *   node scripts/app17/fetch-ancient-svgs.cjs --grade=4 --skip-existing
 *   node scripts/app17/fetch-ancient-svgs.cjs --chars=山,川
 *   node scripts/app17/fetch-ancient-svgs.cjs --grade=1 --primary-only
 *   node scripts/app17/fetch-ancient-svgs.cjs --grade=1 --offset=0 --limit=20
 *
 * - --primary-only: まず oracle / bronze / seal の3書体のみ照会・DL し、
 *   3書体すべて未ヒットの文字だけ bigseal / silk / slip をフォールバック照会する
 * - --grade=4|5|6: 対象漢字は scripts/app17/kyouiku-kanji.json（現行学習指導要領・全1,026字）から読む
 *   （1〜3は従来どおり site/app17/kanji-data.js の学年を使用）
 * - --offset=N / --limit=M: 対象文字配列を分割実行する
 *
 * - 外部 npm パッケージ不使用（Node.js 標準モジュールのみ）
 * - 候補字（新字体＋旧字体・本字・部首正字）について Wikimedia Commons API で
 *   `-oracle.svg` / `-bronze.svg` / `-bigseal.svg` / `-silk.svg` / `-slip.svg` / `-seal.svg`
 *   の実在とライセンスを問い合わせ、Public Domain / CC0 のみダウンロードする
 * - ダウンロードは `u<codePointHex>-<script>.svg` として保存し、結果を catalog.json に記録する
 */
const https = require('https');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');

const USER_AGENT = 'GakusyuToolsApp17/2.0 (https://github.com/hori366191-ship-it/gakusyu-tools; educational)';
const API_ENDPOINT = 'https://commons.wikimedia.org/w/api.php';
const SCRIPTS = ['oracle', 'bronze', 'bigseal', 'silk', 'slip', 'seal'];
const PRIMARY_SCRIPTS = ['oracle', 'bronze', 'seal'];
const FALLBACK_SCRIPTS = ['bigseal', 'silk', 'slip'];
const BATCH_SIZE = 50;
const MAX_REDIRECTS = 8;
const MAX_RETRIES = 4;
const REQUEST_TIMEOUT_MS = 30000;

const ROOT = path.resolve(__dirname, '..', '..');
const DEFAULT_OUT_DIR = path.join(__dirname, 'ancient-svgs');
const DEFAULT_CATALOG = path.join(DEFAULT_OUT_DIR, 'catalog.json');
const KANJI_DATA_PATH = path.join(ROOT, 'site', 'app17', 'kanji-data.js');
const KYOUIKU_KANJI_PATH = path.join(__dirname, 'kyouiku-kanji.json');

/**
 * 学年字・primitives・componentOrigins・semanticPart/phoneticPart のいずれにも現れないが、
 * 部品古文字（COMPOSITE_SPECS）の参照先として一次資料が必要な補助字。
 */
const EXTRA_PART_CHARS = ['辛'];

/**
 * 新字体 → 旧字体・本字・異体字・部首正字の候補マップ（値は複数候補を配列で保持）
 */
const TRADITIONAL_MAP = {
  // 小1〜小3の旧字体差
  '学': ['學'],
  '気': ['氣'],
  '円': ['圓'],
  '虫': ['蟲'],
  '糸': ['絲'],
  '姉': ['姊'],
  '絵': ['繪'],
  '駅': ['驛'],
  '鉄': ['鐵'],
  '楽': ['樂'],
  '広': ['廣'],
  '国': ['國'],
  '黒': ['黑'],
  '売': ['賣'],
  '帰': ['歸'],
  '声': ['聲'],
  '数': ['數'],
  '体': ['體'],
  '台': ['臺'],
  '点': ['點'],
  '当': ['當'],
  '読': ['讀'],
  '昼': ['晝'],
  '万': ['萬'],
  '麦': ['麥'],
  '画': ['畫'],
  '会': ['會'],
  '図': ['圖'],
  '医': ['醫'],
  '県': ['縣'],
  '号': ['號'],
  '実': ['實'],
  '写': ['寫'],
  '乗': ['乘'],
  '真': ['眞'],
  '歯': ['齒'],
  '発': ['發'],
  '両': ['兩'],
  '礼': ['禮'],
  '悪': ['惡'],
  '緑': ['綠'],
  '対': ['對'],
  '転': ['轉'],
  '軽': ['輕'],
  '温': ['溫'],
  '様': ['樣'],
  '横': ['橫'],
  '薬': ['藥'],
  '研': ['硏'],
  '辺': ['邊'],
  '歩': ['步'],
  '毎': ['每'],
  '来': ['來'],
  '黄': ['黃'],
  '青': ['靑'],
  '氷': ['冰'],
  '区': ['區'],
  '顔': ['顏'],
  '弁': ['辨'],
  '仮': ['假'],
  '専': ['專'],
  '伝': ['傳'],
  '仏': ['佛'],
  '児': ['兒'],
  '党': ['黨'],
  '処': ['處'],
  '残': ['殘'],
  '歴': ['歷'],
  '歳': ['歲'],
  '断': ['斷'],
  '旧': ['舊'],
  '曜': ['耀'],
  '漢': ['漢'],
  '館': ['館', '舘'],
  '運': ['運'],
  '満': ['滿'],
  '浅': ['淺'],
  '済': ['濟'],
  '沢': ['澤'],
  '浄': ['淨'],
  '渓': ['溪'],
  '浜': ['濱'],
  '涙': ['淚'],
  '渇': ['渴'],
  '渋': ['澀'],
  '湾': ['灣'],
  '湿': ['濕'],
  '滞': ['滯'],
  '滝': ['瀧'],
  '焼': ['燒'],
  '独': ['獨'],
  '獣': ['獸'],
  '献': ['獻'],
  '産': ['產'],
  '畳': ['疊'],
  '尽': ['盡'],
  '盗': ['盜'],
  '砕': ['碎'],
  '禅': ['禪'],
  '称': ['稱'],
  '稲': ['稻'],
  '穂': ['穗'],
  '穏': ['穩'],
  '穫': ['穫'],
  '窃': ['竊'],
  '竜': ['龍'],
  '粋': ['粹'],
  '経': ['經'],
  '絶': ['絕'],
  '継': ['繼'],
  '続': ['續'],
  '総': ['總'],
  '縁': ['緣'],
  '縄': ['繩'],
  '縦': ['縱'],
  '縫': ['縫'],
  '縮': ['縮'],
  '繊': ['纖'],
  '聴': ['聽'],
  '胆': ['膽'],
  '脱': ['脫'],
  '脳': ['腦'],
  '臓': ['臟'],
  '舎': ['舍'],
  '芸': ['藝'],
  '茎': ['莖'],
  '荘': ['莊'],
  '蔵': ['藏'],
  '虚': ['虛'],
  '蛍': ['螢'],
  '蚕': ['蠶'],
  '装': ['裝'],
  '覚': ['覺'],
  '覧': ['覽'],
  '観': ['觀'],
  '触': ['觸'],
  '訳': ['譯'],
  '証': ['證'],
  '説': ['說'],
  '譲': ['讓'],
  '豊': ['豐'],
  '賛': ['贊'],
  '践': ['踐'],
  '辞': ['辭'],
  '遅': ['遲'],
  '郷': ['鄉'],
  '酔': ['醉'],
  '醸': ['釀'],
  '釈': ['釋'],
  '鉱': ['礦'],
  '銭': ['錢'],
  '鋳': ['鑄'],
  '録': ['錄'],
  '関': ['關'],
  '闘': ['鬪'],
  '陥': ['陷'],
  '険': ['險'],
  '随': ['隨'],
  '隠': ['隱'],
  '雑': ['雜'],
  '難': ['難'],
  '霊': ['靈'],
  '静': ['靜'],
  '頼': ['賴'],
  '顕': ['顯'],
  '願': ['願'],
  '類': ['類'],
  '駆': ['驅'],
  '騒': ['騷'],
  '験': ['驗'],
  '髪': ['髮'],
  '鶏': ['雞'],
  '麺': ['麵'],
  '黙': ['默'],
  '斉': ['齊'],
  '齢': ['齡'],
  '着': ['著'],
  '島': ['島', '嶋'],
  '練': ['練', '鍊'],
  '飲': ['飮'],
  '州': ['州'],
  '畑': ['畑'],
  // 小2 未ヒット字の異体字・本字候補（Wikimedia Commons 実在分のみ PD 取得される）
  '戸': ['戶'],
  '答': ['荅'],
  '茶': ['荼'],
  '太': ['泰'],
  '場': ['塲'],
  '晴': ['暒'],
  '聞': ['𦘒'],
  // 小2 共通部品（部首・音パーツ）の本字候補
  '彦': ['彥'],
  '开': ['幵', '開'],
  // 亲 は 親 の本字ではない（亲＝辛＋木 の声符、親＝亲＋見）。親 へは置換しない
  // 小1〜小3の追加旧字体
  '塩': ['鹽'],
  '検': ['檢'],
  '権': ['權'],
  '戦': ['戰'],
  '草': ['艸'],
  // 部首・部品の正字・本字
  '氵': ['水'],
  '亻': ['人'],
  '扌': ['手'],
  '忄': ['心'],
  '艹': ['艸'],
  '辶': ['辵'],
  '阝': ['阜', '邑'],
  '礻': ['示'],
  '衤': ['衣'],
  '攵': ['攴'],
  '飠': ['食'],
  '刂': ['刀'],
  '灬': ['火'],
  '犭': ['犬'],
  // 小3 未ヒット字・新規部品の異体字・本字候補
  '亜': ['亞'],
  '乚': ['乙'],
  '录': ['錄', '録'],
  // 小4〜小6の旧字体・本字候補
  '栄': ['榮'],
  '挙': ['舉'],
  '径': ['徑'],
  '単': ['單'],
  '灯': ['燈'],
  '徳': ['德'],
  '変': ['變'],
  '争': ['爭'],
  '帯': ['帶'],
  '届': ['屆'],
  '労': ['勞'],
  '巣': ['巢'],
  '参': ['參'],
  '圧': ['壓'],
  '囲': ['圍'],
  '営': ['營'],
  '衛': ['衞'],
  '応': ['應'],
  '桜': ['櫻'],
  '価': ['價'],
  '効': ['效'],
  '条': ['條'],
  '状': ['狀'],
  '税': ['稅'],
  '増': ['增'],
  '属': ['屬'],
  '余': ['餘'],
  '拡': ['擴'],
  '巻': ['卷'],
  '厳': ['嚴'],
  '収': ['收'],
  '衆': ['眾'],
  '従': ['從'],
  '将': ['將'],
  '窓': ['窗'],
  '庁': ['廳'],
  '担': ['擔'],
  '拝': ['拜'],
  '宝': ['寶'],
  '乱': ['亂'],
};

/**
 * その文字自身＋TRADITIONAL_MAP の旧字体・本字候補を重複なし配列で返す
 */
function getQueryForms(char) {
  const forms = [];
  const add = (c) => {
    if (typeof c === 'string' && c.length > 0 && !forms.includes(c)) forms.push(c);
  };
  add(char);
  if (typeof char === 'string' && Object.prototype.hasOwnProperty.call(TRADITIONAL_MAP, char)) {
    const list = TRADITIONAL_MAP[char];
    if (Array.isArray(list)) list.forEach(add);
  }
  return forms;
}

/**
 * Public domain / PD-* / CC0 のみ true。CC BY-SA や空文字等は false。
 */
function isPublicDomainLicense(licenseStr) {
  if (typeof licenseStr !== 'string') return false;
  const s = licenseStr.trim().toLowerCase();
  if (!s) return false;
  if (/^public\s+domain\b/.test(s)) return true;
  if (/^pd(?:-|$)/.test(s)) return true;
  if (/^cc0(?:\b|$)/.test(s)) return true;
  return false;
}

let cachedKyouikuKanji = null;

/**
 * scripts/app17/kyouiku-kanji.json（現行学習指導要領・全1,026字）を読み込む
 * @returns {{ [grade:number]: string[] }}
 */
function loadKyouikuKanjiGrades() {
  if (!cachedKyouikuKanji) {
    const parsed = JSON.parse(fs.readFileSync(KYOUIKU_KANJI_PATH, 'utf8'));
    const grades = {};
    for (let g = 1; g <= 6; g++) {
      const list = parsed && parsed.grades ? parsed.grades[String(g)] : null;
      grades[g] = Array.isArray(list) ? list.filter((c) => typeof c === 'string' && c) : [];
    }
    cachedKyouikuKanji = grades;
  }
  return cachedKyouikuKanji;
}

/**
 * 指定学年の配当漢字を返す（小1〜小3は kanji-data.js、小4〜小6は kyouiku-kanji.json）
 * @param {number} grade
 * @returns {string[]}
 */
function getGradeChars(grade) {
  const g = Number(grade);
  if (g >= 4 && g <= 6) {
    return loadKyouikuKanjiGrades()[g].slice();
  }
  const data = loadKanjiData();
  const items = Array.isArray(data.items) ? data.items : [];
  const out = [];
  const seen = new Set();
  for (const item of items) {
    if (!item || typeof item.char !== 'string' || !item.char) continue;
    if (Number(item.grade) !== g) continue;
    if (seen.has(item.char)) continue;
    seen.add(item.char);
    out.push(item.char);
  }
  return out;
}

let cachedKanjiData = null;

function loadKanjiData() {
  if (!cachedKanjiData) {
    // eslint-disable-next-line global-require
    cachedKanjiData = require(KANJI_DATA_PATH);
  }
  return cachedKanjiData;
}

/**
 * site/app17/kanji-data.js から対象文字・部品一覧を抽出する
 * @returns {{grade1: string[], grade2: string[], grade3: string[], allKanji: string[],
 *   semanticParts: string[], phoneticParts: string[], extraParts: string[]}}
 */
function extractTargetChars() {
  const data = loadKanjiData();
  const items = Array.isArray(data.items) ? data.items : [];
  const gradeLists = { 1: [], 2: [], 3: [] };
  const seen = { 1: new Set(), 2: new Set(), 3: new Set() };
  const allKanji = [];
  const allSeen = new Set();
  const semanticParts = [];
  const semanticSeen = new Set();
  const phoneticParts = [];
  const phoneticSeen = new Set();

  for (const item of items) {
    if (!item || typeof item.char !== 'string' || !item.char) continue;
    const ch = item.char;
    const g = Number(item.grade);
    // allKanji は従来どおり小1〜小3の440字（小4以降は kyouiku-kanji.json 側で扱う）
    if (g >= 1 && g <= 3 && !allSeen.has(ch)) {
      allSeen.add(ch);
      allKanji.push(ch);
    }
    if (gradeLists[g] && !seen[g].has(ch)) {
      seen[g].add(ch);
      gradeLists[g].push(ch);
    }
    if (typeof item.semanticPart === 'string' && item.semanticPart) {
      const p = item.semanticPart;
      if (!semanticSeen.has(p)) {
        semanticSeen.add(p);
        semanticParts.push(p);
      }
    }
    if (typeof item.phoneticPart === 'string' && item.phoneticPart) {
      const p = item.phoneticPart;
      if (!phoneticSeen.has(p)) {
        phoneticSeen.add(p);
        phoneticParts.push(p);
      }
    }
  }

  // 部品（primitives / componentOrigins 由来の単体漢字以外の部首・パーツ）
  const extraParts = [];
  const extraSeen = new Set();
  const addExtra = (p) => {
    if (typeof p !== 'string' || !p) return;
    if (allSeen.has(p) || extraSeen.has(p)) return;
    extraSeen.add(p);
    extraParts.push(p);
  };
  const primitives = data.primitives && typeof data.primitives === 'object' ? Object.keys(data.primitives) : [];
  primitives.forEach(addExtra);
  const componentOrigins = data.componentOrigins && typeof data.componentOrigins === 'object'
    ? Object.keys(data.componentOrigins)
    : [];
  componentOrigins.forEach(addExtra);
  EXTRA_PART_CHARS.forEach(addExtra);
  semanticParts.forEach(addExtra);
  phoneticParts.forEach(addExtra);

  let grade456 = { 4: [], 5: [], 6: [] };
  try {
    const kyouiku = loadKyouikuKanjiGrades();
    grade456 = { 4: kyouiku[4].slice(), 5: kyouiku[5].slice(), 6: kyouiku[6].slice() };
  } catch (err) {
    // kyouiku-kanji.json が無い環境でも既存 grade1〜3 の抽出は維持する
  }

  return {
    grade1: gradeLists[1],
    grade2: gradeLists[2],
    grade3: gradeLists[3],
    grade4: grade456[4],
    grade5: grade456[5],
    grade6: grade456[6],
    allKanji: allKanji,
    semanticParts: semanticParts,
    phoneticParts: phoneticParts,
    extraParts: extraParts,
  };
}

// ---------- CLI 引数 ----------

function parseArgs(argv) {
  const out = {
    grade: 'all',
    chars: null,
    charsFile: null,
    includeParts: false,
    outDir: DEFAULT_OUT_DIR,
    catalog: DEFAULT_CATALOG,
    delay: 200,
    skipExisting: false,
    primaryOnly: false,
    offset: 0,
    limit: null,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--include-parts') { out.includeParts = true; continue; }
    if (a === '--skip-existing') { out.skipExisting = true; continue; }
    if (a === '--primary-only') { out.primaryOnly = true; continue; }
    if (a === '--grade' && argv[i + 1]) { out.grade = argv[++i]; continue; }
    if (a.startsWith('--grade=')) { out.grade = a.slice('--grade='.length); continue; }
    if (a === '--chars' && argv[i + 1]) { out.chars = argv[++i]; continue; }
    if (a.startsWith('--chars=')) { out.chars = a.slice('--chars='.length); continue; }
    if (a === '--chars-file' && argv[i + 1]) { out.charsFile = argv[++i]; continue; }
    if (a.startsWith('--chars-file=')) { out.charsFile = a.slice('--chars-file='.length); continue; }
    if (a === '--offset' && argv[i + 1]) { out.offset = Number(argv[++i]); continue; }
    if (a.startsWith('--offset=')) { out.offset = Number(a.slice('--offset='.length)); continue; }
    if (a === '--limit' && argv[i + 1]) { out.limit = Number(argv[++i]); continue; }
    if (a.startsWith('--limit=')) { out.limit = Number(a.slice('--limit='.length)); continue; }
    if (a === '--out-dir' && argv[i + 1]) { out.outDir = argv[++i]; continue; }
    if (a.startsWith('--out-dir=')) { out.outDir = a.slice('--out-dir='.length); continue; }
    if (a === '--catalog' && argv[i + 1]) { out.catalog = argv[++i]; continue; }
    if (a.startsWith('--catalog=')) { out.catalog = a.slice('--catalog='.length); continue; }
    if (a === '--delay' && argv[i + 1]) { out.delay = Number(argv[++i]); continue; }
    if (a.startsWith('--delay=')) { out.delay = Number(a.slice('--delay='.length)); continue; }
  }
  if (!Number.isFinite(out.delay) || out.delay < 0) out.delay = 200;
  if (!Number.isFinite(out.offset) || out.offset < 0) out.offset = 0;
  out.offset = Math.floor(out.offset);
  if (out.limit !== null) {
    if (!Number.isFinite(out.limit) || out.limit < 0) out.limit = null;
    else out.limit = Math.floor(out.limit);
  }
  return out;
}

function selectTargetChars(args) {
  const targets = extractTargetChars();
  const chars = [];
  const seen = new Set();
  const add = (c) => {
    if (typeof c !== 'string' || !c) return;
    if (seen.has(c)) return;
    seen.add(c);
    chars.push(c);
  };

  if (typeof args.charsFile === 'string' && args.charsFile.trim()) {
    const raw = fs.readFileSync(path.resolve(process.cwd(), args.charsFile), 'utf8');
    const parsed = JSON.parse(raw);
    const list = Array.isArray(parsed)
      ? parsed
      : (typeof parsed === 'string' ? Array.from(parsed) : []);
    list.forEach((c) => add(typeof c === 'string' ? c.trim() : ''));
  } else if (typeof args.chars === 'string' && args.chars.trim()) {
    args.chars.split(',').forEach((c) => add(c.trim()));
  } else {
    const g = String(args.grade || 'all').toLowerCase();
    if (g === '1' || g === 'grade1') targets.grade1.forEach(add);
    else if (g === '2' || g === 'grade2') targets.grade2.forEach(add);
    else if (g === '3' || g === 'grade3') targets.grade3.forEach(add);
    else if (g === '4' || g === 'grade4') targets.grade4.forEach(add);
    else if (g === '5' || g === 'grade5') targets.grade5.forEach(add);
    else if (g === '6' || g === 'grade6') targets.grade6.forEach(add);
    else targets.allKanji.forEach(add);
  }

  if (args.includeParts) {
    targets.semanticParts.forEach(add);
    targets.phoneticParts.forEach(add);
    targets.extraParts.forEach(add);
  }
  const offset = Number.isFinite(args.offset) && args.offset > 0 ? Math.floor(args.offset) : 0;
  const limit = (args.limit !== null && args.limit !== undefined &&
    Number.isFinite(args.limit) && args.limit >= 0) ? Math.floor(args.limit) : null;
  if (offset > 0 || limit !== null) {
    return limit !== null ? chars.slice(offset, offset + limit) : chars.slice(offset);
  }
  return chars;
}

function charToCodePointHex(ch) {
  const cp = ch.codePointAt(0);
  return cp.toString(16).padStart(4, '0');
}

// ---------- HTTP（標準 https のみ・リダイレクト／429／5xx 指数バックオフ対応） ----------

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function backoffDelay(attempt, baseMs) {
  const base = typeof baseMs === 'number' && baseMs > 0 ? baseMs : 1000;
  return Math.min(30000, base * Math.pow(2, attempt));
}

function parseRetryAfter(value) {
  if (!value) return null;
  const n = Number(value);
  if (Number.isFinite(n) && n >= 0) return Math.min(60000, n * 1000);
  const dateMs = Date.parse(value);
  if (Number.isFinite(dateMs)) return Math.max(0, Math.min(60000, dateMs - Date.now()));
  return null;
}

function httpsGetOnce(targetUrl, acceptHeader) {
  return new Promise((resolve, reject) => {
    let u;
    try {
      u = new URL(targetUrl);
    } catch (err) {
      reject(err);
      return;
    }
    const req = https.request({
      protocol: u.protocol,
      hostname: u.hostname,
      port: u.port || 443,
      path: u.pathname + u.search,
      method: 'GET',
      headers: {
        'User-Agent': USER_AGENT,
        'Accept': acceptHeader || '*/*',
      },
    }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode || 0,
          headers: res.headers,
          body: Buffer.concat(chunks),
        });
      });
    });
    req.on('error', reject);
    req.setTimeout(REQUEST_TIMEOUT_MS, () => {
      req.destroy(new Error('Request timeout: ' + targetUrl));
    });
    req.end();
  });
}

async function fetchWithRetry(targetUrl, options) {
  const opts = options || {};
  const acceptHeader = opts.accept || '*/*';
  let currentUrl = targetUrl;
  let redirects = 0;

  for (let attempt = 0; ; attempt++) {
    let res;
    try {
      res = await httpsGetOnce(currentUrl, acceptHeader);
    } catch (err) {
      if (attempt >= MAX_RETRIES) throw err;
      await sleep(backoffDelay(attempt, opts.retryBaseMs));
      continue;
    }

    const status = res.statusCode;
    if ((status === 301 || status === 302 || status === 303 || status === 307 || status === 308) &&
      res.headers && res.headers.location) {
      redirects++;
      if (redirects > MAX_REDIRECTS) throw new Error('Too many redirects: ' + targetUrl);
      currentUrl = new URL(res.headers.location, currentUrl).toString();
      continue;
    }

    if (status === 429 || (status >= 500 && status <= 599)) {
      if (attempt >= MAX_RETRIES) throw new Error('HTTP ' + status + ' for ' + currentUrl);
      const retryAfter = parseRetryAfter(res.headers ? res.headers['retry-after'] : null);
      await sleep(retryAfter !== null ? retryAfter : backoffDelay(attempt, opts.retryBaseMs));
      continue;
    }

    if (status < 200 || status >= 300) {
      throw new Error('HTTP ' + status + ' for ' + currentUrl);
    }
    return res;
  }
}

// ---------- Wikimedia Commons API ----------

function apiUrlForTitles(titles) {
  return API_ENDPOINT +
    '?action=query&prop=imageinfo&iiprop=' + encodeURIComponent('url|extmetadata|sha1') +
    '&format=json&titles=' + titles.map((t) => encodeURIComponent(t)).join('%7C');
}

async function queryImageInfoBatch(titles, options) {
  const url = apiUrlForTitles(titles);
  const res = await fetchWithRetry(url, {
    accept: 'application/json',
    retryBaseMs: options && options.retryBaseMs,
  });
  let json;
  try {
    json = JSON.parse(res.body.toString('utf8'));
  } catch (err) {
    throw new Error('Invalid JSON from Commons API: ' + err.message);
  }
  const pages = json && json.query && json.query.pages ? json.query.pages : {};
  return pages;
}

function extractLicense(extmetadata) {
  if (!extmetadata || typeof extmetadata !== 'object') return '';
  const keys = ['LicenseShortName', 'License', 'UsageTerms'];
  for (const key of keys) {
    const entry = extmetadata[key];
    const val = entry && typeof entry === 'object' ? entry.value : entry;
    if (typeof val === 'string' && val.trim()) return val.trim();
  }
  return '';
}

function loadCatalog(catalogPath) {
  try {
    if (fs.existsSync(catalogPath)) {
      const parsed = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        if (!parsed.chars || typeof parsed.chars !== 'object' || Array.isArray(parsed.chars)) {
          parsed.chars = {};
        }
        return parsed;
      }
    }
  } catch (err) {
    console.warn('WARN: failed to load existing catalog, starting fresh:', err.message);
  }
  return { version: 1, chars: {} };
}

function mergeCatalogHits(catalog, char, hits) {
  if (!catalog.chars[char] || typeof catalog.chars[char] !== 'object') {
    catalog.chars[char] = { char: char, hits: [] };
  }
  const entry = catalog.chars[char];
  if (!Array.isArray(entry.hits)) entry.hits = [];
  const known = new Set(entry.hits.map((h) => h && h.title).filter(Boolean));
  for (const hit of hits) {
    if (!hit || !hit.title || known.has(hit.title)) continue;
    known.add(hit.title);
    entry.hits.push(hit);
  }
}

function buildTitleInfo(chars, scripts) {
  const info = new Map();
  for (const ch of chars) {
    for (const form of getQueryForms(ch)) {
      for (const script of scripts) {
        const title = 'File:' + form + '-' + script + '.svg';
        if (!info.has(title)) info.set(title, { char: ch, form: form, script: script });
      }
    }
  }
  return info;
}

// ---------- メイン ----------

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const outDir = path.resolve(process.cwd(), args.outDir);
  const catalogPath = path.resolve(process.cwd(), args.catalog);
  const totalTargets = selectTargetChars(Object.assign({}, args, { offset: 0, limit: null })).length;
  const chars = selectTargetChars(args);
  if (args.offset > 0 || args.limit !== null) {
    console.log('SLICE ' + args.offset + '..' + (args.offset + chars.length) + ' / ' + totalTargets);
  }

  // タイトル → 対象文字・書体の対応表を構築
  const primaryScripts = args.primaryOnly ? PRIMARY_SCRIPTS : SCRIPTS;
  const titleInfo = buildTitleInfo(chars, primaryScripts);
  const allTitles = Array.from(titleInfo.keys());
  console.log('TARGET_CHARS', chars.length, 'QUERY_TITLES', allTitles.length);

  const catalog = loadCatalog(catalogPath);
  const chosen = new Map(); // char\u0000script -> hit
  const hitsByChar = new Map(); // char -> hits[]
  const hitTitles = new Set();

  const addHit = (hit) => {
    hitTitles.add(hit.title);
    if (!hitsByChar.has(hit.char)) hitsByChar.set(hit.char, []);
    hitsByChar.get(hit.char).push(hit);
    const key = hit.char + '\u0000' + hit.script;
    if (!chosen.has(key)) {
      chosen.set(key, hit);
    } else {
      // 同名ファイル衝突対策: 本字（form !== char）のヒットを優先し、
      // build-grade-manifest の sourceTitle/originalForm 選択と一致させる
      const cur = chosen.get(key);
      if (cur && cur.form === cur.char && hit.form && hit.form !== hit.char) {
        chosen.set(key, hit);
      }
    }
  };

  const queryTitles = async (infoMap, titles) => {
    for (let i = 0; i < titles.length; i += BATCH_SIZE) {
      const batch = titles.slice(i, i + BATCH_SIZE);
      let pages;
      try {
        pages = await queryImageInfoBatch(batch);
      } catch (err) {
        console.error('ERROR: Commons API query failed:', err.message);
        if (args.delay > 0) await sleep(args.delay);
        continue;
      }
      for (const page of Object.values(pages)) {
        if (!page || typeof page !== 'object') continue;
        if (Object.prototype.hasOwnProperty.call(page, 'missing')) continue;
        const info = infoMap.get(page.title);
        if (!info) continue;
        const imageinfo = Array.isArray(page.imageinfo) && page.imageinfo.length ? page.imageinfo[0] : null;
        if (!imageinfo || typeof imageinfo.url !== 'string' || !imageinfo.url) continue;
        const license = extractLicense(imageinfo.extmetadata);
        if (!isPublicDomainLicense(license)) continue;
        addHit({
          char: info.char,
          form: info.form,
          script: info.script,
          title: page.title,
          license: license,
          url: imageinfo.url,
          sha1: typeof imageinfo.sha1 === 'string' && imageinfo.sha1 ? imageinfo.sha1 : undefined,
          file: 'u' + charToCodePointHex(info.char) + '-' + info.script + '.svg',
        });
      }
      if (args.delay > 0 && i + BATCH_SIZE < titles.length) await sleep(args.delay);
    }
  };

  await queryTitles(titleInfo, allTitles);

  // --primary-only: 3書体（oracle/bronze/seal）すべて未ヒットの文字のみフォールバック照会
  if (args.primaryOnly) {
    const fallbackChars = chars.filter((c) => !hitsByChar.has(c));
    if (fallbackChars.length > 0) {
      const fallbackInfo = buildTitleInfo(fallbackChars, FALLBACK_SCRIPTS);
      const fallbackTitles = Array.from(fallbackInfo.keys());
      console.log('FALLBACK_CHARS', fallbackChars.length, 'QUERY_TITLES', fallbackTitles.length);
      await queryTitles(fallbackInfo, fallbackTitles);
    }
  }

  // ダウンロード（文字×書体ごとに最初のヒットを保存）
  fs.mkdirSync(outDir, { recursive: true });
  let downloaded = 0;
  for (const hit of chosen.values()) {
    const outPath = path.join(outDir, hit.file);
    if (args.skipExisting && fs.existsSync(outPath)) {
      hit.downloaded = false;
      hit.skipped = true;
      continue;
    }
    try {
      const res = await fetchWithRetry(hit.url, { accept: 'image/svg+xml,*/*' });
      // 取得バイト列の sha1 を Commons imageinfo の sha1 と照合する（改竄・取り違え防止）
      if (typeof hit.sha1 === 'string' && hit.sha1) {
        const actual = crypto.createHash('sha1').update(res.body).digest('hex');
        if (actual !== hit.sha1.toLowerCase()) {
          throw new Error('sha1 mismatch: expected ' + hit.sha1 + ' got ' + actual);
        }
      }
      fs.writeFileSync(outPath, res.body);
      hit.downloaded = true;
      downloaded++;
      if (args.delay > 0) await sleep(args.delay);
    } catch (err) {
      hit.downloaded = false;
      hit.error = err.message;
      console.error('WARN: download failed:', hit.title, err.message);
    }
  }

  // カタログへマージ保存
  catalog.updatedAt = new Date().toISOString();
  for (const [ch, hits] of hitsByChar.entries()) {
    mergeCatalogHits(catalog, ch, hits);
  }
  fs.mkdirSync(path.dirname(catalogPath), { recursive: true });
  fs.writeFileSync(catalogPath, JSON.stringify(catalog, null, 2) + '\n', 'utf8');

  // サマリー
  const counts = {};
  SCRIPTS.forEach((s) => { counts[s] = 0; });
  for (const hit of chosen.values()) {
    if (counts[hit.script] !== undefined) counts[hit.script]++;
  }
  const hitChars = new Set(Array.from(chosen.values()).map((h) => h.char));
  const unhit = chars.filter((c) => !hitChars.has(c));
  console.log('==== SUMMARY ====');
  console.log('対象字数:', chars.length);
  console.log('ヒット数:', chosen.size, '(chars:', hitChars.size + ')');
  console.log('甲骨(oracle):', counts.oracle, '/ 金文(bronze):', counts.bronze, '/ 小篆(seal):', counts.seal);
  console.log('追加書体 bigseal:', counts.bigseal, 'silk:', counts.silk, 'slip:', counts.slip);
  console.log('ダウンロード:', downloaded, '/ カタログ:', catalogPath);
  console.log('未ヒット (' + unhit.length + '):', unhit.join(''));
}

module.exports = {
  TRADITIONAL_MAP,
  SCRIPTS,
  PRIMARY_SCRIPTS,
  FALLBACK_SCRIPTS,
  buildTitleInfo,
  getQueryForms,
  isPublicDomainLicense,
  extractTargetChars,
  loadKyouikuKanjiGrades,
  getGradeChars,
  parseArgs,
  selectTargetChars,
  apiUrlForTitles,
  extractLicense,
  charToCodePointHex,
  SCRIPTS,
};

if (require.main === module) {
  main().catch((err) => {
    console.error('FATAL:', err && err.stack ? err.stack : err);
    process.exitCode = 1;
  });
}
