'use strict';

/**
 * BDD 受け入れテスト: app17 第3段階 Wave 1 — grade3-life.js（小3 衣食住・道具・建物・まち 25字）
 *
 * Red -> Green 検証用（親エージェント管理・サブエージェント改変禁止）
 */
const test = require('node:test');
const { verifyGradeBatch } = require('./fixtures/grade2-spec-helper.cjs');

const EXPECTED_CHARS = [
  '安', '院', '屋', '荷', '階', '館', '橋', '宮', '具', '庫',
  '港', '皿', '酒', '宿', '所', '柱', '帳', '庭', '笛', '豆',
  '箱', '板', '皮', '服', '福',
];

test('Scenario: grade3-life.js が小3の衣食住・道具・建物・まち25字をKanjiVG準拠・裏返りゼロ・fills必須・補足付きで収録する', () => {
  verifyGradeBatch({
    grade: 3,
    batchScriptRel: 'data/grade3-life.js',
    expectedChars: EXPECTED_CHARS,
    requiredFourStageChars: ['宿', '豆'],
    requiredNoteKeys: ['安', '屋', '荷', '具', '宿', '所', '豆', '皮', '服', '福'],
    requireFills: true,
  });
});
