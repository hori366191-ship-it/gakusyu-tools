'use strict';

/**
 * BDD 受け入れテスト: app17 Step 2 — 検品基盤（自動品質チェッカー＆三者対照レビューシート生成）
 *
 * Red -> Green 検証用（親エージェント管理・サブエージェント改変禁止）
 * - 正本: docs/app17-字源品質基準と再設計.md 第 3 章（ゲート 1 / ゲート 2）
 * - ゲート 1: scripts/app17/check-etymology-quality.cjs（禁止モチーフ・共通部首統一・三者整合・歴史ジャンプ）
 * - ゲート 2: scripts/app17/build-review-sheet.cjs（解説文＋主流学説枠＋歴史ジャンプ区分＋原形絵/古文字/現代字の横並び HTML）
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '../../..');
const CHECK_SCRIPT = path.join(ROOT, 'scripts', 'app17', 'check-etymology-quality.cjs');
const SHEET_SCRIPT = path.join(ROOT, 'scripts', 'app17', 'build-review-sheet.cjs');

test('Scenario 1: 自動品質チェッカー check-etymology-quality.cjs がモジュール・CLI 両方で小 1 全 80 字を検査できる', () => {
  assert.ok(fs.existsSync(CHECK_SCRIPT), 'scripts/app17/check-etymology-quality.cjs が存在すること');

  const mod = require(CHECK_SCRIPT);
  assert.equal(typeof mod.checkEtymologyQuality, 'function', 'checkEtymologyQuality 関数を export していること');

  const report = mod.checkEtymologyQuality({ grades: [1] });
  assert.ok(report && typeof report === 'object', '検査結果オブジェクトが返ること');
  assert.equal(report.summary.checkedCount, 80, '小 1 全 80 字が検査対象になっていること');
  assert.ok(Array.isArray(report.bannedMotifHits), 'bannedMotifHits 配列があること');
  assert.ok(Array.isArray(report.radicalUnificationIssues), 'radicalUnificationIssues 配列があること');
  assert.ok(Array.isArray(report.consistencyIssues), 'consistencyIssues 配列があること');
  assert.ok(Array.isArray(report.historyJumpIssues), 'historyJumpIssues 配列があること');

  // 合成テストデータで禁止モチーフ・三者整合・共通部首未統一を見逃さず検出できること（全学年精査後も壊れない検出力回帰テスト）
  const mockWin = {
    KANJI_ORIGIN_DATA: {
      items: [
        {
          char: '仮',
          grade: 1,
          memo: 'リボンと眼鏡をつけた人が横断歩道を渡る字',
          semanticPart: '亻',
          phoneticPart: '反',
          memoParts: [{ text: 'リボンと眼鏡' }],
        },
      ],
      originNotes: {},
    },
    APP17_V2_ENTRIES: {
      '仮': {
        char: '仮',
        mode: 'phono',
        components: [{ glyph: '亻', role: 'semantic' }],
        illustrationSvg: '<g><!-- 横断歩道 --></g>',
      },
    },
    APP17_V2_ANCIENT_GLYPHS: {},
    APP17_V2_HISTORY_JUMPS: {},
  };
  const reportMock = mod.checkEtymologyQuality({ window: mockWin, grades: [1] });
  assert.ok(
    reportMock.bannedMotifHits.some((h) => h.word === 'リボン') &&
      reportMock.bannedMotifHits.some((h) => h.word === '眼鏡') &&
      reportMock.bannedMotifHits.some((h) => h.word === '横断歩道'),
    '禁止モチーフ検査がリボン・眼鏡・横断歩道等を検出できること'
  );
  assert.ok(
    reportMock.radicalUnificationIssues.length > 0,
    '共通部首統一検査が未統一の単体 illustrationSvg を検出できること'
  );
  assert.ok(
    reportMock.consistencyIssues.length > 0,
    '三者整合検査が phoneticPart と v2 components の不整合を検出できること'
  );

  // CLI 経由で JSON レポート出力できること（一時ディレクトリに書き出して後始末）
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'app17-qa-test-'));
  const jsonOut = path.join(tmpDir, 'qa-g1.json');
  try {
    execFileSync(process.execPath, [CHECK_SCRIPT, '--grade=1', '--json-out', jsonOut], {
      cwd: ROOT,
      encoding: 'utf8',
      stdio: 'pipe',
    });
    assert.ok(fs.existsSync(jsonOut), '--json-out で JSON レポートが出力されること');
    const parsed = JSON.parse(fs.readFileSync(jsonOut, 'utf8'));
    assert.equal(parsed.summary.checkedCount, 80, 'CLI 出力 JSON の checkedCount が 80 であること');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('Scenario 2: 三者対照レビューシート生成 build-review-sheet.cjs が解説・学説枠・歴史ジャンプ・3コマ SVG を横並び出力する', () => {
  assert.ok(fs.existsSync(SHEET_SCRIPT), 'scripts/app17/build-review-sheet.cjs が存在すること');

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'app17-sheet-test-'));
  const htmlOut = path.join(tmpDir, 'review-sample.html');
  const g1HtmlOut = path.join(tmpDir, 'review-grade1.html');
  try {
    // 絞り込み生成（代表 5 字）
    execFileSync(
      process.execPath,
      [SHEET_SCRIPT, '--chars=四,年,学,左,木', '--out', htmlOut],
      { cwd: ROOT, encoding: 'utf8', stdio: 'pipe' }
    );
    assert.ok(fs.existsSync(htmlOut), '代表 5 字のレビューシート HTML が生成されること');
    const html = fs.readFileSync(htmlOut, 'utf8');

    // 5 字すべてが含まれ、解説・学説枠・歴史ジャンプ・3 コマ見出し（原形・古文字・現代漢字）・SVG が揃っていること
    for (const ch of ['四', '年', '学', '左', '木']) {
      assert.ok(html.includes(`data-char="${ch}"`), `レビューシートに「${ch}」の行（data-char="${ch}"）があること`);
    }
    assert.ok(html.includes('<svg'), 'レビューシートにインライン SVG が埋め込まれていること');
    assert.ok(html.includes('原形'), '原形絵コマのラベルが含まれること');
    assert.ok(html.includes('現代漢字') || html.includes('漢字'), '現代漢字コマのラベルが含まれること');
    assert.ok(html.includes('主流学説') || html.includes('学説'), '主流学説・根拠メモ欄が含まれること');
    assert.ok(html.includes('歴史ジャンプ') || html.includes('別字交代'), '歴史ジャンプ区分欄が含まれること');
    assert.ok(html.includes('甲骨文'), '直後の古文字時代ラベルが含まれること');

    // 小 1 全 80 字の一括生成も正常完了し、80 件分の data-char が出力されること
    execFileSync(
      process.execPath,
      [SHEET_SCRIPT, '--grade=1', '--out', g1HtmlOut],
      { cwd: ROOT, encoding: 'utf8', stdio: 'pipe' }
    );
    const g1Html = fs.readFileSync(g1HtmlOut, 'utf8');
    const cardMatches = g1Html.match(/data-char="/g) || [];
    assert.equal(cardMatches.length, 80, '小 1 レビューシートに全 80 字分のエントリが出力されること');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
