'use strict';

/**
 * BDD 受け入れテスト: app17 第3段階 パイロット — grade3-nature.js（小3 自然・地形・水・気象・植物・鉱物 25字）
 *
 * Red -> Green 検証用（親エージェント管理・サブエージェント改変禁止）
 */
const test = require('node:test');
const { verifyGradeBatch } = require('./fixtures/grade2-spec-helper.cjs');

const EXPECTED_CHARS = [
  '暗', '温', '寒', '岸', '銀', '湖', '根', '州', '暑', '植',
  '深', '炭', '鉄', '島', '湯', '波', '畑', '坂', '氷', '羊',
  '洋', '葉', '陽', '緑', '流',
];

test('Scenario: grade3-nature.js が小3の自然・地形・水・気象・植物・鉱物25字をKanjiVG準拠・裏返りゼロ・fills必須・補足付きで収録する', () => {
  verifyGradeBatch({
    grade: 3,
    batchScriptRel: 'data/grade3-nature.js',
    expectedChars: EXPECTED_CHARS,
    requiredFourStageChars: ['寒', '島'],
    requiredNoteKeys: ['寒', '畑', '銀', '洋', '陽', '緑', '温', '炭'],
    requireFills: true,
  });
});
