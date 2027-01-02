'use strict';

/**
 * BDD 受け入れテスト: app17 Step 4 — 小 2 全 160 字の全面精査・三者一致・主流学説台帳・入れ子パーツ解決
 *
 * Red -> Green 検証用（親エージェント管理・サブエージェント改変禁止）
 * - 正本: docs/app17-字源品質基準と再設計.md / docs/app17-小2主流学説台帳.md
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const { execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '../../..');
const APP_DIR = path.join(ROOT, 'site', 'app17');
const CHECK_SCRIPT = path.join(ROOT, 'scripts', 'app17', 'check-etymology-quality.cjs');
const CHECK_V2_SCRIPT = path.join(ROOT, 'scripts', 'app17', 'check-v2.cjs');
const SHEET_SCRIPT = path.join(ROOT, 'scripts', 'app17', 'build-review-sheet.cjs');
const LEDGER_PATH = path.join(ROOT, 'scripts', 'app17', 'etymology-ledger.json');

function loadApp17InVm() {
  const indexHtml = fs.readFileSync(path.join(APP_DIR, 'index.html'), 'utf8');
  const scriptRegex = /<script\s+src="\.\/((?:data\/[^"]+|kanji-data|morph|v2\/[^"]+)\.js)"><\/script>/g;
  const matched = [];
  let m;
  while ((m = scriptRegex.exec(indexHtml)) !== null) {
    matched.push(m[1]);
  }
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

test('Scenario 1: 小 2 全 160 字がゲート 1（自動品質チェッカー）および v2 検証を 0 件（完全グリーン）で通過し、小 1 の退行もない', () => {
  const { checkEtymologyQuality } = require(CHECK_SCRIPT);
  const win = loadApp17InVm();

  const reportG2 = checkEtymologyQuality({ window: win, grades: [2] });
  assert.equal(reportG2.summary.checkedCount, 160, '小 2 全 160 字が検査対象であること');
  assert.deepEqual(
    reportG2.bannedMotifHits,
    [],
    `禁止モチーフ検出が 0 件であること（残存: ${JSON.stringify(reportG2.bannedMotifHits)}）`
  );
  assert.deepEqual(
    reportG2.radicalUnificationIssues,
    [],
    `共通部首未統一が 0 件であること（残存: ${JSON.stringify(reportG2.radicalUnificationIssues)}）`
  );
  assert.deepEqual(
    reportG2.consistencyIssues,
    [],
    `三者整合アラートが 0 件であること（残存: ${JSON.stringify(reportG2.consistencyIssues)}）`
  );
  assert.deepEqual(
    reportG2.historyJumpIssues,
    [],
    `歴史ジャンプ定義漏れ・不整合が 0 件であること（残存: ${JSON.stringify(reportG2.historyJumpIssues)}）`
  );
  assert.equal(reportG2.summary.totalIssues, 0, '小 2 の自動品質課題合計が 0 件であること');

  const reportG1 = checkEtymologyQuality({ window: win, grades: [1] });
  assert.equal(reportG1.summary.totalIssues, 0, '小 1（80 字）に退行がないこと');

  const { checkV2 } = require(CHECK_V2_SCRIPT);
  const v2Res = checkV2({ allowLegacyPhono: true, requireGrade: '2' });
  assert.equal(v2Res.ok, true, `check-v2.cjs --require-grade=2 が OK であること（errors: ${JSON.stringify(v2Res.errors || [])}）`);
});

test('Scenario 2: 主流学説台帳 etymology-ledger.json に小 2 全 160 字が完備され、レビューシートに未記入・アラートが 0 件である', () => {
  assert.ok(fs.existsSync(LEDGER_PATH), 'scripts/app17/etymology-ledger.json が存在すること');
  const ledger = JSON.parse(fs.readFileSync(LEDGER_PATH, 'utf8'));

  const win = loadApp17InVm();
  const g2Items = win.KANJI_ORIGIN_DATA.items.filter((it) => it.grade === 2);
  assert.equal(g2Items.length, 160, '小 2 データが 160 字であること');

  const map = ledger.chars || ledger;
  for (const it of g2Items) {
    const entry = map[it.char];
    assert.ok(entry, `etymology-ledger.json に「${it.char}」の主流学説・根拠メモが存在すること`);
    const text = typeof entry === 'string' ? entry : JSON.stringify(entry);
    assert.ok(text.length >= 15, `「${it.char}」の主流学説・根拠メモが十分な説明（15 文字以上）を持つこと`);
  }

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'app17-step4-sheet-'));
  const htmlOut = path.join(tmpDir, 'review-grade2.html');
  try {
    execFileSync(process.execPath, [SHEET_SCRIPT, '--grade=2', '--out', htmlOut], {
      cwd: ROOT,
      encoding: 'utf8',
      stdio: 'pipe',
    });
    const html = fs.readFileSync(htmlOut, 'utf8');
    assert.equal((html.match(/data-char="/g) || []).length, 160, '小 2 全 160 字が出力されること');
    assert.ok(!html.includes('未記入（'), 'レビューシートに未記入の主流学説メモが残っていないこと');
    assert.ok(!html.includes('data-has-alert="1"'), 'レビューシートに自動検査アラートありの字が 0 件であること');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('Scenario 3: engine.resolvePartMarkup が入れ子 illustrationParts を再帰解決でき、小 2 全字から四芒星きらめきが撤去されている', () => {
  const win = loadApp17InVm();
  const engine = win.APP17V2Engine;

  // 入れ子参照（例: 里→野/理、合→答、寺→小3以降、黒→点）がすべて非空 SVG へ解決できること
  for (const ch of ['里', '寺', '合', '黒', '野', '理', '答', '点']) {
    const markup = engine.resolvePartMarkup(ch);
    assert.ok(
      typeof markup === 'string' && markup.trim().length > 20,
      `resolvePartMarkup("${ch}") が空でなく SVG マークアップを返すこと`
    );
  }

  // 小 2 の v2 ファイル群に四芒星きらめきヘルパー呼び出しが残っていないこと
  const v2Files = [
    'grade2-nature.js',
    'grade2-living.js',
    'grade2-body.js',
    'grade2-life.js',
    'grade2-motion.js',
    'grade2-state.js',
  ];
  for (const fname of v2Files) {
    const src = fs.readFileSync(path.join(APP_DIR, 'v2', fname), 'utf8');
    assert.ok(
      !/\bsparkle\s*\(/.test(src),
      `site/app17/v2/${fname} に sparkle() 呼び出しが残っていないこと`
    );
  }

  // 歴史ジャンプ小 2 対象（42 字以上）の区間妥当性チェック
  const g2Items = win.KANJI_ORIGIN_DATA.items.filter((it) => it.grade === 2);
  let g2JumpCount = 0;
  for (const it of g2Items) {
    const j = engine.getHistoryJump(it.char);
    if (!j) continue;
    g2JumpCount++;
    const entry = engine.getV2Entry(it.char);
    const plan = engine.buildStagePlan(entry);
    assert.ok(
      Number.isInteger(j.from) && Number.isInteger(j.to) && j.from >= 0 && j.to > j.from && j.to < plan.stops.length,
      `「${it.char}」の歴史ジャンプ区間 (${j.from}..${j.to}) が stops (${plan.stops.length}) の範囲内であること`
    );
  }
  assert.ok(g2JumpCount >= 38, `小 2 の歴史ジャンプ登録数が 38 字以上であること（実際: ${g2JumpCount}）`);
});

test('Scenario 4: 小 2 主要改修字の三者一致・主流学説採用・俗説／禁止モチーフ／誤記排除契約をすべて満たす', () => {
  const win = loadApp17InVm();
  const engine = win.APP17V2Engine;
  const itemsByChar = new Map(
    win.KANJI_ORIGIN_DATA.items.filter((it) => it.grade === 2).map((it) => [it.char, it])
  );
  const notes = (win.KANJI_ORIGIN_DATA && win.KANJI_ORIGIN_DATA.originNotes) || {};

  const hasPart = (ch, part) => {
    const e = engine.getV2Entry(ch);
    return Boolean(e && Array.isArray(e.illustrationParts) && e.illustrationParts.some((p) => p.part === part));
  };
  const getMemoAndNote = (ch) => {
    const it = itemsByChar.get(ch);
    return [it ? it.memo : '', notes[ch] ? JSON.stringify(notes[ch]) : ''].join('\n');
  };

  // --- 1. 自然 ---
  assert.ok(hasPart('雲', '雨') && hasPart('雲', '云'), '「雲」が ip:[雨, 云] であること');
  assert.ok(hasPart('雪', '雨') && hasPart('雪', '彗'), '「雪」が ip:[雨, 彗] であること');
  assert.ok(hasPart('電', '雨') && hasPart('電', '申'), '「電」が ip:[雨, 申] であること');
  assert.ok(hasPart('池', '氵') && hasPart('池', '也'), '「池」が ip:[氵, 也] であること');
  assert.ok(hasPart('地', '土') && hasPart('地', '也'), '「地」が ip:[土, 也] であること');
  assert.ok(hasPart('星', '晶') && hasPart('星', '生'), '「星」が ip:[晶, 生] であること');
  assert.ok(hasPart('秋', '秋虫') && hasPart('秋', '火'), '「秋」が ip:[秋虫, 火] であること');
  assert.ok(hasPart('昼', '聿') && hasPart('昼', '日'), '「昼」が ip:[聿, 日] であること');
  assert.ok(itemsByChar.get('昼').memo.includes('晝'), '「昼」の memo に旧字「晝」が明記されていること');
  assert.ok(hasPart('時', '日') && hasPart('時', '止'), '「時」が ip:[日, 止] であること');
  assert.ok(hasPart('曜', '日') && hasPart('曜', '翟'), '「曜」が ip:[日, 翟] であること');
  assert.ok(!itemsByChar.get('夏').memo.includes('太陽'), '「夏」の本文 memo から俗説の太陽が除かれていること');
  assert.ok(!itemsByChar.get('東').memo.includes('太陽'), '「東」の本文 memo から俗説の太陽が除かれていること（別説は補足へ）');
  assert.ok(!itemsByChar.get('方').memo.includes('旗'), '「方」の本文 memo から旗が除かれていること');
  assert.ok(!/つらら/.test(itemsByChar.get('冬').memo), '「冬」の本文 memo が甲骨文の結び糸（終）起点であること');

  // --- 2. 生き物・人 ---
  assert.ok(hasPart('科', '禾') && hasPart('科', '斗'), '「科」が ip:[禾, 斗] であること');
  assert.ok(hasPart('茶', '艹') && hasPart('茶', '余'), '「茶」が ip:[艹, 余] であること');
  assert.ok(itemsByChar.get('茶').memo.includes('荼'), '「茶」の memo に本字「荼」が明記されていること');
  assert.ok(itemsByChar.get('姉').memo.includes('姊'), '「姉」の memo に本字「姊」が明記されていること');
  assert.ok(itemsByChar.get('麦').memo.includes('麥'), '「麦」の memo に旧字「麥」が明記されていること');
  assert.ok(hasPart('番', '釆') && hasPart('番', '田'), '「番」が ip:[釆, 田] であること');
  assert.ok(hasPart('里', '田') && hasPart('里', '土'), '「里」が ip:[田, 土] であること');
  assert.ok(hasPart('兄', '口') && hasPart('兄', '儿'), '「兄」が ip:[口, 儿] であること');
  assert.ok(hasPart('妹', '女') && hasPart('妹', '未'), '「妹」が ip:[女, 未] であること');
  assert.ok(!/おにぎり|海苔/.test(JSON.stringify(engine.getV2Entry('食'))), '「食」から海苔おにぎりが除かれていること');
  const maiV2 = engine.getV2Entry('毎');
  assert.equal(maiV2.mode, 'pictograph', '「毎」が髪飾りの母の象形（pictograph）であること');
  assert.ok(itemsByChar.get('毎').memo.includes('每'), '「毎」の memo に旧字「每」が明記されていること');
  assert.ok(!/草の芽|スカート/.test(itemsByChar.get('毎').memo), '「毎」の本文 memo から草の芽・スカートが除かれていること');

  // --- 3. からだ・ことば ---
  assert.ok(hasPart('体', '骨') && hasPart('体', '豊'), '「体」が旧字「體」に基づき ip:[骨, 豊] であること');
  assert.ok(itemsByChar.get('体').memo.includes('體'), '「体」の memo に旧字「體」が明記されていること');
  assert.ok(hasPart('色', '亻') && hasPart('色', '卩'), '「色」が ip:[亻, 卩] であること');
  assert.ok(hasPart('形', '开') && hasPart('形', '彡'), '「形」が ip:[开, 彡] であること');
  assert.ok(hasPart('思', '囟') && hasPart('思', '心'), '「思」が頭蓋骨 ip:[囟, 心] であること（田んぼでない）');
  assert.ok(!hasPart('思', '田'), '「思」が誤って「田」パーツを参照していないこと');
  assert.ok(hasPart('計', '言') && hasPart('計', '十'), '「計」が ip:[言, 十] であること');
  assert.ok(hasPart('記', '言') && hasPart('記', '己'), '「記」が ip:[言, 己] であること');
  assert.ok(hasPart('読', '言') && hasPart('読', '賣'), '「読」が ip:[言, 賣] であること');
  assert.ok(itemsByChar.get('読').memo.includes('讀'), '「読」の memo に旧字「讀」が明記されていること');
  assert.ok(hasPart('答', '艹') && hasPart('答', '合'), '「答」が本字「荅」に基づき ip:[艹, 合] であること');
  assert.ok(itemsByChar.get('答').memo.includes('荅'), '「答」の memo に本字「荅」が明記されていること');
  assert.ok(hasPart('教', '爻') && hasPart('教', '子') && hasPart('教', '攵'), '「教」が ip:[爻, 子, 攵] であること');
  assert.ok(hasPart('算', '竹') && hasPart('算', '具'), '「算」が ip:[竹, 具] であること');
  assert.ok(itemsByChar.get('太').memo.includes('泰'), '「太」の memo に本字「泰」が明記されていること');
  assert.ok(itemsByChar.get('声').memo.includes('聲'), '「声」の memo に旧字「聲」が明記されていること');

  // --- 4. くらし・道具 ---
  assert.ok(hasPart('家', '宀') && hasPart('家', '豕'), '「家」が ip:[宀, 豕] であること');
  assert.ok(hasPart('室', '宀') && hasPart('室', '至'), '「室」が ip:[宀, 至] であること');
  assert.ok(hasPart('国', '囗') && hasPart('国', '或'), '「国」が旧字「國」に基づき ip:[囗, 或] であること');
  assert.ok(itemsByChar.get('国').memo.includes('國'), '「国」の memo に旧字「國」が明記されていること');
  assert.ok(hasPart('寺', '止') && hasPart('寺', '寸'), '「寺」が ip:[止, 寸] であること');
  assert.ok(hasPart('場', '土') && hasPart('場', '昜'), '「場」が ip:[土, 昜] であること');
  assert.equal(itemsByChar.get('場').phoneticPart, '昜', '「場」の phoneticPart が誤記「易」でなく「昜」であること');
  assert.ok(hasPart('広', '广') && hasPart('広', '黄'), '「広」が旧字「廣」に基づき ip:[广, 黄] であること');
  assert.ok(itemsByChar.get('広').memo.includes('廣'), '「広」の memo に旧字「廣」が明記されていること');
  assert.ok(itemsByChar.get('戸').memo.includes('戶'), '「戸」の memo に旧字「戶」が明記されていること');
  assert.ok(getMemoAndNote('間').includes('閒'), '「間」の解説・補足に本字「閒」が明記されていること');
  assert.ok(itemsByChar.get('台').memo.includes('臺'), '「台」の memo に本字「臺」が明記されていること');
  assert.ok(hasPart('船', '舟') && hasPart('船', '㕣'), '「船」が ip:[舟, 㕣] であること');
  assert.ok(hasPart('紙', '糸') && hasPart('紙', '氏'), '「紙」が ip:[糸, 氏] であること');
  assert.ok(hasPart('細', '糸') && hasPart('細', '囟'), '「細」が ip:[糸, 囟] であること');
  assert.ok(hasPart('線', '糸') && hasPart('線', '泉'), '「線」が ip:[糸, 泉] であること');
  assert.ok(!getMemoAndNote('線').includes('電線'), '「線」の解説・補足から現代物「電線」が除かれていること');
  assert.ok(hasPart('組', '糸') && hasPart('組', '且'), '「組」が ip:[糸, 且] であること');
  assert.ok(hasPart('絵', '糸') && hasPart('絵', '會'), '「絵」が ip:[糸, 會] であること');
  assert.ok(itemsByChar.get('絵').memo.includes('繪'), '「絵」の memo に旧字「繪」が明記されていること');
  assert.ok(hasPart('画', '聿') && hasPart('画', '田'), '「画」が ip:[聿, 田] であること');
  assert.ok(itemsByChar.get('画').memo.includes('畫'), '「画」の memo に旧字「畫」が明記されていること');
  assert.ok(hasPart('図', '囗') && hasPart('図', '啚'), '「図」が ip:[囗, 啚] であること');
  assert.ok(itemsByChar.get('図').memo.includes('圖'), '「図」の memo に旧字「圖」が明記されていること');

  // --- 5. うごき・つくる ---
  assert.ok(hasPart('通', '辶') && hasPart('通', '甬'), '「通」が ip:[辶, 甬] であること');
  assert.ok(hasPart('週', '辶') && hasPart('週', '周'), '「週」が ip:[辶, 周] であること');
  assert.ok(hasPart('前', '止') && hasPart('前', '舟'), '「前」が原字「歬」に基づき ip:[止, 舟] であること');
  assert.ok(hasPart('買', '网') && hasPart('買', '貝'), '「買」が ip:[网, 貝] であること');
  assert.ok(hasPart('合', '亼') && hasPart('合', '器口'), '「合」が器・入れ物パーツ ip:[亼, 器口] であること');
  assert.ok(hasPart('当', '尚') && hasPart('当', '田'), '「当」が旧字「當」に基づき ip:[尚, 田] であること');
  assert.ok(itemsByChar.get('当').memo.includes('當'), '「当」の memo に旧字「當」が明記されていること');
  assert.ok(itemsByChar.get('歩').memo.includes('步'), '「歩」の memo に旧字「步」が明記されていること');
  assert.ok(itemsByChar.get('来').memo.includes('來'), '「来」の memo に旧字「來」が明記されていること');
  assert.ok(!/「くる」という同じ音/.test(getMemoAndNote('来')), '「来」の補足から日本語訓読み仮借の誤記が除かれていること');
  assert.ok(itemsByChar.get('帰').memo.includes('歸'), '「帰」の memo に旧字「歸」が明記されていること');
  assert.ok(itemsByChar.get('売').memo.includes('賣'), '「売」の memo に旧字「賣」が明記されていること');
  assert.ok(!getMemoAndNote('売').includes('壊'), '「売」の補足から別系字「壊」の誤例示が除かれていること');
  assert.ok(itemsByChar.get('会').memo.includes('會'), '「会」の memo に旧字「會」が明記されていること');

  // --- 6. ようす・こと ---
  assert.ok(hasPart('歌', '哥') && hasPart('歌', '欠'), '「歌」が ip:[哥, 欠] であること');
  assert.ok(hasPart('汽', '氵') && hasPart('汽', '气'), '「汽」が ip:[氵, 气] であること');
  assert.ok(hasPart('古', '十') && hasPart('古', '器口'), '「古」が器・入れ物パーツ ip:[十, 器口] であること');
  assert.ok(hasPart('黒', '囱') && hasPart('黒', '火'), '「黒」が ip:[囱, 火] であること');
  assert.ok(itemsByChar.get('黒').memo.includes('黑'), '「黒」の memo に旧字「黑」が明記されていること');
  assert.ok(hasPart('書', '聿') && hasPart('書', '者'), '「書」が ip:[聿, 者] であること');
  assert.ok(hasPart('新', '亲') && hasPart('新', '斤'), '「新」が ip:[亲, 斤] であること');
  assert.ok(hasPart('親', '亲') && hasPart('親', '見'), '「親」が ip:[亲, 見] であること');
  assert.ok(hasPart('直', '指事縦線') && hasPart('直', '目'), '「直」が ip:[指事縦線, 目] であること');
  assert.ok(!itemsByChar.get('直').memo.includes('L字'), '「直」の本文 memo から誤った「L字定規」が除かれていること');
  assert.ok(
    (hasPart('点', '黒') || (hasPart('点', '囱') && hasPart('点', '火'))) && hasPart('点', '占'),
    '「点」が旧字「點」に基づき黒（囱+火）＋占のパーツで構成されていること'
  );
  assert.ok(itemsByChar.get('点').memo.includes('點'), '「点」の memo に旧字「點」が明記されていること');
  assert.ok(hasPart('頭', '豆') && hasPart('頭', '頁'), '「頭」が ip:[豆, 頁] であること');
  assert.ok(hasPart('同', '凡') && hasPart('同', '口'), '「同」が ip:[凡, 口] であること');
  assert.ok(itemsByChar.get('楽').memo.includes('樂'), '「楽」の memo に旧字「樂」が明記されていること');
  assert.ok(itemsByChar.get('黄').memo.includes('黃'), '「黄」の memo に旧字「黃」が明記されていること');
  assert.ok(itemsByChar.get('万').memo.includes('萬'), '「万」の memo に旧字「萬」が明記されていること');
  assert.ok(!getMemoAndNote('午').includes('よいしょ'), '「午」の補足から「よいしょ」が除かれていること');
  assert.ok(!getMemoAndNote('半').includes('八つに分ける'), '「半」の見出し誤記「八つに分ける」が修正されていること');
  assert.ok(!/飴玉|あめ玉/.test(getMemoAndNote('今')), '「今」から現代物「飴玉」が除かれていること');
});

test('Scenario 5: 小 2 二大原則総改修（ご指摘 8 字＋カテゴリ A/B/C/D）の品質・整合契約をすべて満たす', () => {
  const win = loadApp17InVm();
  const engine = win.APP17V2Engine;
  const radicals = win.APP17_V2_RADICALS || {};
  const data = win.KANJI_ORIGIN_DATA || {};
  const itemsByChar = new Map(
    (data.items || []).filter((it) => it.grade === 2).map((it) => [it.char, it])
  );
  const notes = data.originNotes || {};
  const compOrigins = data.componentOrigins || {};

  const hasPart = (ch, part) => {
    const e = engine.getV2Entry(ch);
    return Boolean(e && Array.isArray(e.illustrationParts) && e.illustrationParts.some((p) => p.part === part));
  };

  // 1. 器・入れ物・囲い用の共通パーツ「器口」が新設され、合・古・公が人間の口ではなく器口を使っている
  assert.ok(typeof radicals['器口'] === 'string' && radicals['器口'].length > 30, 'APP17_V2_RADICALS["器口"] が定義されていること');
  for (const ch of ['合', '古', '公']) {
    assert.ok(hasPart(ch, '器口'), `「${ch}」が人間の口ではなく「器口」を使用していること`);
    assert.ok(!hasPart(ch, '口'), `「${ch}」に人間の「口」が残っていないこと`);
  }

  // 2. 言の共通パーツから四芒星きらめきが除去されていること
  assert.ok(typeof radicals['言'] === 'string', 'APP17_V2_RADICALS["言"] が存在すること');
  assert.ok(!/きらめき|sparkle/i.test(radicals['言']), 'radicals["言"] に四芒星きらめきが残っていないこと');

  // 3. 姉と𠂔・市の完全整合（かんざし廃止・phoneticPart='𠂔'・componentOrigins/originNotes完備）
  assert.ok(typeof radicals['𠂔'] === 'string' && !/かんざし|簪|花飾り/.test(radicals['𠂔']), 'radicals["𠂔"] からかんざし表現が廃止されていること');
  assert.equal(itemsByChar.get('姉').phoneticPart, '𠂔', '「姉」の phoneticPart が本字の音符「𠂔」であること');
  assert.ok(typeof compOrigins['𠂔'] === 'string' && compOrigins['𠂔'].length >= 10, 'componentOrigins["𠂔"] が整備されていること');
  assert.ok(notes['𠂔'] && Array.isArray(notes['𠂔'].sections) && notes['𠂔'].sections.length >= 2, 'originNotes["𠂔"] が整備されていること');
  assert.ok(typeof compOrigins['市'] === 'string' && !/ひざまずく/.test(compOrigins['市']), 'componentOrigins["市"] から旧俗説（ひざまずく人）が除かれていること');

  // 4. 理が斧（王）ではなく 3 粒の玉（玉）を参照していること
  assert.ok(hasPart('理', '玉') && hasPart('理', '里'), '「理」が斧の「王」ではなく玉の「玉」と「里」を参照していること');
  assert.ok(!hasPart('理', '王'), '「理」が「王」（斧）を参照していないこと');

  // 5. 星の上下配置（晶が上・生が下）
  const hoshi = engine.getV2Entry('星');
  const shoPart = hoshi.illustrationParts.find((p) => p.part === '晶');
  const seiPart = hoshi.illustrationParts.find((p) => p.part === '生');
  assert.ok(shoPart && seiPart, '「星」に晶と生のパーツがあること');
  assert.ok(shoPart.box.y < seiPart.box.y, `「星」は上＝晶(y=${shoPart.box.y})・下＝生(y=${seiPart.box.y}) の配置であること`);

  // 6. 画・台・雪・地・間・羽は小篆開始＋甲骨文/金文の ? 補足図版（figure）収録
  for (const ch of ['画', '台', '雪', '地', '間', '羽']) {
    const g = engine.getAncientGlyph(ch);
    assert.ok(g, `「${ch}」の古文字が存在すること`);
    const stage1 = Array.isArray(g.eras) && g.eras.length > 0 ? g.eras[0] : g;
    assert.equal(stage1.script, 'seal', `「${ch}」の Stage 1 が小篆（seal）開始であること`);
    const note = notes[ch];
    assert.ok(note && Array.isArray(note.sections), `「${ch}」の originNotes が存在すること`);
    const hasFigure = note.sections.some((s) => s && s.figure && typeof s.figure.markup === 'string' && s.figure.markup.length > 20);
    assert.ok(hasFigure, `「${ch}」の originNotes に甲骨文/金文の補足図版（figure）が含まれること`);
  }

  // 7. 岩は Stage 1 が部品古文字 composite（山+石）＋originNotes に巖の補足図版
  const iwaG = engine.getAncientGlyph('岩');
  const iwaStage1 = Array.isArray(iwaG.eras) && iwaG.eras.length > 0 ? iwaG.eras[0] : iwaG;
  assert.equal(iwaStage1.script, 'composite', '「岩」の Stage 1 が部品古文字（composite: 山+石）であること');
  assert.ok(notes['岩'] && Array.isArray(notes['岩'].sections) && notes['岩'].sections.some((s) => s && s.figure && s.figure.markup), '「岩」の originNotes に旧字/異体字「巖」の補足図版があること');

  // 8. 麦の解説・補足に甲骨文（來＝麦の穂のみ）と小篆での足（夊）追加が明記されていること
  const mugiText = [itemsByChar.get('麦').memo || '', JSON.stringify(notes['麦'] || {})].join('\n');
  assert.ok(/來/.test(mugiText) && /夊|足/.test(mugiText) && /小篆/.test(mugiText), '「麦」の解説・補足に甲骨文「來」から小篆で足「夊」が加わり「麥」になった経緯が明記されていること');

  // 9. selected-grade2.json が小篆開始 10 字と岩 composite と同期していること
  const selectedG2 = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', 'app17', 'ancient-svgs', 'selected-grade2.json'), 'utf8'));
  const selMap = new Map((selectedG2.items || selectedG2).map((e) => [e.key || e.char, e]));
  for (const ch of ['黒', '声', '新', '帰', '画', '台', '雪', '地', '間', '羽']) {
    const entry = selMap.get(ch);
    assert.ok(entry, `selected-grade2.json に「${ch}」が存在すること`);
    const firstScript = Array.isArray(entry.eras) && entry.eras.length > 0 ? entry.eras[0].script : entry.script;
    assert.equal(firstScript, 'seal', `selected-grade2.json の「${ch}」も小篆開始で同期していること`);
  }
  const iwaSel = selMap.get('岩');
  const iwaSelScript = Array.isArray(iwaSel.eras) && iwaSel.eras.length > 0 ? iwaSel.eras[0].script : iwaSel.script;
  assert.equal(iwaSelScript, 'composite', 'selected-grade2.json の「岩」も composite で同期していること');
});
