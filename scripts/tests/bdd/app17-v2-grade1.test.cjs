'use strict';

/**
 * BDD 受け入れテスト: app17 v2 小1全80字 全面刷新
 *
 * Red -> Green 検証用（親エージェント管理・サブエージェント改変禁止）
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const { checkV2 } = require('../../app17/check-v2.cjs');

test('Scenario: 小1の全80字が v2 統一仕様（全体イラスト＋一次資料古文字）で登録され、品質チェックを通過する', () => {
  const res = checkV2({
    allowLegacyPhono: true,
    requireGrade: '1',
  });
  assert.equal(
    res.ok,
    true,
    `小1 v2 チェックに失敗しました:\n${(res.errors || []).slice(0, 30).join('\n')}`
  );
  const g1 = (res.gradeReports || []).find((r) => r.grade === 1);
  assert.ok(g1 && g1.total === 80 && g1.missing.length === 0, '小1の80字が漏れなく v2 登録されていること');
});
