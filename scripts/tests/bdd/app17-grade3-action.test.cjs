'use strict';

/**
 * BDD 受け入れテスト: app17 第3段階 Wave 2 — grade3-action.js（小3 手のわざ・動作・しごと 25字）
 *
 * Red -> Green 検証用（親エージェント管理・サブエージェント改変禁止）
 */
const test = require('node:test');
const { verifyGradeBatch } = require('./fixtures/grade2-spec-helper.cjs');

const EXPECTED_CHARS = [
  '開', '業', '決', '始', '事', '持', '取', '受', '拾', '終',
  '商', '勝', '整', '打', '対', '着', '注', '定', '投', '農',
  '反', '表', '品', '物', '油',
];

test('Scenario: grade3-action.js が小3の手のわざ・動作・しごと25字をKanjiVG準拠・裏返りゼロ・fills必須・補足付きで収録する', () => {
  verifyGradeBatch({
    grade: 3,
    batchScriptRel: 'data/grade3-action.js',
    expectedChars: EXPECTED_CHARS,
    requiredFourStageChars: ['受', '農'],
    requiredNoteKeys: ['開', '業', '事', '取', '受', '商', '整', '対', '農', '表'],
    requireFills: true,
  });
});
