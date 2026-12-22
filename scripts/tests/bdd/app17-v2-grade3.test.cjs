'use strict';

/**
 * BDD 受け入れテスト: app17 v2 小3全200字 全面刷新（＋湖・暗の旧形声刷新含む全440字統一）
 *
 * Red -> Green 検証用（親エージェント管理・サブエージェント改変禁止）
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const { checkV2 } = require('../../app17/check-v2.cjs');

test('Scenario: 小3の全200字が v2 統一仕様（全体イラスト＋一次資料古文字）で登録され、旧形声ゼロで品質チェックを通過する', () => {
  const res = checkV2({
    allowLegacyPhono: false,
    requireGrade: '3',
  });
  assert.equal(
    res.ok,
    true,
    `小3 v2 チェックに失敗しました:\n${(res.errors || []).slice(0, 30).join('\n')}`
  );
  const g3 = (res.gradeReports || []).find((r) => r.grade === 3);
  assert.ok(g3 && g3.total === 200 && g3.missing.length === 0, '小3の200字が漏れなく v2 登録されていること');
});
