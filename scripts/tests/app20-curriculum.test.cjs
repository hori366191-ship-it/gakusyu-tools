'use strict';

// app20（3D 電気回路ラボ）Milestone 3 Tier 1.5 カリキュラム・シェーダー・UI 回帰テスト
// 納得ラボ全 8 章、実践ミッション全 12 問、進捗保存、シェーダー数値安全契約、DOM 契約をオフライン検証する

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const REPO_ROOT = path.resolve(__dirname, '..', '..');
const TEMPLATE_PATH = path.join(REPO_ROOT, 'site-src', 'app20', 'web', 'template.html');
const SHADERS_PATH = path.join(REPO_ROOT, 'site-src', 'app20', 'core', 'src', 'shaders.blood');

const templateHtml = fs.readFileSync(TEMPLATE_PATH, 'utf8');
const shadersSource = fs.readFileSync(SHADERS_PATH, 'utf8');

function loadScriptsFromTemplate(html) {
  const pureMatch = /<script\s+id="app20-pure-logic">([\s\S]*?)<\/script>/i.exec(html);
  const currMatch = /<script\s+id="app20-curriculum-logic">([\s\S]*?)<\/script>/i.exec(html);
  assert.ok(pureMatch, 'template.html に <script id="app20-pure-logic"> が存在すること');
  assert.ok(currMatch, 'template.html に <script id="app20-curriculum-logic"> が存在すること');

  const sandbox = { globalThis: null, window: null };
  sandbox.globalThis = sandbox;
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(pureMatch[1], sandbox, { filename: 'app20-pure-logic.js' });
  vm.runInContext(currMatch[1], sandbox, { filename: 'app20-curriculum-logic.js' });
  assert.ok(sandbox.__app20Pure, '__app20Pure が公開されていること');
  assert.ok(sandbox.__app20Curriculum, '__app20Curriculum が公開されていること');
  return { pure: sandbox.__app20Pure, curriculum: sandbox.__app20Curriculum };
}

const { pure, curriculum } = loadScriptsFromTemplate(templateHtml);

// テスト用の簡易回路コンテキストビルダー
function makeCtx({
  status = 0,
  eqResistanceOhm = 10.0,
  totalLoadW = 3.6,
  probeDv = 6.0,
  groundNode = 0,
  liftPercent = 0,
  eqColorOn = false,
  nodes = [],
  branches = [],
  topoBranches = [],
} = {}) {
  const nLen = Math.max(Array.isArray(nodes) ? nodes.length : 0, 8);
  const normNodes = [];
  for (let i = 0; i < nLen; i++) {
    const src = nodes[i] || {};
    normNodes.push({
      id: i,
      v: src.v !== undefined ? src.v : 0,
      eqGroup: src.eqGroup !== undefined ? src.eqGroup : 0,
      floating: !!src.floating,
    });
  }
  const bLen = Math.max(
    Array.isArray(branches) ? branches.length : 0,
    Array.isArray(topoBranches) ? topoBranches.length : 0,
    12
  );
  const normBranches = [];
  const normTopoBranches = [];
  for (let i = 0; i < bLen; i++) {
    const bs = branches[i] || {};
    normBranches.push({
      id: i,
      i: bs.i !== undefined ? bs.i : 0,
      v: bs.v !== undefined ? bs.v : 0,
      p: bs.p !== undefined ? bs.p : 0,
    });
    const ts = topoBranches[i] || {};
    normTopoBranches.push({
      id: i,
      nodeA: ts.nodeA !== undefined ? ts.nodeA : 0,
      nodeB: ts.nodeB !== undefined ? ts.nodeB : 1,
      kind: ts.kind !== undefined ? ts.kind : 2,
      valueA: ts.valueA !== undefined ? ts.valueA : 10,
      valueB: ts.valueB !== undefined ? ts.valueB : 0,
      closed: ts.closed !== undefined ? !!ts.closed : true,
      reversed: !!ts.reversed,
      editable: ts.editable !== undefined ? !!ts.editable : true,
      hasSwitch: !!ts.hasSwitch,
    });
  }
  return {
    liftPercent,
    eqColorOn,
    telemetry: {
      valid: true,
      status,
      nodeCount: normNodes.length,
      branchCount: normBranches.length,
      eqGroupCount: 2,
      totalSupplyW: totalLoadW,
      totalLoadW,
      eqResistanceOhm,
      probeDv,
      nodes: normNodes,
      branches: normBranches,
    },
    topology: {
      valid: true,
      presetId: 0,
      nodeCount: normNodes.length,
      branchCount: normTopoBranches.length,
      groundNode,
      probePos: 1,
      probeNeg: 0,
      nodes: normNodes.map((n) => ({ id: n.id, x: 0, z: 0 })),
      branches: normTopoBranches,
    },
  };
}

test('納得ラボ全 8 章のデータ整合性（プリセット範囲・ステップ数・文言）', () => {
  assert.equal(curriculum.GUIDED_CHAPTERS.length, 8, '納得ラボは全 8 章であること');
  const seenIds = new Set();
  for (let i = 0; i < curriculum.GUIDED_CHAPTERS.length; i++) {
    const ch = curriculum.GUIDED_CHAPTERS[i];
    assert.equal(ch.id, `ch${i + 1}`);
    assert.equal(seenIds.has(ch.id), false);
    seenIds.add(ch.id);
    assert.ok(Number.isInteger(ch.presetId) && ch.presetId >= 0 && ch.presetId <= 9, `${ch.id} presetId 範囲`);
    assert.ok(ch.title.trim().length > 0, `${ch.id} タイトル非空`);
    assert.ok(Array.isArray(ch.steps) && ch.steps.length >= 2 && ch.steps.length <= 3, `${ch.id} ステップ数 2〜3`);
    for (const st of ch.steps) {
      assert.ok(st.instruction.trim().length > 0, `${st.id} 操作指示非空`);
      assert.ok(st.memo.trim().length > 0, `${st.id} 本質メモ非空`);
      if (st.setup && st.setup.presetId !== undefined) {
        assert.ok(st.setup.presetId >= 0 && st.setup.presetId <= 9, `${st.id} setup.presetId 範囲`);
      }
    }
  }
});

test('納得ラボ全 8 章のステップ達成判定が未達成→達成へ正しく遷移する', () => {
  // Ch.1
  assert.equal(curriculum.evaluateGuidedStep('ch1', 0, makeCtx({ liftPercent: 0 })), false);
  assert.equal(curriculum.evaluateGuidedStep('ch1', 0, makeCtx({ liftPercent: 50 })), true);
  assert.equal(
    curriculum.evaluateGuidedStep('ch1', 1, makeCtx({ topoBranches: [{ kind: 4, valueA: 6.0 }] })),
    false
  );
  assert.equal(
    curriculum.evaluateGuidedStep('ch1', 1, makeCtx({ topoBranches: [{ kind: 4, valueA: 9.0 }] })),
    true
  );
  const ch1s3Init = [];
  ch1s3Init[2] = { kind: 2, valueA: 10.0 };
  const ch1s3Done = [];
  ch1s3Done[2] = { kind: 2, valueA: 20.0 };
  assert.equal(curriculum.evaluateGuidedStep('ch1', 2, makeCtx({ topoBranches: ch1s3Init })), false);
  assert.equal(curriculum.evaluateGuidedStep('ch1', 2, makeCtx({ topoBranches: ch1s3Done })), true);

  // Ch.2
  assert.equal(curriculum.evaluateGuidedStep('ch2', 0, makeCtx({ liftPercent: 20 })), false);
  assert.equal(curriculum.evaluateGuidedStep('ch2', 0, makeCtx({ liftPercent: 60 })), true);
  const ch2Init = [];
  ch2Init[2] = { kind: 2, valueA: 10 };
  ch2Init[3] = { kind: 2, valueA: 20 };
  const ch2Done = [];
  ch2Done[2] = { kind: 2, valueA: 25 };
  ch2Done[3] = { kind: 2, valueA: 20 };
  assert.equal(curriculum.evaluateGuidedStep('ch2', 1, makeCtx({ topoBranches: ch2Init })), false);
  assert.equal(curriculum.evaluateGuidedStep('ch2', 1, makeCtx({ topoBranches: ch2Done })), true);

  // Ch.3
  assert.equal(curriculum.evaluateGuidedStep('ch3', 0, makeCtx({ liftPercent: 10 })), false);
  assert.equal(curriculum.evaluateGuidedStep('ch3', 0, makeCtx({ liftPercent: 75 })), true);
  const ch3Init = [];
  ch3Init[8] = { kind: 1, closed: false };
  const ch3Done = [];
  ch3Done[8] = { kind: 1, closed: true };
  assert.equal(curriculum.evaluateGuidedStep('ch3', 1, makeCtx({ topoBranches: ch3Init })), false);
  assert.equal(curriculum.evaluateGuidedStep('ch3', 1, makeCtx({ topoBranches: ch3Done })), true);

  // Ch.4
  const ch4Init = [];
  ch4Init[5] = { kind: 1, closed: false };
  ch4Init[8] = { kind: 1, closed: false };
  const ch4S1 = [];
  ch4S1[5] = { kind: 1, closed: true };
  ch4S1[8] = { kind: 1, closed: false };
  const ch4S2 = [];
  ch4S2[5] = { kind: 1, closed: true };
  ch4S2[8] = { kind: 1, closed: true };
  assert.equal(curriculum.evaluateGuidedStep('ch4', 0, makeCtx({ topoBranches: ch4Init, eqResistanceOhm: 10.0 })), false);
  assert.equal(curriculum.evaluateGuidedStep('ch4', 0, makeCtx({ topoBranches: ch4S1, eqResistanceOhm: 6.67 })), true);
  assert.equal(curriculum.evaluateGuidedStep('ch4', 1, makeCtx({ topoBranches: ch4S1, eqResistanceOhm: 6.67 })), false);
  assert.equal(curriculum.evaluateGuidedStep('ch4', 1, makeCtx({ topoBranches: ch4S2, eqResistanceOhm: 5.45 })), true);

  // Ch.5
  const ch5Ser = [];
  ch5Ser[4] = { kind: 1, closed: true };
  ch5Ser[5] = { kind: 1, closed: false };
  ch5Ser[6] = { kind: 1, closed: false };
  const ch5Par = [];
  ch5Par[4] = { kind: 1, closed: false };
  ch5Par[5] = { kind: 1, closed: true };
  ch5Par[6] = { kind: 1, closed: true };
  assert.equal(curriculum.evaluateGuidedStep('ch5', 0, makeCtx({ topoBranches: ch5Ser, totalLoadW: 1.8 })), false);
  assert.equal(curriculum.evaluateGuidedStep('ch5', 0, makeCtx({ topoBranches: ch5Par, totalLoadW: 7.2 })), true);
  assert.equal(curriculum.evaluateGuidedStep('ch5', 1, makeCtx({ topoBranches: ch5Par, totalLoadW: 7.2 })), false);
  assert.equal(curriculum.evaluateGuidedStep('ch5', 1, makeCtx({ topoBranches: ch5Ser, totalLoadW: 1.8 })), true);

  // Ch.6
  assert.equal(curriculum.evaluateGuidedStep('ch6', 0, makeCtx({ eqColorOn: false })), false);
  assert.equal(curriculum.evaluateGuidedStep('ch6', 0, makeCtx({ eqColorOn: true })), true);
  assert.equal(curriculum.evaluateGuidedStep('ch6', 1, makeCtx({ groundNode: 0 })), false);
  assert.equal(curriculum.evaluateGuidedStep('ch6', 1, makeCtx({ groundNode: 2 })), true);

  // Ch.7
  const ch7Closed = [];
  ch7Closed[6] = { kind: 1, closed: true };
  const ch7Open = [];
  ch7Open[6] = { kind: 1, closed: false };
  const ch7Unbal = [];
  ch7Unbal[7] = { i: 0.088 };
  const ch7Bal = [];
  ch7Bal[7] = { i: 0.0 };
  assert.equal(curriculum.evaluateGuidedStep('ch7', 0, makeCtx({ topoBranches: ch7Closed, branches: ch7Unbal })), false);
  assert.equal(curriculum.evaluateGuidedStep('ch7', 0, makeCtx({ topoBranches: ch7Closed, branches: ch7Bal })), true);
  assert.equal(curriculum.evaluateGuidedStep('ch7', 1, makeCtx({ topoBranches: ch7Closed, branches: ch7Bal })), false);
  assert.equal(curriculum.evaluateGuidedStep('ch7', 1, makeCtx({ topoBranches: ch7Open, branches: ch7Bal })), true);

  // Ch.8
  const ch8s1Init = [];
  ch8s1Init[2] = { kind: 2, valueA: 10 };
  const ch8s1Done = [];
  ch8s1Done[2] = { kind: 2, valueA: 4 };
  assert.equal(curriculum.evaluateGuidedStep('ch8', 0, makeCtx({ topoBranches: ch8s1Init, probeDv: 5.0 })), false);
  assert.equal(curriculum.evaluateGuidedStep('ch8', 0, makeCtx({ topoBranches: ch8s1Done, probeDv: 4.0 })), true);

  const ch8s2InitTopo = [];
  ch8s2InitTopo[4] = { kind: 4, valueA: 3.0 };
  const ch8s2InitBr = [];
  ch8s2InitBr[4] = { i: 0.06 };
  const ch8s2DoneTopo = [];
  ch8s2DoneTopo[4] = { kind: 4, valueA: 5.0 };
  const ch8s2DoneBr = [];
  ch8s2DoneBr[4] = { i: -0.05 };
  assert.equal(curriculum.evaluateGuidedStep('ch8', 1, makeCtx({ topoBranches: ch8s2InitTopo, branches: ch8s2InitBr })), false);
  assert.equal(curriculum.evaluateGuidedStep('ch8', 1, makeCtx({ topoBranches: ch8s2DoneTopo, branches: ch8s2DoneBr })), true);

  const ch8s3Init = [];
  ch8s3Init[6] = { kind: 2, closed: true };
  const ch8s3Done = [];
  ch8s3Done[6] = { kind: 2, closed: false };
  assert.equal(curriculum.evaluateGuidedStep('ch8', 2, makeCtx({ topoBranches: ch8s3Init, eqResistanceOhm: 10.0 })), false);
  assert.equal(curriculum.evaluateGuidedStep('ch8', 2, makeCtx({ topoBranches: ch8s3Done, eqResistanceOhm: 10.0 })), true);
});

test('実践ミッション全 12 問（M1〜M6, H1〜H6）のデータ整合・初期未達成・正答 PASS / 誤答 FAIL', () => {
  assert.equal(curriculum.MISSIONS.length, 12, 'ミッションはちょうど 12 問であること');
  const expectedIds = ['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6'];
  assert.deepEqual(Array.from(curriculum.MISSIONS, (m) => m.id), expectedIds);

  for (const m of curriculum.MISSIONS) {
    assert.ok(m.presetId >= 0 && m.presetId <= 9, `${m.id} presetId 範囲`);
    assert.ok(m.instruction.trim().length > 0, `${m.id} 課題文非空`);
    assert.ok(m.memo.trim().length > 0, `${m.id} 解説非空`);
    assert.ok(m.setup && m.setup.presetId === m.presetId, `${m.id} setup.presetId 一致`);
  }

  // M1: 初期 0.30A -> FAIL / 0.60A -> PASS / 0.65A -> FAIL
  assert.equal(curriculum.evaluateMission('M1', makeCtx({ branches: { 3: { i: 0.30 } } })).passed, false);
  assert.equal(curriculum.evaluateMission('M1', makeCtx({ branches: { 3: { i: 0.60 } } })).passed, true);
  assert.equal(curriculum.evaluateMission('M1', makeCtx({ branches: { 3: { i: 0.65 } } })).passed, false);

  // M2: 初期 N3=4.0V -> FAIL / N3=2.0V -> PASS / 境界外 2.1V -> FAIL
  const m2Topo = [];
  m2Topo[1] = { kind: 1, closed: true };
  assert.equal(curriculum.evaluateMission('M2', makeCtx({ topoBranches: m2Topo, nodes: { 3: { v: 4.0 } } })).passed, false);
  assert.equal(curriculum.evaluateMission('M2', makeCtx({ topoBranches: m2Topo, nodes: { 3: { v: 2.0 } } })).passed, true);
  assert.equal(curriculum.evaluateMission('M2', makeCtx({ topoBranches: m2Topo, nodes: { 3: { v: 2.1 } } })).passed, false);

  // M3: 並列 2 枝で R_eq=4.0Ω（初期 6.67Ω -> FAIL / 4.0Ω 2枝 -> PASS / 3枝で 4.0Ω -> FAIL）
  const m3TwoTopo = [];
  m3TwoTopo[2] = { kind: 1, closed: true };
  m3TwoTopo[3] = { kind: 2, closed: true };
  m3TwoTopo[5] = { kind: 1, closed: true };
  m3TwoTopo[6] = { kind: 2, closed: true };
  m3TwoTopo[8] = { kind: 1, closed: false };
  m3TwoTopo[9] = { kind: 2, closed: true };
  const m3TwoBr = [];
  m3TwoBr[3] = { i: 0.5 };
  m3TwoBr[6] = { i: 1.0 };
  m3TwoBr[9] = { i: 0.0 };
  assert.equal(curriculum.evaluateMission('M3', makeCtx({ topoBranches: m3TwoTopo, branches: m3TwoBr, eqResistanceOhm: 6.67 })).passed, false);
  assert.equal(curriculum.evaluateMission('M3', makeCtx({ topoBranches: m3TwoTopo, branches: m3TwoBr, eqResistanceOhm: 4.0 })).passed, true);
  const m3ThreeTopo = m3TwoTopo.slice();
  m3ThreeTopo[8] = { kind: 1, closed: true };
  const m3ThreeBr = m3TwoBr.slice();
  m3ThreeBr[9] = { i: 0.5 };
  assert.equal(curriculum.evaluateMission('M3', makeCtx({ topoBranches: m3ThreeTopo, branches: m3ThreeBr, eqResistanceOhm: 4.0 })).passed, false);

  // M4: 豆電球 2 灯最大点灯（初期直列 0.90W -> FAIL / 並列 3.60W -> PASS / 短絡 -> FAIL）
  const m4SerTopo = [];
  m4SerTopo[2] = { kind: 3, closed: true };
  m4SerTopo[3] = { kind: 3, closed: true };
  m4SerTopo[4] = { kind: 1, closed: true };
  const m4SerBr = [];
  m4SerBr[2] = { p: 0.9 };
  m4SerBr[3] = { p: 0.9 };
  assert.equal(curriculum.evaluateMission('M4', makeCtx({ topoBranches: m4SerTopo, branches: m4SerBr })).passed, false);
  const m4ParTopo = m4SerTopo.slice();
  m4ParTopo[4] = { kind: 1, closed: false };
  const m4ParBr = [];
  m4ParBr[2] = { p: 3.6 };
  m4ParBr[3] = { p: 3.6 };
  assert.equal(curriculum.evaluateMission('M4', makeCtx({ topoBranches: m4ParTopo, branches: m4ParBr })).passed, true);
  assert.equal(curriculum.evaluateMission('M4', makeCtx({ status: 1, topoBranches: m4ParTopo, branches: m4ParBr })).passed, false);

  // M5: B4 電流 0.20A（初期 0.15A -> FAIL / 0.20A -> PASS / 0.25A -> FAIL）
  assert.equal(curriculum.evaluateMission('M5', makeCtx({ branches: { 4: { i: 0.15 } } })).passed, false);
  assert.equal(curriculum.evaluateMission('M5', makeCtx({ branches: { 4: { i: 0.20 } } })).passed, true);
  assert.equal(curriculum.evaluateMission('M5', makeCtx({ branches: { 4: { i: 0.25 } } })).passed, false);

  // M6: プローブ落差 4.0V（初期 2.0V -> FAIL / 4.0V or -4.0V -> PASS / 3.8V -> FAIL）
  assert.equal(curriculum.evaluateMission('M6', makeCtx({ probeDv: 2.0 })).passed, false);
  assert.equal(curriculum.evaluateMission('M6', makeCtx({ probeDv: 4.0 })).passed, true);
  assert.equal(curriculum.evaluateMission('M6', makeCtx({ probeDv: -4.0 })).passed, true);
  assert.equal(curriculum.evaluateMission('M6', makeCtx({ probeDv: 3.8 })).passed, false);

  // H1: 等電位 2 色・3 並列
  assert.equal(curriculum.evaluateMission('H1', makeCtx(), {}).passed, false);
  assert.equal(curriculum.evaluateMission('H1', makeCtx(), { groupCount: 3, parallelCount: 3 }).passed, false);
  assert.equal(curriculum.evaluateMission('H1', makeCtx(), { groupCount: 2, parallelCount: 3 }).passed, true);

  // H2: ホイートストン平衡（初期 0.088A -> FAIL / 0.00A 閉 -> PASS / スイッチ開 -> FAIL）
  const h2Topo = [];
  for (const bid of [2, 3, 4, 5]) h2Topo[bid] = { kind: 2, valueA: 10, closed: true };
  h2Topo[6] = { kind: 1, closed: true };
  assert.equal(curriculum.evaluateMission('H2', makeCtx({ topoBranches: h2Topo, branches: { 7: { i: 0.088 } } })).passed, false);
  assert.equal(curriculum.evaluateMission('H2', makeCtx({ topoBranches: h2Topo, branches: { 7: { i: 0.0 } } })).passed, true);
  const h2Open = h2Topo.slice();
  h2Open[6] = { kind: 1, closed: false };
  assert.equal(curriculum.evaluateMission('H2', makeCtx({ topoBranches: h2Open, branches: { 7: { i: 0.0 } } })).passed, false);

  // H3: 未知電位 Vx 推理（未入力 -> FAIL / 3.0V -> PASS / 2.5V -> FAIL）
  const h3Ctx = makeCtx({ nodes: { 3: { v: 3.0 } } });
  assert.equal(curriculum.evaluateMission('H3', h3Ctx, {}).passed, false);
  assert.equal(curriculum.evaluateMission('H3', h3Ctx, { vx: 3.0 }).passed, true);
  assert.equal(curriculum.evaluateMission('H3', h3Ctx, { vx: 2.5 }).passed, false);

  // H4: 電池の内部抵抗（E=6V, r=2Ω）
  const h4Topo = [];
  h4Topo[0] = { kind: 4, valueA: 6.0, valueB: 2.0, closed: true };
  const h4Ctx = makeCtx({ topoBranches: h4Topo });
  assert.equal(curriculum.evaluateMission('H4', h4Ctx, {}).passed, false);
  assert.equal(curriculum.evaluateMission('H4', h4Ctx, { emf: 6.0, rInt: 1.0 }).passed, false);
  assert.equal(curriculum.evaluateMission('H4', h4Ctx, { emf: 6.0, rInt: 2.0 }).passed, true);

  // H5: 多電源ゼロ電流（初期 0.06A -> FAIL / 0.00A -> PASS / B4 開放 -> FAIL）
  const h5Topo = [];
  h5Topo[3] = { kind: 2, valueA: 10, closed: true };
  h5Topo[4] = { kind: 4, valueA: 4.0, closed: true };
  assert.equal(curriculum.evaluateMission('H5', makeCtx({ topoBranches: h5Topo, branches: { 4: { i: 0.06 } } })).passed, false);
  assert.equal(curriculum.evaluateMission('H5', makeCtx({ topoBranches: h5Topo, branches: { 4: { i: 0.002 } } })).passed, true);
  const h5Open = h5Topo.slice();
  h5Open[4] = { kind: 4, valueA: 4.0, closed: false };
  assert.equal(curriculum.evaluateMission('H5', makeCtx({ topoBranches: h5Open, branches: { 4: { i: 0.0 } } })).passed, false);

  // H6: 対称回路の無電流枝 B6・R_eq=10Ω
  assert.equal(curriculum.evaluateMission('H6', makeCtx(), {}).passed, false);
  assert.equal(curriculum.evaluateMission('H6', makeCtx(), { zeroBranchId: 2, reqOhm: 10 }).passed, false);
  assert.equal(curriculum.evaluateMission('H6', makeCtx(), { zeroBranchId: 6, reqOhm: 20 }).passed, false);
  assert.equal(curriculum.evaluateMission('H6', makeCtx(), { zeroBranchId: 6, reqOhm: 10 }).passed, true);
});

test('進捗保存（gakusyu-app20-progress-v1）の保存・復元・破損 JSON フォールバック・?shared=1 抑止', () => {
  assert.equal(curriculum.PROGRESS_STORAGE_KEY, 'gakusyu-app20-progress-v1');

  const store = new Map();
  let getCalls = 0;
  let setCalls = 0;
  const mockStorage = {
    getItem(k) {
      getCalls++;
      return store.has(k) ? store.get(k) : null;
    },
    setItem(k, v) {
      setCalls++;
      store.set(k, String(v));
    },
  };

  // 保存と復元（重複除去・不正 ID フィルタ）
  const saved = curriculum.saveProgress(
    mockStorage,
    { completedChapters: ['ch1', 'ch1', 'bad', 'ch8'], clearedMissions: ['M1', 'H6', 'M1', 'X9'] },
    { storageEnabled: true }
  );
  assert.equal(saved, true);
  assert.equal(setCalls, 1);

  const toPlain = (v) => JSON.parse(JSON.stringify(v));
  const loaded = curriculum.loadProgress(mockStorage, { storageEnabled: true });
  assert.deepEqual(toPlain(loaded), { v: 1, completedChapters: ['ch1', 'ch8'], clearedMissions: ['M1', 'H6'] });

  // 破損 JSON からの安全フォールバック
  store.set(curriculum.PROGRESS_STORAGE_KEY, '{broken json');
  assert.deepEqual(
    toPlain(curriculum.loadProgress(mockStorage, { storageEnabled: true })),
    { v: 1, completedChapters: [], clearedMissions: [] }
  );

  // ?shared=1（storageEnabled: false）時は storage に一切アクセスしない
  const prevGet = getCalls;
  const prevSet = setCalls;
  assert.deepEqual(
    toPlain(curriculum.loadProgress(mockStorage, { storageEnabled: false })),
    { v: 1, completedChapters: [], clearedMissions: [] }
  );
  assert.equal(
    curriculum.saveProgress(mockStorage, { completedChapters: ['ch2'], clearedMissions: ['M2'] }, { storageEnabled: false }),
    false
  );
  assert.equal(getCalls, prevGet, '?shared=1 では getItem を呼ばないこと');
  assert.equal(setCalls, prevSet, '?shared=1 では setItem を呼ばないこと');
});

test('computeBranchDisplayPower が電池 KIND_VSOURCE の供給電力 |V * I| を返す', () => {
  const vsrc = { kind: pure.KIND_VSOURCE };
  const pVsrc = pure.computeBranchDisplayPower(vsrc, { i: -0.6, v: 6.0, p: 0.0 });
  assert.ok(Math.abs(pVsrc - 3.6) < 1e-6, '理想電池でも 0.00W ではなく 3.60W を返すこと');

  const res = { kind: pure.KIND_RESISTOR };
  const pRes = pure.computeBranchDisplayPower(res, { i: 0.6, v: 6.0, p: 3.6 });
  assert.ok(Math.abs(pRes - 3.6) < 1e-6, '抵抗は消費電力 p をそのまま返すこと');
});

test('shaders.blood の静的数値安全契約（負数・未保護 pow 不在、floatBitsToUint ガード存在）', () => {
  // 全 pow( 呼び出しの第 1 引数を括弧バランスで抽出し、max(0.0, / clamp( / abs( 保護を確認する
  const powCalls = [];
  const re = /\bpow\s*\(/g;
  let m;
  while ((m = re.exec(shadersSource)) !== null) {
    let idx = m.index + m[0].length;
    let depth = 1;
    let arg0End = -1;
    while (idx < shadersSource.length && depth > 0) {
      const ch = shadersSource[idx];
      if (ch === '(') depth++;
      else if (ch === ')') depth--;
      else if (ch === ',' && depth === 1 && arg0End < 0) {
        arg0End = idx;
      }
      idx++;
    }
    assert.ok(arg0End > 0, `pow( の第 1 引数が正しくパースできること (pos=${m.index})`);
    const arg0 = shadersSource.slice(m.index + m[0].length, arg0End).trim();
    powCalls.push(arg0);
    assert.equal(arg0.startsWith('-'), false, `pow に負数リテラルが渡されていないこと: ${arg0}`);
    assert.match(
      arg0,
      /^(?:max\s*\(\s*0\.0\s*,|clamp\s*\(|abs\s*\()/,
      `pow の第 1 引数が非負ガードされていること: ${arg0}`
    );
  }
  assert.ok(powCalls.length >= 8, `shaders.blood 内の pow 呼び出しを検証済み (${powCalls.length} 件)`);

  // HDR / ポストプロセス各シェーダーに floatBitsToUint NaN/Inf ガードが存在すること
  const guardCount = (shadersSource.match(/floatBitsToUint/g) || []).length;
  assert.ok(guardCount >= 5, `FS_PBR/FS_OVERLAY/FS_BLOOM_*/FS_COMPOSITE に floatBitsToUint ガードがあること (実測: ${guardCount})`);
});

test('template.html の </script 不在・全 script 構文・納得ラボ/ミッション DOM・初回ドロワー閉じ既定', () => {
  const scriptRegex = /<script\b[^>]*>([\s\S]*?)<\/script>/gi;
  let match;
  let count = 0;
  while ((match = scriptRegex.exec(templateHtml)) !== null) {
    count++;
    const body = match[1];
    assert.equal(body.toLowerCase().includes('</script'), false, `script #${count} に </script 誤混入なし`);
    assert.doesNotThrow(() => new vm.Script(body, { filename: `m3-script-${count}.js` }), `script #${count} 構文妥当`);
  }
  assert.ok(count >= 4, '共通ホスト・純粋ロジック・カリキュラムロジック・ランタイムの 4 script ブロック存在');

  // DOM 契約
  for (const id of [
    'mode-guided-panel',
    'guided-chapter-list',
    'btn-guided-collapse',
    'btn-guided-next',
    'mode-mission-panel',
    'mission-slot-list',
    'btn-mission-collapse',
    'mission-clear-badge',
    'inspector-drawer',
  ]) {
    assert.ok(templateHtml.includes(`id="${id}"`), `必須 DOM ID #${id} が存在すること`);
  }

  // 初回起動時は Desktop / Mobile ともに右側引き出しパネルが閉じていること
  assert.match(templateHtml, /<aside\s+id="inspector-drawer"\s+class="inspector-drawer closed"/);
  assert.match(templateHtml, /setDrawerOpen\(false\);/);
  assert.equal(
    templateHtml.includes('setDrawerOpen(!isMobile && window.innerWidth >= 960)'),
    false,
    'Desktop 自動オープンが残っていないこと'
  );

  // チャイム音再生と伏せ表示解除の存在確認
  assert.equal(curriculum.SFX_MISSION_CLEAR, 7);
  assert.ok(templateHtml.includes('audio.playSfx(curriculum.SFX_MISSION_CLEAR'));
  assert.ok(templateHtml.includes('clearActiveMask()'));
});

test('Phase 11: UI 高さ固定 3 層構造・新規必須 DOM ID・ガイド宣言＆ネタバレ防止契約', () => {
  // UI 高さ固定・3 層構造 CSS（納得ラボ全 18 ステップクリア時もスクロールバー不要な寸法）
  assert.match(templateHtml, /#mode-guided-panel\s+\.stage-card\s*\{\s*height:\s*268px;/);
  assert.match(templateHtml, /@media\s*\(max-width:\s*720px\)[\s\S]*?#mode-guided-panel\s+\.stage-card\s*\{\s*height:\s*248px;/);
  assert.match(templateHtml, /#mode-mission-panel\s+\.stage-card\s*\{\s*height:\s*256px;/);
  assert.match(templateHtml, /\.stage-scroll-body\s*\{[\s\S]*?overflow-y:\s*auto;/);
  assert.match(templateHtml, /\.stage-actions\s*\{[\s\S]*?flex-wrap:\s*nowrap;/);

  // 新規 DOM ID 存在確認
  for (const id of [
    'canvas-labels-layer',
    'btn-labels',
    'guided-scroll-body',
    'mission-scroll-body',
    'circuit-diag-bar',
    'btn-diag-fix',
    'quick-pop',
  ]) {
    assert.ok(templateHtml.includes(`id="${id}"`), `Phase 11 DOM ID #${id} が存在すること`);
  }

  // 全 18 ステップの guide 宣言検証（ネタバレ防止含む）
  const expectedNoneSteps = new Set(['ch1-s1', 'ch3-s1', 'ch6-s1']);
  let totalSteps = 0;
  for (const ch of curriculum.GUIDED_CHAPTERS) {
    for (const st of ch.steps) {
      totalSteps++;
      assert.ok(st.guide && typeof st.guide.mode === 'string', `${st.id} に guide が定義されていること`);
      const masks = curriculum.computeGuideMasks(st.guide);
      if (expectedNoneSteps.has(st.id)) {
        assert.equal(masks.modeCode, 0, `${st.id} は guide=none であること`);
      } else {
        assert.ok(masks.modeCode === 1 || masks.modeCode === 2, `${st.id} は有効ガイドモードであること`);
        assert.ok((masks.branchMask | masks.nodeMask) !== 0, `${st.id} は対象マスクが非ゼロであること`);
      }
    }
  }
  assert.equal(totalSteps, 18, '納得ラボは全 18 ステップであること');

  // 全 12 ミッションの guide 宣言検証（M6/H1/H6=none, H3=nodes:[3] inspect）
  const expectedNoneMissions = new Set(['M6', 'H1', 'H6']);
  for (const m of curriculum.MISSIONS) {
    assert.ok(m.guide && typeof m.guide.mode === 'string', `${m.id} に guide が定義されていること`);
    const masks = curriculum.computeGuideMasks(m.guide);
    if (expectedNoneMissions.has(m.id)) {
      assert.equal(masks.modeCode, 0, `${m.id} はネタバレ防止のため guide=none であること`);
    } else if (m.id === 'H3') {
      assert.equal(masks.modeCode, 2, 'H3 は inspect モードであること');
      assert.equal(masks.nodeMask, 1 << 3, 'H3 は nodes:[3] のみ指定されていること');
      assert.equal(masks.branchMask, 0, 'H3 はブランチ指定なしであること');
    } else {
      assert.equal(masks.modeCode, 1, `${m.id} は operate モードであること`);
      assert.ok((masks.branchMask | masks.nodeMask) !== 0, `${m.id} は対象マスクが非ゼロであること`);
    }
  }
});

test('Phase 11: 3D 数値ラベル・ノギス横 ΔV 数式・エラー＆電流ゼロ診断ロジック', () => {
  // 数値ラベルと伏せマスク
  const telOk = {
    valid: true,
    status: 0,
    nodes: [{ id: 0, v: 0 }, { id: 1, v: 6.0 }],
    branches: [{ id: 0, i: -0.6 }, { id: 1, i: 0.6 }, { id: 2, i: 0.6 }, { id: 3, i: 0.6 }],
  };
  const topoOk = {
    valid: true,
    presetId: 0,
    groundNode: 0,
    probePos: 1,
    probeNeg: 0,
    branches: [
      { id: 0, kind: pure.KIND_VSOURCE, valueA: 6.0, valueB: 0, closed: true, editable: true, hasSwitch: false },
      { id: 1, kind: pure.KIND_WIRE, valueA: 0, valueB: 0, closed: true, editable: true, hasSwitch: true },
      { id: 2, kind: pure.KIND_RESISTOR, valueA: 10.0, valueB: 0, closed: true, editable: true, hasSwitch: false },
      { id: 3, kind: pure.KIND_AMMETER, valueA: 0, valueB: 0, closed: true, editable: false, hasSwitch: false },
    ],
  };

  assert.equal(pure.formatBranchLabel(topoOk.branches[0], telOk.branches[0], telOk, topoOk, {}).text, '6.0V');
  assert.equal(pure.formatBranchLabel(topoOk.branches[0], telOk.branches[0], telOk, topoOk, { hideSourceBranch: 0 }).text, '?V');
  assert.equal(pure.formatBranchLabel(topoOk.branches[2], telOk.branches[2], telOk, topoOk, {}).text, '10Ω');
  assert.equal(pure.formatBranchLabel(topoOk.branches[3], telOk.branches[3], telOk, topoOk, {}).text, '0.60A');
  assert.equal(pure.formatCaliperFormula(telOk, topoOk, {}), 'ΔV = 6.0V − 0.0V = 6.00V');
  assert.equal(pure.formatCaliperFormula(telOk, topoOk, { hidePotentials: true }), 'ΔV = ?V − 0.0V = ?V');

  // 短絡診断（スイッチ短絡 -> 開く / 導線化短絡 -> 10Ωに戻す / 多電源ループ -> リセット）
  const diagSwShort = pure.diagnoseCircuitIssue(
    Object.assign({}, telOk, { status: 1, errorKind: 2, errorPrimaryBranch: 0, errorSecondaryBranch: 1, errorBranchMask: 3 }),
    topoOk
  );
  assert.equal(diagSwShort.severity, 'error');
  assert.equal(diagSwShort.fixAction.type, 'open_branch');
  assert.equal(diagSwShort.fixAction.branchId, 1);

  const topoWireShort = Object.assign({}, topoOk, {
    branches: topoOk.branches.map((b, i) => (i === 2 ? Object.assign({}, b, { kind: pure.KIND_WIRE }) : b)),
  });
  const diagWireShort = pure.diagnoseCircuitIssue(
    Object.assign({}, telOk, { status: 1, errorKind: 2, errorPrimaryBranch: 0, errorSecondaryBranch: 2, errorBranchMask: 5 }),
    topoWireShort
  );
  assert.equal(diagWireShort.fixAction.type, 'restore_resistor');
  assert.equal(diagWireShort.fixAction.branchId, 2);

  // 電流ゼロ診断（スイッチ開放 / 電池 0V / 対抗電池打ち消し）
  const telZero = Object.assign({}, telOk, {
    branches: telOk.branches.map((b) => Object.assign({}, b, { i: 0 })),
  });
  const topoSwOpen = Object.assign({}, topoOk, {
    branches: topoOk.branches.map((b, i) => (i === 1 ? Object.assign({}, b, { closed: false }) : b)),
  });
  const diagOpen = pure.diagnoseCircuitIssue(telZero, topoSwOpen, { expectZeroCurrent: false });
  assert.equal(diagOpen.severity, 'zero');
  assert.equal(diagOpen.subtle, false);
  assert.equal(diagOpen.fixAction.type, 'close_branch');
  assert.equal(diagOpen.fixAction.branchId, 1);

  const topoZeroV = Object.assign({}, topoOk, {
    branches: topoOk.branches.map((b, i) => (i === 0 ? Object.assign({}, b, { valueA: 0 }) : b)),
  });
  const diagZeroV = pure.diagnoseCircuitIssue(telZero, topoZeroV, { expectZeroCurrent: true });
  assert.equal(diagZeroV.severity, 'zero');
  assert.equal(diagZeroV.subtle, true);
  assert.equal(diagZeroV.fixAction.type, 'set_emf');
});

test('Stage 3: 納得ラボ全 18 ステップ独立 setup・初期未達成・ch7-s2 非平衡誤クリア防止', () => {
  // 各プリセットの既定ブランチ構成と代表テレメトリから初期状態 ctx を組み立てるヘルパー
  function buildPresetDefaultState(presetId) {
    const topoBranches = [];
    const branches = [];
    let eqResistanceOhm = 10.0;
    let totalLoadW = 3.6;
    let probeDv = 6.0;
    if (presetId === 0) {
      topoBranches[0] = { kind: pure.KIND_VSOURCE, valueA: 6.0, valueB: 0, closed: true };
      topoBranches[1] = { kind: pure.KIND_WIRE, valueA: 0, valueB: 0, closed: true, hasSwitch: true };
      topoBranches[2] = { kind: pure.KIND_RESISTOR, valueA: 10.0, valueB: 0, closed: true };
      topoBranches[3] = { kind: pure.KIND_AMMETER, valueA: 0, valueB: 0, closed: true };
    } else if (presetId === 1) {
      topoBranches[0] = { kind: pure.KIND_VSOURCE, valueA: 6.0, valueB: 0, closed: true };
      topoBranches[1] = { kind: pure.KIND_WIRE, valueA: 0, valueB: 0, closed: true, hasSwitch: true };
      topoBranches[2] = { kind: pure.KIND_RESISTOR, valueA: 10.0, valueB: 0, closed: true };
      topoBranches[3] = { kind: pure.KIND_RESISTOR, valueA: 20.0, valueB: 0, closed: true };
      topoBranches[4] = { kind: pure.KIND_AMMETER, valueA: 0, valueB: 0, closed: true };
      eqResistanceOhm = 30.0;
      totalLoadW = 1.2;
      probeDv = 4.0;
    } else if (presetId === 2) {
      topoBranches[0] = { kind: pure.KIND_VSOURCE, valueA: 6.0, valueB: 0, closed: true };
      topoBranches[1] = { kind: pure.KIND_AMMETER, valueA: 0, valueB: 0, closed: true };
      topoBranches[2] = { kind: pure.KIND_WIRE, valueA: 0, valueB: 0, closed: true, hasSwitch: true };
      topoBranches[3] = { kind: pure.KIND_RESISTOR, valueA: 10.0, valueB: 0, closed: true };
      topoBranches[5] = { kind: pure.KIND_WIRE, valueA: 0, valueB: 0, closed: true, hasSwitch: true };
      topoBranches[6] = { kind: pure.KIND_RESISTOR, valueA: 20.0, valueB: 0, closed: true };
      topoBranches[8] = { kind: pure.KIND_WIRE, valueA: 0, valueB: 0, closed: false, hasSwitch: true };
      topoBranches[9] = { kind: pure.KIND_RESISTOR, valueA: 30.0, valueB: 0, closed: true };
      eqResistanceOhm = 6.67;
    } else if (presetId === 4) {
      topoBranches[0] = { kind: pure.KIND_VSOURCE, valueA: 6.0, valueB: 0, closed: true };
      topoBranches[2] = { kind: pure.KIND_BULB, valueA: 10.0, valueB: 10.0, closed: true };
      topoBranches[3] = { kind: pure.KIND_BULB, valueA: 10.0, valueB: 10.0, closed: true };
      topoBranches[4] = { kind: pure.KIND_WIRE, valueA: 0, valueB: 0, closed: true, hasSwitch: true };
      topoBranches[5] = { kind: pure.KIND_WIRE, valueA: 0, valueB: 0, closed: false, hasSwitch: true };
      topoBranches[6] = { kind: pure.KIND_WIRE, valueA: 0, valueB: 0, closed: false, hasSwitch: true };
      totalLoadW = 1.8;
    } else if (presetId === 5) {
      topoBranches[0] = { kind: pure.KIND_VSOURCE, valueA: 6.0, valueB: 0, closed: true };
      topoBranches[2] = { kind: pure.KIND_RESISTOR, valueA: 10.0, valueB: 0, closed: true };
      topoBranches[3] = { kind: pure.KIND_RESISTOR, valueA: 20.0, valueB: 0, closed: true };
      topoBranches[4] = { kind: pure.KIND_RESISTOR, valueA: 15.0, valueB: 0, closed: true };
      topoBranches[5] = { kind: pure.KIND_RESISTOR, valueA: 30.0, valueB: 0, closed: true };
      topoBranches[6] = { kind: pure.KIND_WIRE, valueA: 0, valueB: 0, closed: true, hasSwitch: true };
      topoBranches[7] = { kind: pure.KIND_AMMETER, valueA: 0, valueB: 0, closed: true };
      branches[7] = { i: 0.0 };
    } else if (presetId === 6) {
      topoBranches[0] = { kind: pure.KIND_VSOURCE, valueA: 6.0, valueB: 2.0, closed: true };
      topoBranches[1] = { kind: pure.KIND_WIRE, valueA: 0, valueB: 0, closed: true, hasSwitch: true };
      topoBranches[2] = { kind: pure.KIND_RESISTOR, valueA: 10.0, valueB: 0, closed: true };
      probeDv = 5.0;
    } else if (presetId === 7) {
      topoBranches[0] = { kind: pure.KIND_VSOURCE, valueA: 6.0, valueB: 0, closed: true };
      topoBranches[1] = { kind: pure.KIND_RESISTOR, valueA: 10.0, valueB: 0, closed: true };
      topoBranches[2] = { kind: pure.KIND_RESISTOR, valueA: 20.0, valueB: 0, closed: true };
      topoBranches[3] = { kind: pure.KIND_RESISTOR, valueA: 10.0, valueB: 0, closed: true };
      topoBranches[4] = { kind: pure.KIND_VSOURCE, valueA: 3.0, valueB: 0, closed: true };
      branches[4] = { i: 0.06 };
    } else if (presetId === 8) {
      topoBranches[0] = { kind: pure.KIND_VSOURCE, valueA: 6.0, valueB: 0, closed: true };
      topoBranches[2] = { kind: pure.KIND_RESISTOR, valueA: 12.0, valueB: 0, closed: true };
      topoBranches[3] = { kind: pure.KIND_RESISTOR, valueA: 12.0, valueB: 0, closed: true };
      topoBranches[4] = { kind: pure.KIND_RESISTOR, valueA: 12.0, valueB: 0, closed: true };
      topoBranches[5] = { kind: pure.KIND_WIRE, valueA: 0, valueB: 0, closed: true, hasSwitch: true };
      topoBranches[6] = { kind: pure.KIND_WIRE, valueA: 0, valueB: 0, closed: true, hasSwitch: true };
      eqResistanceOhm = 4.0;
    } else if (presetId === 9) {
      topoBranches[0] = { kind: pure.KIND_VSOURCE, valueA: 6.0, valueB: 0, closed: true };
      topoBranches[2] = { kind: pure.KIND_RESISTOR, valueA: 10.0, valueB: 0, closed: true };
      topoBranches[3] = { kind: pure.KIND_RESISTOR, valueA: 10.0, valueB: 0, closed: true };
      topoBranches[4] = { kind: pure.KIND_RESISTOR, valueA: 10.0, valueB: 0, closed: true };
      topoBranches[5] = { kind: pure.KIND_RESISTOR, valueA: 10.0, valueB: 0, closed: true };
      topoBranches[6] = { kind: pure.KIND_RESISTOR, valueA: 10.0, valueB: 0, closed: true, hasSwitch: true };
      eqResistanceOhm = 10.0;
    }
    return { topoBranches, branches, eqResistanceOhm, totalLoadW, probeDv };
  }

  let checkedSteps = 0;
  for (let ci = 0; ci < curriculum.GUIDED_CHAPTERS.length; ci++) {
    const ch = curriculum.GUIDED_CHAPTERS[ci];
    assert.equal(ch.group, ci < 5 ? 'middle' : 'high', `${ch.id} の中学/高校区分が正しいこと`);
    for (let si = 0; si < ch.steps.length; si++) {
      const st = ch.steps[si];
      checkedSteps++;
      assert.ok(st.setup && Number.isInteger(st.setup.presetId), `${st.id} が明示的な setup.presetId を持つこと`);
      assert.ok(st.setup.presetId >= 0 && st.setup.presetId <= 9, `${st.id} の setup.presetId が 0..9 であること`);

      const init = buildPresetDefaultState(st.setup.presetId);
      if (Array.isArray(st.setup.branches)) {
        for (const br of st.setup.branches) {
          if (Array.isArray(br)) {
            init.topoBranches[br[0]] = Object.assign({}, init.topoBranches[br[0]], {
              kind: br[1],
              valueA: br[2],
              valueB: br[3],
              closed: !!br[4],
            });
          } else if (br && typeof br === 'object' && Number.isInteger(br.id)) {
            init.topoBranches[br.id] = Object.assign({}, init.topoBranches[br.id], br);
          }
        }
      }
      // プリセット上書き後の初期代表値を反映（ch4-s1: 1枝=10Ω、ch5-s2: 並列=7.2W、ch7-s1: R4=10Ωで不平衡）
      if (st.id === 'ch4-s1') init.eqResistanceOhm = 10.0;
      if (st.id === 'ch4-s2') init.eqResistanceOhm = 6.67;
      if (st.id === 'ch5-s2') init.totalLoadW = 7.2;
      if (st.id === 'ch7-s1') init.branches[7] = { i: 0.088 };

      const ctx = makeCtx({
        liftPercent: st.setup.lift || 0,
        eqColorOn: !!st.setup.eqColor,
        groundNode: 0,
        eqResistanceOhm: init.eqResistanceOhm,
        totalLoadW: init.totalLoadW,
        probeDv: init.probeDv,
        topoBranches: init.topoBranches,
        branches: init.branches,
      });
      assert.equal(
        curriculum.evaluateGuidedStep(ch.id, si, ctx),
        false,
        `${st.id} の初期 setup 状態では未達成 (false) から始まること`
      );
    }
  }
  assert.equal(checkedSteps, 18, '全 18 ステップを網羅検証したこと');

  // ch7-s2: 非平衡（R1=10, R2=20, R3=15, R4=10）のまま中央 SW(B6) を開いても誤クリアにならないこと
  const unbalancedOpen = [];
  unbalancedOpen[2] = { kind: pure.KIND_RESISTOR, valueA: 10, closed: true };
  unbalancedOpen[3] = { kind: pure.KIND_RESISTOR, valueA: 20, closed: true };
  unbalancedOpen[4] = { kind: pure.KIND_RESISTOR, valueA: 15, closed: true };
  unbalancedOpen[5] = { kind: pure.KIND_RESISTOR, valueA: 10, closed: true };
  unbalancedOpen[6] = { kind: pure.KIND_WIRE, closed: false, hasSwitch: true };
  assert.equal(
    curriculum.evaluateGuidedStep('ch7', 1, makeCtx({ topoBranches: unbalancedOpen, branches: { 7: { i: 0.0 } } })),
    false,
    'ch7-s2 は非平衡のまま B6 を開いても未達成 (false) であること'
  );

  // ch7-s2: 平衡（R4=30）で中央 SW(B6) を開いたときのみ達成 (true) になること
  const balancedOpen = unbalancedOpen.slice();
  balancedOpen[5] = { kind: pure.KIND_RESISTOR, valueA: 30, closed: true };
  assert.equal(
    curriculum.evaluateGuidedStep('ch7', 1, makeCtx({ topoBranches: balancedOpen, branches: { 7: { i: 0.0 } } })),
    true,
    'ch7-s2 は平衡（R4=30）で B6 を開いたときに達成 (true) になること'
  );

  const balancedClosed = balancedOpen.slice();
  balancedClosed[6] = { kind: pure.KIND_WIRE, closed: true, hasSwitch: true };
  assert.equal(
    curriculum.evaluateGuidedStep('ch7', 1, makeCtx({ topoBranches: balancedClosed, branches: { 7: { i: 0.0 } } })),
    false,
    'ch7-s2 は平衡でも B6 が閉じたままなら未達成 (false) であること'
  );
});

test('Stage 3: 納得ラボ全 18 ステップ・ミッション全 12 問から生内部 ID と旧 UI 用語を一掃', () => {
  const forbiddenPatterns = [
    { re: /\bB\d+\b/, desc: '生ブランチ ID (B0 等)' },
    { re: /\bN\d+\b/, desc: '生ノード ID (N0 等)' },
    { re: /電位リフター/, desc: '旧用語「電位リフター」' },
    { re: /部品パネル/, desc: '旧用語「部品パネル」' },
  ];

  for (const ch of curriculum.GUIDED_CHAPTERS) {
    for (const st of ch.steps) {
      for (const field of ['instruction', 'memo']) {
        const text = st[field];
        for (const pat of forbiddenPatterns) {
          assert.equal(pat.re.test(text), false, `${st.id}.${field} に ${pat.desc} が残っていないこと: ${text}`);
        }
      }
    }
  }

  for (const m of curriculum.MISSIONS) {
    for (const field of ['instruction', 'memo']) {
      const text = m[field];
      for (const pat of forbiddenPatterns) {
        assert.equal(pat.re.test(text), false, `${m.id}.${field} に ${pat.desc} が残っていないこと: ${text}`);
      }
    }
  }
});
