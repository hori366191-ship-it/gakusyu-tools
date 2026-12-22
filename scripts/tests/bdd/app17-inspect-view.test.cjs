'use strict';

/**
 * BDD 受け入れテスト: app17 一覧検品ビュー (?inspect=...)
 *
 * Red -> Green 検証用（親エージェント管理・サブエージェント改変禁止）
 * - 通常表示（?inspect 未指定）の挙動には一切影響しないこと
 * - ?inspect=上,半 のような文字リスト指定、および ?inspect=g1 / ?inspect=g2 (&offset=&limit=) で
 *   各漢字の「原形(p=0)・中間段階・現代漢字(p=1)」の3つのミニSVGと由来メモを一覧タイル描画できること
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '../../..');
const APP_DIR = path.join(ROOT, 'site', 'app17');

test('Scenario: app17 が ?inspect クエリで複数漢字の3段階(原形・中間・漢字)一覧検品シートを描画できる', () => {
  const appJs = fs.readFileSync(path.join(APP_DIR, 'app.js'), 'utf8');
  const appCss = fs.readFileSync(path.join(APP_DIR, 'app.css'), 'utf8');

  // クエリパラメータ inspect の分岐と検品シート描画関数が存在すること
  assert.match(
    appJs,
    /params\.get\(\s*['"]inspect['"]\s*\)/,
    'app.js の初期クエリ処理で ?inspect パラメータを判定していること'
  );
  assert.match(
    appJs,
    /renderInspectSheet|buildInspect/,
    'app.js に一覧検品シート描画関数が実装されていること'
  );
  // offset / limit による分割撮影（g1 / g2 全数棚卸し用）にも対応していること
  assert.match(
    appJs,
    /params\.get\(\s*['"]offset['"]\s*\)/,
    'app.js の ?inspect モードが offset パラメータに対応していること'
  );
  assert.match(
    appJs,
    /params\.get\(\s*['"]limit['"]\s*\)/,
    'app.js の ?inspect モードが limit パラメータに対応していること'
  );

  // 検品シート用のグリッド・カード・枠線スタイルが定義されていること
  assert.match(
    appCss,
    /\.k17-inspect/,
    'app.css に検品ビュー用スタイル (.k17-inspect*) が定義されていること'
  );
});
