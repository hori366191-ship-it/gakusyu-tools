'use strict';

// app17（漢字の成り立ち）試作フェーズ（土台＋厳選5字）のBDD受け入れテスト
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..', '..', '..');
const APP_DIR = path.join(ROOT, 'site', 'app17');
const INDEX_HTML = path.join(APP_DIR, 'index.html');
const FAVICON_SVG = path.join(APP_DIR, 'favicon.svg');
const DATA_JS = path.join(APP_DIR, 'kanji-data.js');
const MORPH_JS = path.join(APP_DIR, 'morph.js');

const EXPECTED_CHARS = ['休', '山', '海', '晴', '馬'];

// 2つの点列間の平均ユークリッド距離を計算するヘルパー
function meanPointDistance(ptsA, ptsB) {
  assert.equal(ptsA.length, ptsB.length, '点列の要素数が一致していること');
  let sum = 0;
  for (let i = 0; i < ptsA.length; i++) {
    const dx = ptsA[i][0] - ptsB[i][0];
    const dy = ptsA[i][1] - ptsB[i][1];
    sum += Math.hypot(dx, dy);
  }
  return sum / ptsA.length;
}

test('Scenario: app17の土台ファイルとテーマ連携・非プレイヤー構成が存在する', () => {
  assert.ok(fs.existsSync(INDEX_HTML), 'site/app17/index.html が存在すること');
  assert.ok(fs.existsSync(FAVICON_SVG), 'site/app17/favicon.svg が存在すること');
  assert.ok(fs.existsSync(DATA_JS), 'site/app17/kanji-data.js が存在すること');
  assert.ok(fs.existsSync(MORPH_JS), 'site/app17/morph.js が存在すること');

  const html = fs.readFileSync(INDEX_HTML, 'utf8');
  // 共通テーマ3種（標準・ポップ・フォレスト）対応
  assert.match(html, /\.\.\/themes\/theme\.js/, 'theme.js を読み込んでいること');
  assert.match(html, /\.\.\/themes\/pop\.css/, 'pop.css を読み込んでいること');
  assert.match(html, /\.\.\/themes\/forest\.css/, 'forest.css を読み込んでいること');
  // 既存の共有動画プレイヤーを使っていないこと
  assert.doesNotMatch(html, /shared\/video-player/, '既存の video-player 基盤を使用しないこと');
});

test('Scenario: 最初の厳選5字が学年グループ・あいうえお順・3段階ストローク構造を満たす', () => {
  const data = require(DATA_JS);
  assert.ok(data && Array.isArray(data.items), 'KANJI_ORIGIN_DATA.items 配列が存在すること');
  assert.deepEqual(data.grades, [1, 2, 3, 4, 5, 6], '1年〜6年の全6学年枠が定義されていること');

  const chars = data.items.map((it) => it.char);
  for (const ch of EXPECTED_CHARS) {
    assert.ok(chars.includes(ch), `試作対象の漢字「${ch}」が含まれていること`);
  }

  // 学年ごとのあいうえお順（sortKana昇順）を確認
  for (const grade of [1, 2]) {
    const inGrade = data.items.filter((it) => it.grade === grade);
    assert.ok(inGrade.length >= 2, `${grade}年に複数の漢字が収録されていること`);
    for (let i = 1; i < inGrade.length; i++) {
      assert.ok(
        inGrade[i - 1].sortKana.localeCompare(inGrade[i].sortKana, 'ja') <= 0,
        `${grade}年の漢字があいうえお順に並んでいること: ${inGrade[i - 1].char}(${inGrade[i - 1].sortKana}) -> ${inGrade[i].char}(${inGrade[i].sortKana})`
      );
    }
  }

  // 各漢字の3段階（s0:原形イラスト, s1:古代文字, s2:現代漢字）ストローク検証
  for (const item of data.items) {
    assert.ok(['あ', 'か', 'さ', 'た', 'な', 'は', 'ま', 'や', 'ら', 'わ'].includes(item.gyo), `${item.char}: 有効な行見出し(gyo)を持つこと`);
    assert.ok(typeof item.memo === 'string' && item.memo.trim().length >= 8, `${item.char}: 1行由来メモ(memo)が存在すること`);
    assert.ok(['象形', '指事', '会意', '形声'].includes(item.category), `${item.char}: 有効な成り立ち区分(category)を持つこと`);
    assert.ok(Array.isArray(item.strokes) && item.strokes.length >= 1, `${item.char}: 主ストローク配列が1画以上存在すること`);
    if (EXPECTED_CHARS.includes(item.char)) {
      assert.ok(item.strokes.length >= 3, `${item.char}: 試作5字は3画以上の主ストロークを持つこと`);
    }

    let totalDiffS2S1 = 0;
    let totalDiffS1S0 = 0;

    for (const [idx, st] of item.strokes.entries()) {
      assert.ok(['main', 'semantic', 'phonetic'].includes(st.role), `${item.char} stroke[${idx}]: 有効な role を持つこと`);
      assert.ok(Array.isArray(st.s2) && st.s2.length >= 16, `${item.char} stroke[${idx}]: s2(現代漢字)が16点以上の座標列であること`);
      assert.equal(st.s1?.length, st.s2.length, `${item.char} stroke[${idx}]: s1(古代文字)の点数がs2と一致すること`);
      assert.equal(st.s0?.length, st.s2.length, `${item.char} stroke[${idx}]: s0(原形イラスト)の点数がs2と一致すること`);

      for (const stageName of ['s0', 's1', 's2']) {
        for (const pt of st[stageName]) {
          assert.equal(pt.length, 2, `${item.char} ${stageName}: 2次元座標 [x, y] であること`);
          assert.ok(Number.isFinite(pt[0]) && Number.isFinite(pt[1]), `${item.char} ${stageName}: NaN/Infinity を含まないこと`);
          assert.ok(pt[0] >= -15 && pt[0] <= 115 && pt[1] >= -15 && pt[1] <= 115, `${item.char} ${stageName}: 正規化座標範囲内であること`);
        }
      }

      totalDiffS2S1 += meanPointDistance(st.s2, st.s1);
      totalDiffS1S0 += meanPointDistance(st.s1, st.s0);
    }

    // クロスフェードや同一座標コピーではなく、実際に3段階それぞれ形状が変化していること
    assert.ok(totalDiffS2S1 / item.strokes.length > 1.0, `${item.char}: 現代漢字(s2)と古代文字(s1)で実際に形状モーフィングしていること`);
    assert.ok(totalDiffS1S0 / item.strokes.length > 1.0, `${item.char}: 古代文字(s1)と原形イラスト(s0)で実際に形状モーフィングしていること`);

    // 形声文字では意味部品(semantic)と音部品(phonetic)の両ロールが存在すること
    if (item.category === '形声') {
      const roles = new Set(item.strokes.map((s) => s.role));
      assert.ok(roles.has('semantic'), `形声文字「${item.char}」に意味部品(semantic)ストロークが存在すること`);
      assert.ok(roles.has('phonetic'), `形声文字「${item.char}」に音部品(phonetic)ストロークが存在すること`);
    }
  }
});

test('Scenario: 形声文字の意味部分・音部分の成り立ちが共通部品辞書に定義され他漢字と流用可能で色分け表示される', () => {
  const data = require(DATA_JS);
  const appJs = fs.readFileSync(path.join(APP_DIR, 'app.js'), 'utf8');

  assert.ok(
    data.componentOrigins && typeof data.componentOrigins === 'object' && !Array.isArray(data.componentOrigins),
    '共通の部品成り立ち辞書 KANJI_ORIGIN_DATA.componentOrigins が定義されていること'
  );

  // 試作の形声文字「海」「晴」の部品キー対応を確認
  const umi = data.items.find((it) => it.char === '海');
  const hare = data.items.find((it) => it.char === '晴');
  assert.equal(umi?.semanticPart, '氵', '「海」の semanticPart が「氵」であること');
  assert.equal(umi?.phoneticPart, '毎', '「海」の phoneticPart が「毎」であること');
  assert.equal(hare?.semanticPart, '日', '「晴」の semanticPart が「日」であること');
  assert.equal(hare?.phoneticPart, '青', '「晴」の phoneticPart が「青」であること');

  for (const item of data.items) {
    if (item.category === '形声') {
      assert.ok(
        typeof item.semanticPart === 'string' && item.semanticPart.trim().length >= 1,
        `形声文字「${item.char}」に semanticPart キーが指定されていること`
      );
      assert.ok(
        typeof item.phoneticPart === 'string' && item.phoneticPart.trim().length >= 1,
        `形声文字「${item.char}」に phoneticPart キーが指定されていること`
      );

      const semDesc = data.componentOrigins[item.semanticPart];
      const phoDesc = data.componentOrigins[item.phoneticPart];
      assert.ok(
        typeof semDesc === 'string' && semDesc.trim().length >= 8,
        `部品辞書 componentOrigins["${item.semanticPart}"] に8文字以上の成り立ち説明があり他漢字からも流用できること`
      );
      assert.ok(
        typeof phoDesc === 'string' && phoDesc.trim().length >= 8,
        `部品辞書 componentOrigins["${item.phoneticPart}"] に8文字以上の成り立ち説明があり他漢字からも流用できること`
      );

      // 各漢字アイテム側に個別重複フィールドを持たせず共通辞書を参照する設計であること
      assert.equal(item.semanticOrigin, undefined, `「${item.char}」に重複説明 semanticOrigin を持たず componentOrigins を参照すること`);
      assert.equal(item.phoneticOrigin, undefined, `「${item.char}」に重複説明 phoneticOrigin を持たず componentOrigins を参照すること`);
    } else {
      assert.equal(item.semanticPart, undefined, `非形声文字「${item.char}」は semanticPart を持たないこと`);
      assert.equal(item.phoneticPart, undefined, `非形声文字「${item.char}」は phoneticPart を持たないこと`);
    }
  }

  // UI描画ロジックが共通部品辞書を参照し、「意味部分」「音部分」の追加2行と色分け（is-semantic / is-phonetic）を描画していること
  assert.match(appJs, /componentOrigins/, 'app.js が共通部品辞書 componentOrigins を参照していること');
  assert.match(appJs, /意味部分/, 'app.js が「意味部分」の行を描画していること');
  assert.match(appJs, /音部分/, 'app.js が「音部分」の行を描画していること');
  assert.match(appJs, /is-semantic/, 'app.js が意味部分の色分けクラスを適用していること');
  assert.match(appJs, /is-phonetic/, 'app.js が音部分の色分けクラスを適用していること');
});

test('Scenario: 一見由来の分かりにくい部品・漢字に言語学的補足辞書とクエスチョンアイコン・重ね小ダイアログが備わる', () => {
  const data = require(DATA_JS);
  const html = fs.readFileSync(INDEX_HTML, 'utf8');
  const appJs = fs.readFileSync(path.join(APP_DIR, 'app.js'), 'utf8');

  assert.ok(
    data.originNotes && typeof data.originNotes === 'object' && !Array.isArray(data.originNotes),
    '言語学的補足の共通辞書 KANJI_ORIGIN_DATA.originNotes が定義されていること'
  );

  // 「毎」の補足（形の変化・当て字(仮借)説や習慣からの派生説など）が構造化されて定義されていること
  const maiNote = data.originNotes['毎'];
  assert.ok(maiNote && typeof maiNote === 'object', 'originNotes["毎"] が定義されていること');
  assert.ok(typeof maiNote.title === 'string' && maiNote.title.includes('毎'), 'originNotes["毎"].title に見出しがあること');
  assert.ok(Array.isArray(maiNote.sections) && maiNote.sections.length >= 2, 'originNotes["毎"].sections に複数段の詳しい解説があること');
  const maiFullText = maiNote.sections
    .map((s) => [s.heading || '', s.body || '', ...(Array.isArray(s.items) ? s.items : [])].join(' '))
    .join('\n');
  assert.match(maiFullText, /母/, '「毎」の補足に「母」との字形関係が含まれていること');
  assert.match(maiFullText, /仮借|当て字/, '「毎」の補足に音を借りた当て字（仮借）説が含まれていること');

  // 「青」の補足も共通辞書に定義され他漢字へ流用可能であること
  const aoNote = data.originNotes['青'];
  assert.ok(aoNote && typeof aoNote.title === 'string' && Array.isArray(aoNote.sections) && aoNote.sections.length >= 2, 'originNotes["青"] も構造化定義されていること');

  // 一目瞭然な部品（氵・日）には不要な補足を強制しないオプショナル設計であること
  assert.equal(data.originNotes['氵'], undefined, '一目瞭然な「氵」には不要な補足が付かないこと');
  assert.equal(data.originNotes['日'], undefined, '一目瞭然な「日」には不要な補足が付かないこと');

  // UI側にクエスチョンアイコンボタンと、親モーダルの上に重ねる小ダイアログが実装されていること
  assert.match(appJs, /originNotes/, 'app.js が originNotes を参照して補足アイコンを出し分けていること');
  assert.match(html, /noteDialog|noteModal|k17-note-modal|k17-submodal/, 'index.html に重ね表示用の補足小ダイアログ要素が存在すること');
});

test('Scenario: アニメーションステージそのもののクリック・タップでも再生と一時停止を切り替えられる', () => {
  const appJs = fs.readFileSync(path.join(APP_DIR, 'app.js'), 'utf8');
  const appCss = fs.readFileSync(path.join(APP_DIR, 'app.css'), 'utf8');

  // ステージ要素（.k17-stage または #morphSvg）への click リスナーで再生・一時停止をトグルしていること
  assert.match(
    appJs,
    /(stageEl|morphStage|morphSvg|svgEl)[\s\S]{0,200}addEventListener\(\s*['"]click['"]/,
    'アニメーションステージ要素に click イベントリスナーが登録されていること'
  );
  assert.match(
    appCss,
    /\.k17-stage\s*\{[^}]*cursor:\s*pointer/,
    '.k17-stage に cursor: pointer が設定されていること'
  );
});

test('Scenario: 補足小ダイアログ表示中は既存の再生・一時停止状態とは別処理で背後アニメーションが停止する', () => {
  const appJs = fs.readFileSync(path.join(APP_DIR, 'app.js'), 'utf8');

  // 既存の再生/一時停止トグルとは別の独立サスペンド制御（noteSuspended / isNoteModalOpen 等による RAF 停止・再開）が存在すること
  assert.match(
    appJs,
    /noteSuspended|suspendForNote|isNoteOpen|noteOpen/,
    '既存の再生・一時停止状態とは独立した補足ダイアログ用の背後アニメ停止状態・制御が存在すること'
  );
});

test('Scenario: 3段階モーフィングエンジンと往復タイムラインが滑らかに補間する', () => {
  const data = require(DATA_JS);
  const morph = require(MORPH_JS);

  assert.equal(typeof morph.interpolateStroke, 'function', 'interpolateStroke 関数が存在すること');
  assert.equal(typeof morph.pointsToSvgPath, 'function', 'pointsToSvgPath 関数が存在すること');
  assert.equal(typeof morph.timelineProgress, 'function', 'timelineProgress 関数が存在すること');

  const sampleStroke = data.items[0].strokes[0];

  // p=1.0 で現代漢字(s2)、p=0.5 で古代文字(s1)、p=0.0 で原形イラスト(s0)に一致すること
  const at1 = morph.interpolateStroke(sampleStroke, 1.0);
  const atHalf = morph.interpolateStroke(sampleStroke, 0.5);
  const at0 = morph.interpolateStroke(sampleStroke, 0.0);

  assert.ok(meanPointDistance(at1.points, sampleStroke.s2) < 1e-4, 'p=1.0 で s2(現代漢字)に一致すること');
  assert.ok(meanPointDistance(atHalf.points, sampleStroke.s1) < 1e-4, 'p=0.5 で s1(古代文字)に一致すること');
  assert.ok(meanPointDistance(at0.points, sampleStroke.s0) < 1e-4, 'p=0.0 で s0(原形イラスト)に一致すること');

  // 任意の進行度で有効なSVGパス文字列を生成すること
  for (const p of [0, 0.15, 0.25, 0.5, 0.75, 0.9, 1.0]) {
    const res = morph.interpolateStroke(sampleStroke, p);
    const d = morph.pointsToSvgPath(res.points);
    assert.ok(typeof d === 'string' && d.startsWith('M'), `p=${p} で有効なSVGパスが返ること`);
    assert.doesNotMatch(d, /NaN|undefined|Infinity/, `p=${p} のSVGパスに不正値が含まれないこと`);
  }

  // 往復タイムライン: 開始直後(t=0)は現代漢字(p=1.0)で始まり、途中で原形(p=0.0)まで戻り、再び現代漢字(p=1.0)へ往復すること
  const cycleMs = morph.CYCLE_MS || 6800;
  assert.equal(morph.timelineProgress(0), 1.0, '開始時点(0ms)は現代漢字(p=1.0)からスタートすること');

  let minP = 1.0;
  let maxAfterMid = 0.0;
  for (let t = 0; t <= cycleMs; t += 50) {
    const p = morph.timelineProgress(t);
    assert.ok(p >= 0 && p <= 1, `t=${t}ms の進行度 p が [0, 1] 範囲内であること`);
    if (p < minP) minP = p;
    if (t > cycleMs * 0.6 && p > maxAfterMid) maxAfterMid = p;
  }
  assert.ok(minP <= 0.001, '周期の折り返しで原形イラスト(p=0.0)に到達すること');
  assert.ok(maxAfterMid >= 0.999, '原形から再び現代漢字(p=1.0)へ戻ること');
});
