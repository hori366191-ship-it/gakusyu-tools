'use strict';

/**
 * BDD 受け入れテスト: app17 v2 Stage 0（絵）vs Stage 1（直後の古文字）全1026字監査と4枚並置チェックシート
 *
 * Red -> Green 検証用（親エージェント管理・サブエージェント改変禁止）
 * - Phase 1 確定後の全1026字（単一古文字 761 + 部品古文字 265）について、
 *   Stage 0（原形絵）と Stage 1（直後の古文字）・後段階（次時代/現代漢字）を網羅監査できること
 * - ランク分類（S: 構成・向き・別段階寄り・欠損 / A: 枠外・サイズ・位置・縦横比ズレ / OK）が
 *   異常ケースを見逃さず、数値指標に破綻がないこと
 * - 4枚並置チェックシート（原形絵 / Stage 1 / 後段階 / 現代漢字）を生成できること
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '../../..');
const AUDIT_SCRIPT = path.join(ROOT, 'scripts', 'app17', 'audit-origin-stage1.cjs');
const SHEET_SCRIPT = path.join(ROOT, 'scripts', 'app17', 'render-stage-compare-sheet.cjs');

test('全1026字の Stage 0 vs Stage 1 監査スクリプトが JSON と Markdown を完全出力する', () => {
  assert.ok(fs.existsSync(AUDIT_SCRIPT), 'scripts/app17/audit-origin-stage1.cjs が存在すること');

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'app17-origin-audit-'));
  const jsonOut = path.join(tmpDir, 'audit.json');
  const mdOut = path.join(tmpDir, 'audit.md');

  try {
    execFileSync(process.execPath, [AUDIT_SCRIPT, '--json-out', jsonOut, '--md', mdOut], {
      cwd: ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    assert.ok(fs.existsSync(jsonOut), 'JSON 監査結果が出力されること');
    assert.ok(fs.existsSync(mdOut), 'Markdown 監査レポートが出力されること');

    const data = JSON.parse(fs.readFileSync(jsonOut, 'utf8'));
    const md = fs.readFileSync(mdOut, 'utf8');

    assert.equal(data.summary.total, 1026, '全1026字が網羅されること');
    assert.equal(data.records.length, 1026, 'records が1026件あること');

    // 単一古文字 759 + 部品古文字 267 = 1026（岩を 山+石、練を 糸+柬 の部品古文字へ整合）
    assert.equal(data.summary.byStage1Kind.single, 759, '単一古文字が759字であること');
    assert.equal(data.summary.byStage1Kind.composite, 267, '部品古文字が267字であること');

    // 学年別件数合計 = 1026（小1:80, 小2:160, 小3:200, 小4:202, 小5:193, 小6:191）
    const expectedGrades = { 1: 80, 2: 160, 3: 200, 4: 202, 5: 193, 6: 191 };
    let gradeSum = 0;
    for (const [g, expected] of Object.entries(expectedGrades)) {
      const entry = data.summary.byGrade[g] || data.summary.byGrade[Number(g)];
      assert.ok(entry, `学年 ${g} の集計があること`);
      assert.equal(entry.total, expected, `小${g} の総数が ${expected} であること`);
      assert.equal(entry.S + entry.A + entry.OK, entry.total, `小${g} の S+A+OK が総数と一致すること`);
      gradeSum += entry.total;
    }
    assert.equal(gradeSum, 1026, '学年合計が1026であること');

    // ランク合計 = 1026
    const byRank = data.summary.byRank;
    assert.equal(byRank.S + byRank.A + byRank.OK, 1026, 'S + A + OK が 1026 と一致すること');

    // 各レコードの数値妥当性と必須フィールド
    const seen = new Set();
    for (const r of data.records) {
      assert.ok(typeof r.char === 'string' && r.char.length > 0, 'char が文字列であること');
      assert.ok(!seen.has(r.char), `char の重複がないこと: ${r.char}`);
      seen.add(r.char);
      assert.ok(['S', 'A', 'OK'].includes(r.rank), `rank が S/A/OK であること: ${r.char}=${r.rank}`);
      assert.ok(['single', 'composite'].includes(r.stage1Kind), `stage1Kind が妥当であること: ${r.char}`);
      assert.ok(Array.isArray(r.reasons), `reasons が配列であること: ${r.char}`);
      assert.ok(r.metrics && typeof r.metrics === 'object', `metrics があること: ${r.char}`);
      if (r.metrics.missingOrigin) {
        assert.equal(r.rank, 'S', `原形絵なし（小3〜小6または欠損）は S ランク集計となること: ${r.char}`);
      } else {
        assert.ok(r.metrics.stage1BBox && r.metrics.stage1BBox.w > 0 && r.metrics.stage1BBox.h > 0, `stage1BBox が正であること: ${r.char}`);
        assert.ok(r.metrics.stage0BBox && r.metrics.stage0BBox.w > 0 && r.metrics.stage0BBox.h > 0, `stage0BBox が正であること: ${r.char}`);
        assert.ok(Number.isFinite(r.metrics.bboxIoU) && r.metrics.bboxIoU >= 0 && r.metrics.bboxIoU <= 1, `bboxIoU が 0..1 であること: ${r.char}`);
        assert.ok(Number.isFinite(r.metrics.outOfBounds0) && r.metrics.outOfBounds0 >= 0, `outOfBounds0 が非負有限数であること: ${r.char}`);
        assert.ok(Number.isFinite(r.metrics.centerDist) && r.metrics.centerDist >= 0, `centerDist が非負有限数であること: ${r.char}`);
        assert.ok(Number.isFinite(r.metrics.silSimStage1) && r.metrics.silSimStage1 >= 0 && r.metrics.silSimStage1 <= 1, `silSimStage1 が 0..1 であること: ${r.char}`);
        if (r.metrics.outOfBounds0 > 4) {
          assert.notEqual(r.rank, 'OK', `枠外はみ出し(${r.metrics.outOfBounds0.toFixed(1)}px)の字が OK にならないこと: ${r.char}`);
        }
      }
    }

    // Markdown に学年別サマリー表と S/A ランクセクションが含まれること
    assert.ok(md.includes('小1') && md.includes('小6'), 'Markdown に学年別集計が含まれること');
    assert.ok(md.includes('Sランク') || md.includes('S ランク'), 'Markdown に Sランク セクションが含まれること');
    assert.ok(md.includes('Aランク') || md.includes('A ランク'), 'Markdown に Aランク セクションが含まれること');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('監査ロジックが別段階寄り・枠外はみ出し・絵欠損を確実に S/A 判定する', () => {
  assert.ok(fs.existsSync(AUDIT_SCRIPT), 'scripts/app17/audit-origin-stage1.cjs が存在すること');
  const mod = require(AUDIT_SCRIPT);
  assert.equal(typeof mod.classifyMetrics, 'function', 'classifyMetrics をエクスポートすること');

  // 1. 欠損は S
  const resMissing = mod.classifyMetrics({ missingOrigin: true });
  assert.equal(resMissing.rank, 'S', '欠損は S ランク');

  // 2. 後段階寄り（直後の古文字より後段階に強く似ている＝復パターン）は S
  const resLater = mod.classifyMetrics({
    missingOrigin: false,
    outOfBounds0: 0,
    bboxIoU: 0.28,
    widthRatio: 0.27,
    heightRatio: 0.95,
    aspectRatioDiff: 3.5,
    centerDist: 7,
    silSimStage1: 0.22,
    silSimLater: 0.68,
    laterBias: 0.46,
    thinStage1: false,
    hasLaterEra: true,
    stage0BBox: { x: 20, y: 20, w: 160, h: 160 },
    stage1BBox: { x: 80, y: 24, w: 42, h: 152 },
  });
  assert.equal(resLater.rank, 'S', '後段階寄り（復パターン）は S ランク');
  assert.ok(resLater.reasons.length > 0, '理由が記録されること');

  // 3. 形状は近いが枠外はみ出し（気・奏・尊・化パターン）は A（または S）
  const resOob = mod.classifyMetrics({
    missingOrigin: false,
    outOfBounds0: 45,
    bboxIoU: 0.55,
    widthRatio: 0.85,
    heightRatio: 0.85,
    aspectRatioDiff: 1.1,
    centerDist: 10,
    silSimStage1: 0.62,
    silSimLater: 0.55,
    laterBias: -0.07,
    thinStage1: false,
    hasLaterEra: true,
    stage0BBox: { x: -45, y: 10, w: 260, h: 180 },
    stage1BBox: { x: 20, y: 20, w: 160, h: 160 },
  });
  assert.notEqual(resOob.rank, 'OK', '枠外はみ出しは OK にならないこと');

  // 4. 形状・サイズ・位置すべて良好なケースは OK
  const resOk = mod.classifyMetrics({
    missingOrigin: false,
    outOfBounds0: 0,
    bboxIoU: 0.78,
    widthRatio: 0.95,
    heightRatio: 0.96,
    aspectRatioDiff: 1.05,
    centerDist: 4.2,
    silSimStage1: 0.72,
    silSimLater: 0.65,
    laterBias: -0.07,
    thinStage1: false,
    hasLaterEra: true,
    stage0BBox: { x: 22, y: 20, w: 156, h: 160 },
    stage1BBox: { x: 26, y: 22, w: 148, h: 154 },
  });
  assert.equal(resOk.rank, 'OK', '良好なケースは OK ランク');
});

test('4枚並置チェックシート生成スクリプトが指定字の比較HTMLを出力する', () => {
  assert.ok(fs.existsSync(SHEET_SCRIPT), 'scripts/app17/render-stage-compare-sheet.cjs が存在すること');

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'app17-compare-sheet-'));
  const htmlOut = path.join(tmpDir, 'compare.html');

  try {
    execFileSync(process.execPath, [SHEET_SCRIPT, '--chars', '復,年,気,値', '--out', htmlOut], {
      cwd: ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    assert.ok(fs.existsSync(htmlOut), 'HTML シートが出力されること');
    const html = fs.readFileSync(htmlOut, 'utf8');

    for (const ch of ['復', '年', '気', '値']) {
      assert.ok(html.includes(ch), `HTML に指定字「${ch}」が含まれること`);
    }
    // 4コマ（原形 / Stage 1 / 後段階 / 現代漢字）のラベルと SVG が含まれること
    assert.ok(html.includes('原形') || html.includes('Stage 0'), '原形絵コマが含まれること');
    assert.ok(html.includes('Stage 1') || html.includes('直後'), 'Stage 1 コマが含まれること');
    assert.ok(html.includes('後段階') || html.includes('次時代'), '後段階コマが含まれること');
    assert.ok(html.includes('漢字'), '現代漢字コマが含まれること');
    const svgCount = (html.match(/<svg\b/g) || []).length;
    assert.ok(svgCount >= 12, `4字×複数コマの SVG が描画されていること（実測: ${svgCount}）`);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
