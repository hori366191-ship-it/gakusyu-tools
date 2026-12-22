'use strict';

/**
 * BDD 受け入れテスト: app17 v2 小5全193字 全面整備（軽量v1メタデータ＋一次資料/部品古文字＋v2イラスト＋形声赤青色分け）
 *
 * Red -> Green 検証用（親エージェント管理・サブエージェント改変禁止）
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const { checkV2 } = require('../../app17/check-v2.cjs');

test('Scenario: 小5の全193字が v2 統一仕様（全体イラスト＋一次資料/部品古文字）で登録され、旧形声ゼロで品質チェックを通過する', () => {
  const res = checkV2({
    allowLegacyPhono: false,
    requireGrade: '5',
  });
  assert.equal(
    res.ok,
    true,
    `小5 v2 チェックに失敗しました:\n${(res.errors || []).slice(0, 30).join('\n')}`
  );
  const g5 = (res.gradeReports || []).find((r) => r.grade === 5);
  assert.ok(g5 && g5.total === 193 && g5.missing.length === 0, '小5の193字が漏れなく v2 登録されていること');
});
