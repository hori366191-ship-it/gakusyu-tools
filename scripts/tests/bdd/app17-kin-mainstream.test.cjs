'use strict';

/**
 * BDD 受け入れテスト: app17 小1「金」主流定説（案A）完全統一
 *
 * Red -> Green 検証用（親エージェント管理・サブエージェント改変禁止）
 * - 西周金文の主流定説「2つの金属塊（呂）＋青銅の斧（王）＋音符『今（口を伏せた鈴）』」で
 *   メイン解説・意味部分欄・音部分欄・?補足・v2パーツ・台帳・プロシージャル原形絵が完全一致すること
 * - 小2「今」（口を伏せた金属の鈴）と音部分説明が一切矛盾しないこと
 * - 下部が「土」と同形に変化した経緯および『説文解字』の「土の中の金属粒」別説が ? 補足に客観併記されていること
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '../../..');
const APP_DIR = path.join(ROOT, 'site', 'app17');
const PROC_DIR = path.join(APP_DIR, 'procedural');
const CHECK_SCRIPT = path.join(ROOT, 'scripts', 'app17', 'check-etymology-quality.cjs');
const AUDIT_SCRIPT = path.join(ROOT, 'scripts', 'app17', 'audit-origin-stage1.cjs');
const LEDGER_PATH = path.join(ROOT, 'scripts', 'app17', 'etymology-ledger.json');

function loadApp17InVm() {
  const indexHtml = fs.readFileSync(path.join(APP_DIR, 'index.html'), 'utf8');
  const scriptRegex = /<script\s+src="\.\/((?:data\/[^"]+|kanji-data|morph|v2\/[^"]+)\.js)"><\/script>/g;
  const matched = [];
  let m;
  while ((m = scriptRegex.exec(indexHtml)) !== null) {
    matched.push(m[1]);
  }
  const ctx = {
    window: {},
    console,
    Math,
    Number,
    String,
    Array,
    Object,
    JSON,
    Set,
    Map,
    RegExp,
    parseFloat,
    parseInt,
    isNaN,
    isFinite,
  };
  ctx.globalThis = ctx;
  ctx.self = ctx.window;
  vm.createContext(ctx);
  for (const rel of matched) {
    const code = fs.readFileSync(path.join(APP_DIR, rel), 'utf8');
    vm.runInContext(code, ctx, { filename: rel });
  }
  return ctx.window;
}

function loadProceduralRegistry() {
  const corePath = path.join(PROC_DIR, 'rig-core.js');
  const files = ['g1-nature.js', 'g1-living.js', 'g1-numbers.js', 'g1-life.js'];
  delete require.cache[require.resolve(corePath)];
  for (const f of files) {
    const p = path.join(PROC_DIR, f);
    if (fs.existsSync(p)) delete require.cache[require.resolve(p)];
  }
  const proc = require(corePath);
  for (const f of files) {
    const p = path.join(PROC_DIR, f);
    if (fs.existsSync(p)) require(p);
  }
  return proc;
}

function polyCentroid(pts) {
  let sx = 0;
  let sy = 0;
  for (const p of pts) {
    sx += p[0];
    sy += p[1];
  }
  return [sx / pts.length, sy / pts.length];
}

test('Scenario 1: 「金」のメイン解説・意味部分欄・音部分欄・?補足が主流定説（金属塊＋青銅の斧＋伏せた鈴の今）で矛盾なく統一されている', () => {
  const win = loadApp17InVm();
  const data = win.KANJI_ORIGIN_DATA;
  const kin = data.items.find((it) => it.char === '金');
  assert.ok(kin, '「金」のデータが存在すること');

  assert.equal(kin.category, '形声', '「金」の category が形声であること');
  assert.equal(kin.semanticPart, '呂・王', '「金」の semanticPart が「呂・王」であること');
  assert.equal(kin.phoneticPart, '今', '「金」の phoneticPart が「今」であること');

  // メイン解説が「金属の塊」と「斧」と音符「今」を語り、旧「土の中の光る金属の粒」ではないこと
  assert.ok(
    /金属の塊/.test(kin.memo) && /斧/.test(kin.memo) && kin.memo.includes('今'),
    `「金」の memo が金属の塊・斧・音符「今」を説明していること（実際: ${kin.memo}）`
  );
  assert.ok(
    !kin.memo.includes('土の中の'),
    `「金」の memo に旧説「土の中の...」が残っていないこと（実際: ${kin.memo}）`
  );

  // 意味部分（呂・王）の1行説明が単なる「土の山」ではなく、2つの金属塊と青銅の斧を説明していること
  const semDesc = data.componentOrigins['呂・王'];
  assert.ok(
    typeof semDesc === 'string' && semDesc.length >= 12,
    'componentOrigins["呂・王"] が登録されていること'
  );
  assert.ok(
    /金属の塊/.test(semDesc) && /斧/.test(semDesc),
    `componentOrigins["呂・王"] が金属の塊と斧を説明していること（実際: ${semDesc}）`
  );

  // 音部分（今）の1行説明が小2「今」と同じ「鈴」の主流説に統一され、「屋根」が残っていないこと
  const phoDesc = data.componentOrigins['今'];
  assert.ok(
    typeof phoDesc === 'string' && phoDesc.includes('鈴') && !phoDesc.includes('屋根'),
    `componentOrigins["今"] が「屋根」ではなく「鈴」で統一されていること（実際: ${phoDesc}）`
  );

  // 「金」の ? 補足ダイアログに主流定説・土形への変化・『説文解字』別説併記が揃い、「鋳型の屋根」が無いこと
  const kinNote = data.originNotes['金'];
  assert.ok(kinNote && Array.isArray(kinNote.sections) && kinNote.sections.length >= 2, 'originNotes["金"] が2セクション以上あること');
  const noteText = JSON.stringify(kinNote);
  assert.ok(/斧/.test(noteText) && (/青銅/.test(noteText) || /銅/.test(noteText)), '補足に青銅・斧の本来の成り立ちがあること');
  assert.ok(/土/.test(noteText) && (/説文/.test(noteText) || /別説|説明する説/.test(noteText)), '補足に「土」形への変化と伝統的別説の客観併記があること');
  assert.ok(!noteText.includes('鋳型の屋根'), '補足から「鋳型の屋根」のこじつけ記述が除去されていること');
});

test('Scenario 2: v2 部品定義・共通部首パーツ・主流学説台帳 JSON が案Aと同期し、品質ゲート1（小1・小2全240字）と幾何監査を完全通過する', () => {
  const win = loadApp17InVm();
  const engine = win.APP17V2Engine;
  const v2Kin = engine.getV2Entry('金');
  assert.ok(v2Kin, 'v2 に「金」エントリが存在すること');

  const glyphs = (v2Kin.components || []).map((c) => c.glyph);
  assert.ok(
    glyphs.includes('呂・王') && glyphs.includes('今'),
    `v2「金」の components に「呂・王」と「今」が含まれること（実際: ${JSON.stringify(glyphs)}）`
  );

  // v2 共通パーツの「今」から屋根表現が除去され、鈴として定義されていること
  const radIma = win.APP17_V2_RADICALS && win.APP17_V2_RADICALS['今'];
  assert.ok(typeof radIma === 'string' && radIma.length > 40, 'APP17_V2_RADICALS["今"] が存在すること');
  assert.ok(!radIma.includes('屋根'), 'APP17_V2_RADICALS["今"] に「屋根」コメントが残っていないこと');

  // v2「金」の illustrationParts から「土台」参照が外れ、斧パーツに置き換わっていること
  const partNames = (v2Kin.illustrationParts || []).map((p) => p.part);
  assert.ok(
    !partNames.includes('土台'),
    `v2「金」の illustrationParts に旧「土台」が残っていないこと（実際: ${JSON.stringify(partNames)}）`
  );

  // 主流学説台帳 JSON が更新されていること
  const ledger = JSON.parse(fs.readFileSync(LEDGER_PATH, 'utf8'));
  const map = ledger.chars || ledger;
  const kinLedgerText = typeof map['金'] === 'string' ? map['金'] : JSON.stringify(map['金'] || '');
  assert.ok(
    /斧/.test(kinLedgerText) && !kinLedgerText.includes('土（鋳型・土台）'),
    `etymology-ledger.json の「金」が主流定説（青銅の斧＋金属塊＋今）に更新されていること（実際: ${kinLedgerText}）`
  );

  // ゲート 1 自動品質チェッカー（小1・小2 全240字）がエラー 0 件
  delete require.cache[require.resolve(CHECK_SCRIPT)];
  const { checkEtymologyQuality } = require(CHECK_SCRIPT);
  const report = checkEtymologyQuality({ window: win, grades: [1, 2] });
  assert.equal(
    report.summary.totalIssues,
    0,
    `check-etymology-quality (小1・小2) が 0 件であること: ${JSON.stringify({
      banned: report.bannedMotifHits,
      radical: report.radicalUnificationIssues,
      consistency: report.consistencyIssues,
      jump: report.historyJumpIssues,
    })}`
  );

  // 幾何監査 audit-origin-stage1 で「金」が OK ランクを維持すること
  delete require.cache[require.resolve(AUDIT_SCRIPT)];
  const audit = require(AUDIT_SCRIPT);
  const app = audit.loadApp();
  const kinItem = app.items.find((it) => it.char === '金');
  const rec = audit.analyzeChar(app, kinItem);
  assert.equal(
    rec.rank,
    'OK',
    `audit-origin-stage1 の「金」が OK ランクであること（rank=${rec.rank}, reasons=${JSON.stringify(rec.reasons)}）`
  );
});

test('Scenario 3: プロシージャル造形 g1-life.js の「金」が「2つの金属塊＋伏せた鈴（今）＋青銅の斧（王）」に刷新され Stage 1 金文骨格に一致する', () => {
  const proc = loadProceduralRegistry();
  assert.ok(proc.hasChar('金'), 'プロシージャルレジストリに「金」が登録されていること');
  proc.validateChar('金');

  const entry = proc.getCharEntry ? proc.getCharEntry('金') : null;
  if (entry && entry.meta && entry.meta.officialMemo) {
    assert.ok(
      !entry.meta.officialMemo.includes('土の中の'),
      `g1-life.js「金」の meta.officialMemo に旧「土の中の...」が残っていないこと`
    );
  }

  const scene = proc.buildScene('金');
  const shapeIds = scene.shapes.map((s) => s.id);

  // 旧「土盛り＋鋳型屋根」シェイプ ID が残っておらず、金属塊・鈴・斧シェイプで構成されていること
  for (const legacyId of ['earth_base', 'earth_mound', 'earth_bar_mid', 'earth_pillar', 'cover_roof_l', 'cover_roof_r']) {
    assert.ok(
      !shapeIds.some((id) => id.includes(legacyId)),
      `旧シェイプ ID "${legacyId}" が除去されていること`
    );
  }
  assert.ok(
    shapeIds.some((id) => /nugget|ingot/.test(id)),
    `金属塊（nugget/ingot）のシェイプが存在すること（ids=${shapeIds.join(',')}）`
  );
  assert.ok(
    shapeIds.some((id) => /bell/.test(id)),
    `口を伏せた鈴（bell）のシェイプが存在すること（ids=${shapeIds.join(',')}）`
  );
  assert.ok(
    shapeIds.some((id) => /axe/.test(id)),
    `青銅の斧（axe）のシェイプが存在すること（ids=${shapeIds.join(',')}）`
  );

  // 空間配置チェック: 左に2塊、右上に鈴、右下に斧の本体の主シェイプ（inkRole === 'main' の polygon）があること
  const mainPolys = scene.shapes.filter((s) => s.kind === 'polygon' && s.inkRole === 'main');
  const leftMain = mainPolys.filter((s) => polyCentroid(s.points)[0] < 88);
  const rightTopMain = mainPolys.filter((s) => {
    const [cx, cy] = polyCentroid(s.points);
    return cx >= 95 && cy < 84;
  });
  const rightBotMain = mainPolys.filter((s) => {
    const [cx, cy] = polyCentroid(s.points);
    return cx >= 95 && cy >= 84;
  });
  assert.ok(leftMain.length >= 2, `左領域に2つ以上の金属塊 main ポリゴンがあること（現在 ${leftMain.length}）`);
  assert.ok(rightTopMain.length >= 1, `右上領域に鈴（今）の main ポリゴンがあること（現在 ${rightTopMain.length}）`);
  assert.ok(rightBotMain.length >= 2, `右下領域に青銅の斧（王）の main ポリゴンがあること（現在 ${rightBotMain.length}）`);

  // Stage 1 金文 [39.6, 24.4, 160.4, 175.6] への BBox フィット確認
  const ib = proc.geom.computeSceneInkBBox(scene);
  const icx = ib.x + ib.w / 2;
  const icy = ib.y + ib.h / 2;
  const centerDist = Math.hypot(icx - 100.0, icy - 100.0);
  assert.ok(centerDist <= 18, `中心位置が Stage 1 金文と一致していること (dist=${centerDist.toFixed(1)}px)`);
  assert.ok(Math.abs(ib.w - 120.8) <= 36, `幅が Stage 1 金文と整合していること (w=${ib.w.toFixed(1)})`);
  assert.ok(Math.abs(ib.h - 151.2) <= 36, `高さが Stage 1 金文と整合していること (h=${ib.h.toFixed(1)})`);
});
