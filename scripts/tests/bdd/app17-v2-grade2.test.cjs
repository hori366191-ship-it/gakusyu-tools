'use strict';

/**
 * BDD 受け入れテスト: app17 v2 小2全160字 全面刷新
 *
 * Red -> Green 検証用（親エージェント管理・サブエージェント改変禁止）
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const { checkV2 } = require('../../app17/check-v2.cjs');

test('Scenario: 小2の全160字が v2 統一仕様（全体イラスト＋一次資料古文字）で登録され、品質チェックを通過する', () => {
  const res = checkV2({
    allowLegacyPhono: true,
    requireGrade: '2',
  });
  assert.equal(
    res.ok,
    true,
    `小2 v2 チェックに失敗しました:\n${(res.errors || []).slice(0, 30).join('\n')}`
  );
  const g2 = (res.gradeReports || []).find((r) => r.grade === 2);
  assert.ok(g2 && g2.total === 160 && g2.missing.length === 0, '小2の160字が漏れなく v2 登録されていること');
});
