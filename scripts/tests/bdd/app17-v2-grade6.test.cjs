'use strict';

/**
 * BDD 受け入れテスト: app17 v2 小6全191字 全面整備（軽量v1メタデータ＋一次資料/部品古文字＋v2イラスト＋形声赤青色分け）
 *
 * Red -> Green 検証用（親エージェント管理・サブエージェント改変禁止）
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const { checkV2 } = require('../../app17/check-v2.cjs');

test('Scenario: 小6の全191字が v2 統一仕様（全体イラスト＋一次資料/部品古文字）で登録され、旧形声ゼロで品質チェックを通過する', () => {
  const res = checkV2({
    allowLegacyPhono: false,
    requireGrade: '6',
  });
  assert.equal(
    res.ok,
    true,
    `小6 v2 チェックに失敗しました:\n${(res.errors || []).slice(0, 30).join('\n')}`
  );
  const g6 = (res.gradeReports || []).find((r) => r.grade === 6);
  assert.ok(g6 && g6.total === 191 && g6.missing.length === 0, '小6の191字が漏れなく v2 登録されていること');
});
