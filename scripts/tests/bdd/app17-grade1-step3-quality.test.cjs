'use strict';

/**
 * BDD 受け入れテスト: app17 Step 3 — 小 1 全 80 字の全面精査・三者一致・主流学説台帳・小 1 限定公開 UI
 *
 * Red -> Green 検証用（親エージェント管理・サブエージェント改変禁止）
 * - 正本: docs/app17-字源品質基準と再設計.md / docs/app17-小1主流学説台帳.md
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

test('Scenario 1: 小 1 全 80 字がゲート 1（自動品質チェッカー）および v2 検証を 0 件（完全グリーン）で通過する', () => {
  const { checkEtymologyQuality } = require(CHECK_SCRIPT);
  const report = checkEtymologyQuality({ grades: [1] });

  assert.equal(report.summary.checkedCount, 80, '小 1 全 80 字が検査対象であること');
  assert.deepEqual(
    report.bannedMotifHits,
    [],
    `禁止モチーフ検出が 0 件であること（残存: ${JSON.stringify(report.bannedMotifHits)}）`
  );
  assert.deepEqual(
    report.radicalUnificationIssues,
    [],
    `共通部首未統一が 0 件であること（残存: ${JSON.stringify(report.radicalUnificationIssues)}）`
  );
  assert.deepEqual(
    report.consistencyIssues,
    [],
    `三者整合アラートが 0 件であること（残存: ${JSON.stringify(report.consistencyIssues)}）`
  );
  assert.deepEqual(
    report.historyJumpIssues,
    [],
    `歴史ジャンプ定義漏れ・不整合が 0 件であること（残存: ${JSON.stringify(report.historyJumpIssues)}）`
  );
  assert.equal(report.summary.totalIssues, 0, '小 1 の自動品質課題合計が 0 件であること');

  const { checkV2 } = require(CHECK_V2_SCRIPT);
  const v2Res = checkV2({ allowLegacyPhono: true, requireGrade: '1' });
  assert.equal(v2Res.ok, true, `check-v2.cjs が OK であること（errors: ${JSON.stringify(v2Res.errors || [])}）`);
});

test('Scenario 2: 主流学説台帳 etymology-ledger.json に小 1 全 80 字が完備され、レビューシートに未記入・アラートが 0 件である', () => {
  assert.ok(fs.existsSync(LEDGER_PATH), 'scripts/app17/etymology-ledger.json が存在すること');
  const ledger = JSON.parse(fs.readFileSync(LEDGER_PATH, 'utf8'));

  const win = loadApp17InVm();
  const g1Items = win.KANJI_ORIGIN_DATA.items.filter((it) => it.grade === 1);
  assert.equal(g1Items.length, 80, '小 1 データが 80 字であること');

  const map = ledger.chars || ledger;
  for (const it of g1Items) {
    const entry = map[it.char];
    assert.ok(entry, `etymology-ledger.json に「${it.char}」の主流学説・根拠メモが存在すること`);
    const text = typeof entry === 'string' ? entry : JSON.stringify(entry);
    assert.ok(text.length >= 15, `「${it.char}」の主流学説・根拠メモが十分な説明（15 文字以上）を持つこと`);
  }

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'app17-step3-sheet-'));
  const htmlOut = path.join(tmpDir, 'review-grade1.html');
  try {
    execFileSync(process.execPath, [SHEET_SCRIPT, '--grade=1', '--out', htmlOut], {
      cwd: ROOT,
      encoding: 'utf8',
      stdio: 'pipe',
    });
    const html = fs.readFileSync(htmlOut, 'utf8');
    assert.equal((html.match(/data-char="/g) || []).length, 80, '小 1 全 80 字が出力されること');
    assert.ok(!html.includes('未記入（Step 3 で精査対象）'), 'レビューシートに未記入の主流学説メモが残っていないこと');
    assert.ok(!html.includes('data-has-alert="1"'), 'レビューシートに自動検査アラートありの字が 0 件であること');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('Scenario 3: 小 1 歴史ジャンプ 10 字・共通部首統一・主要修正字の三者一致契約をすべて満たす', () => {
  const win = loadApp17InVm();
  const engine = win.APP17V2Engine;
  const itemsByChar = new Map(
    win.KANJI_ORIGIN_DATA.items.filter((it) => it.grade === 1).map((it) => [it.char, it])
  );

  // 歴史ジャンプ 10 字（replace 1 / simplify 3 / erode 4 / add 2）
  const expectedJumps = {
    四: { kind: 'replace', strong: true },
    学: { kind: 'simplify', strong: false },
    円: { kind: 'simplify', strong: false },
    気: { kind: 'simplify', strong: false },
    年: { kind: 'erode', strong: false },
    赤: { kind: 'erode', strong: false },
    正: { kind: 'erode', strong: false },
    出: { kind: 'erode', strong: false },
    左: { kind: 'add', strong: false },
    右: { kind: 'add', strong: false },
  };
  for (const [ch, spec] of Object.entries(expectedJumps)) {
    const j = engine.getHistoryJump(ch);
    assert.ok(j, `「${ch}」に historyJump が登録されていること`);
    assert.equal(j.kind, spec.kind, `「${ch}」の historyJump.kind が ${spec.kind} であること`);
    assert.equal(Boolean(j.strong), spec.strong, `「${ch}」の historyJump.strong が ${spec.strong} であること`);
    const entry = engine.getV2Entry(ch);
    const plan = engine.buildStagePlan(entry);
    assert.ok(
      Number.isInteger(j.from) && Number.isInteger(j.to) && j.from >= 0 && j.to > j.from && j.to < plan.stops.length,
      `「${ch}」の区間 (${j.from}..${j.to}) が stops (${plan.stops.length}) の範囲内であること`
    );
  }

  // 共通部首統一対象 12 字がすべて illustrationParts 構成になっていること
  const requiredPartChars = ['空', '休', '先', '正', '出', '見', '名', '赤', '音', '本', '年', '学'];
  for (const ch of requiredPartChars) {
    const entry = engine.getV2Entry(ch);
    assert.ok(
      entry && Array.isArray(entry.illustrationParts) && entry.illustrationParts.length >= 1,
      `「${ch}」が共通部首参照（illustrationParts）で構成されていること`
    );
  }

  // 主要修正字の三者一致・旧説／誤記排除チェック
  const shi = itemsByChar.get('四');
  assert.ok(shi.memo.includes('亖') && shi.memo.includes('四'), '「四」の memo に亖から四への交代が明記されていること');

  const nen = itemsByChar.get('年');
  assert.equal(nen.category, '会意', '「年」が現代古文字学の主流説（会意）に修正されていること');
  assert.equal(nen.semanticPart, undefined, '「年」は形声（千音符）ではないため semanticPart が未定義であること');
  assert.equal(nen.phoneticPart, undefined, '「年」は形声（千音符）ではないため phoneticPart が未定義であること');
  assert.ok(nen.memo.includes('禾') && nen.memo.includes('人'), '「年」の memo が「禾（稲）」と「人」を語っていること');
  assert.ok(!nen.memo.includes('千'), '「年」の本文 memo から誤った旧説「千」が取り除かれていること');

  const en = itemsByChar.get('円');
  assert.ok(en.memo.includes('圓'), '「円」の memo に旧字「圓」が明記されていること');
  assert.ok(!en.memo.includes('硬貨'), '「円」の本文 memo から現代硬貨へのこじつけが取り除かれていること');
  const inOrigin = win.KANJI_ORIGIN_DATA.componentOrigins && win.KANJI_ORIGIN_DATA.componentOrigins['員'];
  assert.ok(
    inOrigin && !inOrigin.includes('口と貝') && !/損の音を表す部品/.test(inOrigin),
    '「円」の音符 componentOrigins["員"] が他学年ファイルにより「口と貝／損の音」で上書きされていないこと'
  );
  assert.ok(
    inOrigin && (inOrigin.includes('丸い器') || inOrigin.includes('鼎')),
    '「円」の音符 componentOrigins["員"] が丸い器（鼎）の主流説と一致していること'
  );

  const seiV2 = engine.getV2Entry('正');
  assert.ok(
    seiV2 && Array.isArray(seiV2.illustrationParts) && seiV2.illustrationParts.some((p) => p.part === '囗') && !seiV2.illustrationParts.some((p) => p.part === '口'),
    '「正」の原形絵が人間の「口」ではなく城郭・目標を表す「囗」パーツと「止」で構成されていること'
  );

  const ki = itemsByChar.get('気');
  assert.ok(ki.memo.includes('氣'), '「気」の memo に旧字「氣」が明記されていること');
  assert.ok(!ki.memo.includes('エネルギー'), '「気」の本文 memo から現代的表現「エネルギー」が取り除かれていること');

  const gaku = itemsByChar.get('学');
  const gakuV2 = engine.getV2Entry('学');
  assert.ok(!JSON.stringify(gakuV2).includes('筆'), '「学」の v2 データに「筆」が一切残っていないこと');
  assert.ok(
    gakuV2.illustrationParts.some((p) => p.part === '爻'),
    '「学」が共通部首正本「爻」を参照していること'
  );
  assert.ok(gaku.memo.includes('學') || (win.KANJI_ORIGIN_DATA.originNotes['学'] && JSON.stringify(win.KANJI_ORIGIN_DATA.originNotes['学']).includes('學')), '「学」の解説・補足に旧字「學」が明記されていること');

  const migi = itemsByChar.get('右');
  assert.ok(!migi.memo.includes('祝詞'), '「右」の本文 memo から白川静独自説「祝詞」が取り除かれていること（別説は補足へ）');

  const haya = itemsByChar.get('早');
  assert.ok(!haya.memo.includes('甲冑'), '「早」の本文 memo から「甲冑」が取り除かれていること');

  const ju = itemsByChar.get('十');
  assert.ok(ju.memo.includes('縦') && !ju.memo.includes('両手の十本の指'), '「十」の本文 memo が甲骨文の縦棒1本と一致していること');

  const aoV2 = engine.getV2Entry('青');
  assert.ok(!JSON.stringify(aoV2).includes('染め壺'), '「青」の v2 データから「染め壺」が取り除かれ井戸・丹砂へ統一されていること');

  const kyuV2 = engine.getV2Entry('九');
  assert.ok(/腕|ひじ|肘/.test(kyuV2.illustrationSvg || ''), '「九」の原形絵が「ひじを曲げた腕」として描かれていること');
});

test('Scenario 4: 小 1 限定公開モードが本番 app.js に実装され、未検品の小 2〜小 6 が UI・検索・URL クエリで保護されている', () => {
  const appJs = fs.readFileSync(path.join(APP_DIR, 'app.js'), 'utf8');
  assert.ok(
    /PUBLISHED_GRADES/.test(appJs),
    'site/app17/app.js に公開済み学年制御（PUBLISHED_GRADES）が定義されていること'
  );
  assert.ok(
    /isPublishedGrade|PUBLISHED_GRADES\.includes|PUBLISHED_GRADES\.has/.test(appJs),
    'site/app17/app.js が学年タブ・検索・URL クエリで公開済み学年判定を行っていること'
  );
  assert.ok(
    appJs.includes('準備中'),
    '未検品学年（2〜6 年）に「準備中」の表示または案内があること'
  );
  // 既存データおよび inspect 検品機能は維持されること
  const win = loadApp17InVm();
  assert.ok(
    win.KANJI_ORIGIN_DATA.items.some((it) => it.grade === 2 && it.char === '海'),
    '既存テスト互換のため DATA.items 自体は維持されていること'
  );
});

test('Scenario 5: 「学」が案 1（小篆「學」開始＋甲骨文の「子なし」を補足で紹介）で三者完全一致し、小 1 全 80 字の絵が直前古文字にフィットしている', () => {
  const win = loadApp17InVm();
  const engine = win.APP17V2Engine;

  // 1. 「学」の案 1 契約
  const gakuEntry = engine.getV2Entry('学');
  const gakuPlan = engine.buildStagePlan(gakuEntry);
  assert.equal(gakuPlan.stops.length, 3, '「学」のステージ数が 3（原形 → 小篆（學） → 現代漢字）であること');
  assert.equal(
    gakuPlan.items[1] && gakuPlan.items[1].era && gakuPlan.items[1].era.script,
    'seal',
    '「学」の Stage 1 が小篆（seal）であること'
  );
  assert.ok(
    String(gakuPlan.items[1] && gakuPlan.items[1].label || '').includes('學'),
    '「学」の Stage 1 ラベルに旧字「學」が含まれていること'
  );
  const gakuJump = engine.getHistoryJump('学');
  assert.equal(gakuJump.from, 1, '「学」の historyJump.from が 1 であること');
  assert.equal(gakuJump.to, 2, '「学」の historyJump.to が 2 であること');

  const gakuNote = win.KANJI_ORIGIN_DATA.originNotes && win.KANJI_ORIGIN_DATA.originNotes['学'];
  const gakuNoteText = JSON.stringify(gakuNote || {});
  assert.ok(
    gakuNoteText.includes('甲骨文') && gakuNoteText.includes('子'),
    '「学」の ? 補足ダイアログ（originNotes）に、最古の甲骨文には「子」がなかった歴史的経緯が紹介されていること'
  );
  const gakuOracleSec = (gakuNote && Array.isArray(gakuNote.sections) ? gakuNote.sections : [])
    .find((s) => s && s.figure && typeof s.figure.markup === 'string' && s.figure.markup.includes('<path'));
  assert.ok(
    gakuOracleSec && typeof gakuOracleSec.figure.viewBox === 'string' && gakuOracleSec.figure.viewBox.trim().length > 0,
    '「学」の ? 補足ダイアログ（originNotes）のセクションに甲骨文 SVG 画像（figure.viewBox + figure.markup）が定義されていること'
  );
  const appJsSrc = fs.readFileSync(path.join(APP_DIR, 'app.js'), 'utf8');
  assert.ok(
    appJsSrc.includes('k17-note-figure') && appJsSrc.includes('sec.figure'),
    'site/app17/app.js の補足ダイアログ描画処理が sec.figure（SVG 図版）を描画すること'
  );

  // 2. 一・二・三・五・十 から余計な装飾（珠・きらめき・金文丸印）が取り除かれていること
  for (const ch of ['一', '二', '三', '五', '十']) {
    const svg = (engine.getV2Entry(ch) && engine.getV2Entry(ch).illustrationSvg) || '';
    assert.ok(!svg.includes('#fdfaf3'), `「${ch}」の原形絵から余計なきらめき（#fdfaf3）が取り除かれていること`);
    if (ch === '一' || ch === '二' || ch === '三') {
      assert.ok(!svg.includes('#e36846'), `「${ch}」の原形絵から余計な赤い珠（#e36846）が取り除かれていること`);
    }
    if (ch === '十') {
      assert.ok(!/<circle\b/.test(svg), '「十」の原形絵から金文由来の丸印（<circle>）が取り除かれていること');
    }
  }

  // 3. audit-origin-stage1 で小 1 全 80 字が S=0 / A=0（全 80 字 OK）かつ「九」の中心ズレが改善していること
  const audit = require(path.join(ROOT, 'scripts', 'app17', 'audit-origin-stage1.cjs'));
  const app = audit.loadApp();
  const g1Items = app.items.filter((it) => Number(it.grade) === 1);
  assert.equal(g1Items.length, 80, '小 1 が 80 字であること');

  const nonOk = [];
  let kyuMetrics = null;
  for (const it of g1Items) {
    const rec = audit.analyzeChar(app, it);
    if (rec.rank !== 'OK') {
      nonOk.push({
        char: rec.char,
        rank: rec.rank,
        reasons: rec.reasons,
        sim1: rec.metrics.silSimStage1,
        laterBias: rec.metrics.laterBias,
        iou: rec.metrics.bboxIoU,
        wRatio: rec.metrics.widthRatio,
        hRatio: rec.metrics.heightRatio,
        arDiff: rec.metrics.aspectRatioDiff,
        centerDist: rec.metrics.centerDist,
      });
    }
    if (rec.char === '九') kyuMetrics = rec.metrics;
  }

  assert.deepEqual(
    nonOk,
    [],
    `小 1 全 80 字の audit-origin-stage1 が S=0 / A=0 であること（残存: ${JSON.stringify(nonOk)}）`
  );
  assert.ok(
    kyuMetrics && kyuMetrics.centerDist < 12,
    `「九」の中心ズレが改善していること（centerDist=${kyuMetrics && kyuMetrics.centerDist} < 12）`
  );
});
