/**
 * app19（レトロタイプライター英単語）双方向自動同期・認証・ログアウト回帰テスト
 * 実行: node --test scripts/tests/app19-sync.test.cjs
 *
 * ローカル 127.0.0.1 モック HTTP サーバーのみを使用し、本番さくらサーバーへは一切アクセスしない。
 */
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..', '..');
const TEMPLATE_PATH = path.join(ROOT, 'site-src', 'app19', 'web', 'template.html');
const BUILT_PATH = path.join(ROOT, 'site', 'app19', 'index.html');

const TEMPLATE_HTML = fs.readFileSync(TEMPLATE_PATH, 'utf8');
const BUILT_HTML = fs.readFileSync(BUILT_PATH, 'utf8');

function extractBetween(src, startMarker, endMarker) {
  const i = src.indexOf(startMarker);
  if (i < 0) throw new Error('start marker not found: ' + startMarker);
  const j = src.indexOf(endMarker, i + startMarker.length);
  if (j < 0) throw new Error('end marker not found: ' + endMarker);
  return src.slice(i + startMarker.length, j);
}

function extractInlineScript(html) {
  const m = html.match(/<script>\s*\(\(\) => \{[\s\S]*\}\)\(\);\s*<\/script>/);
  if (!m) throw new Error('inline script not found');
  return m[0].replace(/^<script>/, '').replace(/<\/script>$/, '');
}

/**
 * site-src/app19/api/{auth,record,sync,stats}.php の契約を忠実に再現するローカルモックAPIサーバー
 */
function createMockApp19Server() {
  let nextLearnerId = 1;
  let nextTokenSeq = 1;
  const learners = new Map(); // nickname -> { id, nickname, pin, stats: Map, sessions: Map, prefs, prefsUpdatedAt, omakaseCycles, omakaseCyclesUpdatedAt }
  const tokens = new Map();   // token -> nickname
  const requests = [];

  const OMAKASE_GRADES = ['5', '4', '3', 'pre2', '2', 'pre1'];

  function sanitizeOmakaseCycleEntry(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    const rawIds = Array.isArray(raw.wordIds) ? raw.wordIds : [];
    const origCur = Math.max(0, Math.floor(Number(raw.cursor) || 0));
    const seen = new Set();
    const wordIds = [];
    let nextCur = 0;
    for (let i = 0; i < rawIds.length && wordIds.length < 20; i++) {
      const s = String(rawIds[i] == null ? '' : rawIds[i]).trim();
      if (!s || !/^[a-z0-9:_-]{3,64}$/i.test(s) || seen.has(s)) continue;
      seen.add(s);
      if (i < origCur) nextCur++;
      wordIds.push(s);
    }
    if (!wordIds.length) return null;
    return {
      wordIds,
      cursor: Math.max(0, Math.min(wordIds.length, nextCur)),
      updatedAt: Math.max(0, Math.round(Number(raw.updatedAt) || 0)),
    };
  }

  function sanitizeOmakaseCycles(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
    const out = {};
    for (const g of OMAKASE_GRADES) {
      if (!Object.prototype.hasOwnProperty.call(raw, g)) continue;
      const e = sanitizeOmakaseCycleEntry(raw[g]);
      if (e) out[g] = e;
    }
    return out;
  }

  function mergeOmakaseCycles(serverCycles, incomingCycles) {
    const sv = sanitizeOmakaseCycles(serverCycles);
    const inc = sanitizeOmakaseCycles(incomingCycles);
    const out = {};
    for (const g of OMAKASE_GRADES) {
      const a = sv[g] || null;
      const b = inc[g] || null;
      if (a && !b) out[g] = { wordIds: a.wordIds.slice(), cursor: a.cursor, updatedAt: a.updatedAt };
      else if (!a && b) out[g] = { wordIds: b.wordIds.slice(), cursor: b.cursor, updatedAt: b.updatedAt };
      else if (a && b) {
        const bWins = (b.updatedAt > a.updatedAt) || (b.updatedAt === a.updatedAt && b.cursor > a.cursor);
        const w = bWins ? b : a;
        out[g] = { wordIds: w.wordIds.slice(), cursor: w.cursor, updatedAt: w.updatedAt };
      }
    }
    return out;
  }

  function maxOmakaseUpdatedAt(cycles) {
    let m = 0;
    for (const e of Object.values(cycles || {})) {
      if (e && e.updatedAt > m) m = e.updatedAt;
    }
    return m;
  }

  // PHP app19_sanitize_prefs と同じホワイトリスト正規化（13キー＋existing 保持、テスト用モック）
  function sanitizePrefs(raw, existing = null) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    const ex = (existing && typeof existing === 'object' && !Array.isArray(existing)) ? existing : {};
    const grades = ['5', '4', '3', 'pre2', '2', 'pre1'];
    const modes = ['normal', 'weak', 'pos', 'test'];
    const lastModes = ['normal', 'pos', 'test'];
    const weakScopes = ['all', '5', '4', '3', 'pre2', '2', 'pre1'];
    const poses = ['noun', 'verb', 'adj', 'adv', 'other'];
    const posTiers = ['core', 'extra'];
    const grade = grades.includes(String(raw.grade)) ? String(raw.grade) : '5';
    const mode = modes.includes(String(raw.mode)) ? String(raw.mode) : 'normal';
    const weakScope = weakScopes.includes(String(raw.weakScope)) ? String(raw.weakScope) : 'all';
    let lastGradeMode = lastModes.includes(String(raw.lastGradeMode)) ? String(raw.lastGradeMode) : '';
    if (!lastGradeMode) lastGradeMode = lastModes.includes(mode) ? mode : 'normal';
    const part = Math.max(0, Math.min(500, Math.round(Number(raw.part) || 0)));
    const pos = poses.includes(String(raw.pos)) ? String(raw.pos) : 'noun';
    const count = Number(raw.count) === 20 ? 20 : 10;
    const hintEnabled = raw.hintEnabled === undefined ? true : !!raw.hintEnabled;
    const simpleMode = raw.simpleMode !== undefined ? !!raw.simpleMode : (ex.simpleMode !== undefined ? !!ex.simpleMode : true);
    const lowercaseMode = raw.lowercaseMode !== undefined ? !!raw.lowercaseMode : (ex.lowercaseMode !== undefined ? !!ex.lowercaseMode : true);
    const muted = raw.muted !== undefined ? !!raw.muted : (ex.muted !== undefined ? !!ex.muted : false);
    const rawView = raw.idleViewMode !== undefined ? raw.idleViewMode : (ex.idleViewMode !== undefined ? ex.idleViewMode : 0);
    const idleViewMode = Math.max(0, Math.min(4, Math.round(Number(rawView) || 0)));
    const posTier = raw.posTier !== undefined
      ? (posTiers.includes(String(raw.posTier)) ? String(raw.posTier) : 'core')
      : (posTiers.includes(String(ex.posTier)) ? String(ex.posTier) : 'core');
    return {
      grade, mode, weakScope, lastGradeMode, part, pos, count, hintEnabled,
      simpleMode, lowercaseMode, muted, idleViewMode, posTier,
    };
  }

  const hooks = {
    syncDelayMs: 0,
    onSyncBeforeRespond: null, // async ({ req, body, learner }) => void
    forceStatus: null,         // { endpoint, status, body? } | null
    emptyPhpArrayStats: false, // PHP json_encode([]) の再現
  };

  function serializeStats(learner) {
    if (learner.stats.size === 0 && hooks.emptyPhpArrayStats) return [];
    const obj = {};
    for (const [wid, st] of learner.stats.entries()) {
      obj[wid] = Object.assign({}, st);
    }
    return obj;
  }

  function serializeSessions(learner) {
    // stats.php と同様に played_at DESC LIMIT 40、かつ acc / weakScope なし
    return Array.from(learner.sessions.values())
      .sort((a, b) => b.at - a.at)
      .slice(0, 40)
      .map((s) => ({
        grade: s.grade,
        mode: s.mode,
        part: s.part,
        pos: s.pos,
        total: s.total,
        correct: s.correct,
        wpm: s.wpm,
        durationMs: s.durationMs,
        at: s.at,
      }));
  }

  function applyAnswerState(cur, isCorrect, usedHint, responseMs, nowMs) {
    let status = (cur && cur.status) || 'new';
    let streak = (cur && cur.streak) || 0;
    let weakClear = (cur && cur.weakClear) || 0;
    const attempts = ((cur && cur.attempts) || 0) + 1;
    let correct = (cur && cur.correct) || 0;
    let wrong = (cur && cur.wrong) || 0;
    const prevAvg = (cur && cur.avgMs) || 0;
    const ms = Math.max(100, Math.min(60000, responseMs || 1500));
    const avgMs = attempts <= 1 ? ms : Math.round((prevAvg * (attempts - 1) + ms) / attempts);

    if (isCorrect) {
      correct++;
      if (status === 'weak') {
        if (!usedHint) {
          weakClear++;
          if (weakClear >= 2) {
            status = 'learning';
            streak = 2;
            weakClear = 0;
          }
        }
      } else {
        if (!usedHint) {
          streak++;
          status = streak >= 3 ? 'mastered' : 'learning';
        } else if (status === 'new') {
          status = 'learning';
        }
      }
    } else {
      wrong++;
      status = 'weak';
      streak = 0;
      weakClear = 0;
    }

    return { status, streak, weakClear, attempts, correct, wrong, avgMs, lastAt: nowMs };
  }

  const server = http.createServer(async (req, res) => {
    const endpoint = (req.url || '/').replace(/^\/+/, '').split('?')[0];
    const chunks = [];
    for await (const ch of req) chunks.push(ch);
    let body = {};
    try {
      body = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
    } catch (_) {
      body = {};
    }
    requests.push({ endpoint, body, at: Date.now() });

    const send = (status, data) => {
      res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(data));
    };

    if (hooks.forceStatus && (!hooks.forceStatus.endpoint || hooks.forceStatus.endpoint === endpoint)) {
      const f = hooks.forceStatus;
      return send(f.status, f.body || { ok: false, error: f.status === 401 ? 'unauthorized' : 'forced_error' });
    }

    if (endpoint === 'auth.php') {
      const nick = String(body.nickname || '').trim();
      const pin = String(body.pin == null ? '' : body.pin).trim().toUpperCase();
      const mode = String(body.mode || 'auto');
      if (!nick || !/^[A-Za-z0-9]{4,6}$/.test(pin)) {
        return send(400, { ok: false, error: 'invalid_credentials_format' });
      }
      const existing = learners.get(nick);
      if (mode === 'register') {
        if (existing) return send(409, { ok: false, error: 'nickname_taken' });
        const lr = { id: nextLearnerId++, nickname: nick, pin, stats: new Map(), sessions: new Map(), prefs: null, prefsUpdatedAt: 0, omakaseCycles: {}, omakaseCyclesUpdatedAt: 0 };
        learners.set(nick, lr);
        const token = `tok_${lr.id}_${nextTokenSeq++}`;
        tokens.set(token, nick);
        return send(200, { ok: true, created: true, learner_id: lr.id, nickname: nick, token });
      }
      if (mode === 'login') {
        if (!existing) return send(404, { ok: false, error: 'not_found' });
        if (existing.pin !== pin) return send(401, { ok: false, error: 'pin_mismatch' });
        const token = `tok_${existing.id}_${nextTokenSeq++}`;
        tokens.set(token, nick);
        return send(200, { ok: true, created: false, learner_id: existing.id, nickname: nick, token });
      }
      return send(400, { ok: false, error: 'invalid_mode' });
    }

    const token = String(body.token || '');
    const nick = tokens.get(token);
    if (!nick || !learners.has(nick)) {
      return send(401, { ok: false, error: 'unauthorized' });
    }
    const lr = learners.get(nick);

    if (endpoint === 'record.php') {
      const wid = String(body.word_id || '').trim();
      if (!wid) return send(400, { ok: false, error: 'invalid_word_id' });
      const cur = lr.stats.get(wid) || null;
      const next = applyAnswerState(cur, !!body.correct, !!body.used_hint, Number(body.response_ms || 1200), Date.now());
      lr.stats.set(wid, next);
      const resp = { ok: true, word_id: wid, stat: next };
      if (body.omakaseCycle && typeof body.omakaseCycle === 'object' && !Array.isArray(body.omakaseCycle)) {
        const g = String(body.omakaseCycle.grade || '');
        if (OMAKASE_GRADES.includes(g)) {
          const san = sanitizeOmakaseCycleEntry(body.omakaseCycle);
          if (san) {
            lr.omakaseCycles = mergeOmakaseCycles(lr.omakaseCycles, { [g]: san });
            lr.omakaseCyclesUpdatedAt = Math.max(lr.omakaseCyclesUpdatedAt, maxOmakaseUpdatedAt(lr.omakaseCycles));
            if (lr.omakaseCycles[g]) {
              resp.omakaseCycle = Object.assign({ grade: g }, lr.omakaseCycles[g]);
            }
          }
        }
      }
      return send(200, resp);
    }

    if (endpoint === 'sync.php') {
      const clientStats = (body.stats && typeof body.stats === 'object' && !Array.isArray(body.stats)) ? body.stats : {};
      for (const [wid, cs] of Object.entries(clientStats)) {
        if (!cs || typeof cs !== 'object') continue;
        const cLast = Number(cs.lastAt || 0);
        const cAttempts = Math.max(0, Number(cs.attempts || 0));
        const sv = lr.stats.get(wid) || null;
        if (!sv || cLast > sv.lastAt || (cLast === sv.lastAt && cAttempts > sv.attempts)) {
          lr.stats.set(wid, {
            status: String(cs.status || 'new'),
            streak: Math.max(0, Number(cs.streak || 0)),
            weakClear: Math.max(0, Number(cs.weakClear || 0)),
            attempts: Math.max(cAttempts, sv ? sv.attempts : 0),
            correct: Math.max(0, Number(cs.correct || 0)),
            wrong: Math.max(0, Number(cs.wrong || 0)),
            avgMs: Math.max(0, Number(cs.avgMs || 0)),
            lastAt: cLast,
          });
        }
      }

      const clientSessions = Array.isArray(body.sessions) ? body.sessions.slice(0, 40) : [];
      for (const s of clientSessions) {
        if (!s || typeof s !== 'object') continue;
        const at = Math.round(Number(s.at || 0));
        if (at <= 0 || lr.sessions.has(at)) continue;
        lr.sessions.set(at, {
          at,
          grade: String(s.grade || '5').slice(0, 12),
          mode: String(s.mode || 'normal').slice(0, 16),
          part: Math.max(0, parseInt(s.part || 0, 10) || 0),
          pos: String(s.pos || '').slice(0, 16),
          total: Math.max(1, parseInt(s.total || 1, 10) || 1),
          correct: Math.max(0, parseInt(s.correct || 0, 10) || 0),
          wpm: Math.max(0, Number(s.wpm || 0)),
          durationMs: Math.max(0, Math.round(Number(s.durationMs || 0))),
        });
      }

      // フェーズ11〜14：ユーザー設定 prefs は Last-Write-Wins（PHP app19_handle_sync と同一規則）
      if (body.prefs && typeof body.prefs === 'object' && !Array.isArray(body.prefs)) {
        const cPRefsAt = Math.max(0, Math.round(Number(body.prefsUpdatedAt || 0)));
        if (cPRefsAt > 0 && cPRefsAt > lr.prefsUpdatedAt) {
          lr.prefs = sanitizePrefs(body.prefs, lr.prefs);
          lr.prefsUpdatedAt = cPRefsAt;
        }
      }

      // おまかせ 20 問周期の級単位マージ（未送信の旧クライアントは既存維持）
      if (body.omakaseCycles && typeof body.omakaseCycles === 'object' && !Array.isArray(body.omakaseCycles)) {
        lr.omakaseCycles = mergeOmakaseCycles(lr.omakaseCycles, body.omakaseCycles);
        lr.omakaseCyclesUpdatedAt = Math.max(lr.omakaseCyclesUpdatedAt, maxOmakaseUpdatedAt(lr.omakaseCycles));
      }

      // サーバー計算結果をスナップショットしてから遅延／フックを実行（通信中のローカル更新シナリオ再現）
      const responseBody = {
        ok: true,
        nickname: lr.nickname,
        stats: serializeStats(lr),
        sessions: serializeSessions(lr),
        prefs: lr.prefs,
        prefsUpdatedAt: lr.prefsUpdatedAt,
        omakaseCycles: JSON.parse(JSON.stringify(lr.omakaseCycles || {})),
        omakaseCyclesUpdatedAt: lr.omakaseCyclesUpdatedAt || 0,
      };

      if (hooks.onSyncBeforeRespond) {
        await hooks.onSyncBeforeRespond({ req, body, learner: lr });
      }
      if (hooks.syncDelayMs > 0) {
        await new Promise((r) => setTimeout(r, hooks.syncDelayMs));
      }
      return send(200, responseBody);
    }

    if (endpoint === 'stats.php') {
      return send(200, {
        ok: true,
        nickname: lr.nickname,
        stats: serializeStats(lr),
        sessions: serializeSessions(lr),
        prefs: lr.prefs,
        prefsUpdatedAt: lr.prefsUpdatedAt,
        omakaseCycles: JSON.parse(JSON.stringify(lr.omakaseCycles || {})),
        omakaseCyclesUpdatedAt: lr.omakaseCyclesUpdatedAt || 0,
      });
    }

    return send(404, { ok: false, error: 'unknown_endpoint' });
  });

  return {
    server,
    learners,
    tokens,
    requests,
    hooks,
    revokeToken(tok) { tokens.delete(tok); },
    revokeAllTokensFor(nick) {
      for (const [tok, n] of Array.from(tokens.entries())) {
        if (n === nick) tokens.delete(tok);
      }
    },
    async listen() {
      await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
      const addr = server.address();
      return `http://127.0.0.1:${addr.port}`;
    },
    async close() {
      if (typeof server.closeAllConnections === 'function') server.closeAllConnections();
      await new Promise((resolve) => server.close(resolve));
    },
  };
}

function makeFakeEl(initial = {}) {
  const classes = new Set(initial.classes || []);
  const attrs = Object.assign({}, initial.attrs || {});
  const listeners = {};
  return {
    style: { display: initial.display || '' },
    hidden: !!initial.hidden,
    textContent: initial.textContent || '',
    value: initial.value || '',
    disabled: false,
    focused: false,
    focus() { this.focused = true; },
    setAttribute(k, v) { attrs[k] = String(v); },
    getAttribute(k) { return attrs[k]; },
    removeAttribute(k) { delete attrs[k]; },
    getAttrs() { return Object.assign({}, attrs); },
    addEventListener(type, fn) { (listeners[type] || (listeners[type] = [])).push(fn); },
    hasListener(type) { return !!(listeners[type] && listeners[type].length); },
    dispatch(type, ev) {
      const list = (listeners[type] || []).slice();
      for (const fn of list) fn(ev);
      return list.length;
    },
    classList: {
      add(c) { classes.add(c); },
      remove(c) { classes.delete(c); },
      contains(c) { return classes.has(c); },
      toggle(c, force) {
        if (force === undefined) {
          if (classes.has(c)) classes.delete(c); else classes.add(c);
        } else if (force) {
          classes.add(c);
        } else {
          classes.delete(c);
        }
      },
    },
  };
}

/**
 * ビルド済み site/app19/index.html から同期モジュール本体を抽出し、
 * 独立した端末（PC / スマホ）として実行するハーネス
 */
function createDeviceHarness(apiBase, opts = {}) {
  const block = extractBetween(BUILT_HTML, '// TESTABLE-APP19-SYNC-START', '// TESTABLE-APP19-SYNC-END');
  let nowMs = opts.initialNow || 1760000000000;
  const storage = new Map();
  const toasts = [];
  const renderCounts = { course: 0, karte: 0, pinOut: 0 };
  const modeCalls = [];
  const audioMuteCalls = [];
  const idleViewCalls = [];
  const credentialStoreCalls = [];
  const preventSilentCalls = [];
  const FakePasswordCredential = class {
    constructor(init) { this.init = init || {}; }
  };

  const store = opts.initialStore || {
    stats: {},
    sessions: [],
    prefs: {
      grade: '5', mode: 'normal', weakScope: 'all', lastGradeMode: 'normal',
      part: 0, pos: 'noun', count: 10, hintEnabled: true,
      simpleMode: true, lowercaseMode: true, muted: false, idleViewMode: 0,
      posTier: 'core',
    },
    prefsUpdatedAt: 0,
    omakaseCycles: {},
    learner: null,
  };

  const els = {
    syncGuestViewEl: makeFakeEl(),
    syncAuthedViewEl: makeFakeEl({ display: 'none' }),
    syncGuestStatusEl: makeFakeEl(),
    syncAuthedStatusEl: makeFakeEl(),
    syncExportRowEl: makeFakeEl({ display: 'none' }),
    syncNickEl: makeFakeEl(),
    syncPinEl: makeFakeEl(),
    syncAuthGuideEl: makeFakeEl({ hidden: true }),
    btnPinToggle: makeFakeEl(),
    btnAuthTabRegister: makeFakeEl(),
    btnAuthTabLogin: makeFakeEl(),
    btnPinGen: makeFakeEl(),
    btnAuthSubmit: makeFakeEl(),
    btnSyncRelogin: makeFakeEl({ display: 'none' }),
    sheetCourse: makeFakeEl(),
    sheetKarte: makeFakeEl(),
  };

  const FakeDate = class extends Date {
    static now() { return nowMs; }
  };

  const quiz = opts.quiz || {
    grade: '5', mode: 'normal', weakScope: 'all', lastGradeMode: 'normal',
    part: 0, pos: 'noun', posTier: 'core', count: 10, hintEnabled: true,
  };
  const draftCourse = opts.draftCourse || {
    grade: '5', mode: 'normal', weakScope: 'all', lastGradeMode: 'normal',
    part: 0, partRange: 0, pos: 'noun', posTier: 'core', count: 10, hintEnabled: true,
  };
  let practicingFlag = !!opts.isPracticing;
  const draftSyncCalls = [];
  const cornerLabelCalls = [];

  const sandbox = {
    API_BASE: apiBase,
    VALID_WEAK_SCOPES: ['all', '5', '4', '3', 'pre2', '2', 'pre1'],
    isSharedDevice: !!opts.isShared,
    store,
    quiz,
    draftCourse,
    get isPracticing() { return practicingFlag; },
    set isPracticing(v) { practicingFlag = !!v; },
    activeKarteTab: 'summary',
    fetch: opts.fetch || global.fetch,
    navigator: {
      credentials: {
        store(cred) {
          credentialStoreCalls.push(cred && cred.init ? Object.assign({}, cred.init) : {});
          return Promise.resolve();
        },
        preventSilentAccess() {
          preventSilentCalls.push(true);
          if (opts.preventSilentReject) return Promise.reject(new Error('silent-access-denied'));
          return Promise.resolve();
        },
      },
    },
    window: { PasswordCredential: FakePasswordCredential },
    PasswordCredential: FakePasswordCredential,
    lastActivityAt: 0,
    hasExplicitUrlSimple: !!opts.hasExplicitUrlSimple,
    hasExplicitUrlLower: !!opts.hasExplicitUrlLower,
    hasExplicitUrlView: !!opts.hasExplicitUrlView,
    setSimpleMode(v, p) { modeCalls.push({ kind: 'simple', v: !!v, p: (p && typeof p === 'object') ? Object.assign({}, p) : !!p }); },
    setLowercaseMode(v, p) { modeCalls.push({ kind: 'lower', v: !!v, p: (p && typeof p === 'object') ? Object.assign({}, p) : !!p }); },
    setAudioMuted(v, o) { audioMuteCalls.push({ v: !!v, opts: o ? Object.assign({}, o) : null }); },
    setIdleViewMode(v, o) { idleViewCalls.push({ v: Number(v), opts: o ? Object.assign({}, o) : null }); },
    Date: FakeDate,
    setTimeout,
    clearTimeout,
    Promise,
    Map,
    Set,
    Math,
    Number,
    String,
    Array,
    Object,
    JSON,
    parseInt,
    ...els,
    saveStore() {
      if (opts.isShared) return;
      storage.set('app19_state_v1', JSON.stringify(store));
    },
    setPinOutStatus() { renderCounts.pinOut++; },
    showToast(msg) { toasts.push(msg); },
    markUserInput() {},
    syncCornerCourseLabel() { cornerLabelCalls.push(store.prefs.grade); },
    syncDraftCourseFromStore() {
      const p = store.prefs || {};
      draftCourse.grade = p.grade || '5';
      draftCourse.mode = p.mode || 'normal';
      draftCourse.weakScope = p.weakScope || 'all';
      draftCourse.lastGradeMode = p.lastGradeMode || 'normal';
      draftCourse.part = Number(p.part) || 0;
      draftCourse.pos = p.pos || 'noun';
      draftCourse.posTier = p.posTier === 'extra' ? 'extra' : 'core';
      draftCourse.count = Number(p.count) === 20 ? 20 : 10;
      draftCourse.hintEnabled = p.hintEnabled !== false;
      draftSyncCalls.push(draftCourse.grade);
    },
    renderCourseSheet() { renderCounts.course++; },
    renderKarteSheet() { renderCounts.karte++; },
  };

  const exportTail = `
    globalThis.__api = {
      syncWithServer,
      submitAuth,
      handleLogout,
      pushWordRecordAsync,
      enterReloginMode,
      renderSyncBox,
      mergeStatsFromServer,
      mergeSessionsFromServer,
      normalizeWordStat,
      normalizeSessionEntry,
      defaultPrefs,
      normalizePrefs,
      prefsEqual,
      mergePrefsFromServer,
      applyServerPrefs,
      applyPrefsToQuizFromStore,
      commitUserPrefChange,
      schedulePrefsSync,
      clearPrefsSyncDebounce,
      PREFS_SYNC_DEBOUNCE_MS,
      sanitizeOmakaseCycleEntryForSync,
      sanitizeOmakaseCyclesForSync,
      mergeOmakaseCyclesFromServer,
      scheduleOmakaseCycleSync,
      clearOmakaseCycleSyncDebounce,
      normalizePin,
      isValidPin,
      setAuthMode(m) { authMode = m; },
      getState() {
        return {
          authMode,
          sessionPlainPin,
          authStatusMsg,
          authStatusKind,
          authGeneration,
          reloginMode,
          syncState,
          lastSyncOkAt,
          inFlight: !!syncInFlight,
        };
      },
    };
  `;

  const ctx = vm.createContext(sandbox);
  vm.runInContext(block + '\n' + exportTail, ctx);
  const api = ctx.__api;

  return {
    api,
    store,
    quiz,
    draftCourse,
    draftSyncCalls,
    cornerLabelCalls,
    setPracticing(v) { practicingFlag = !!v; },
    els,
    storage,
    toasts,
    renderCounts,
    modeCalls,
    audioMuteCalls,
    idleViewCalls,
    credentialStoreCalls,
    preventSilentCalls,
    getNow: () => nowMs,
    advanceTime: (ms) => { nowMs += ms; },
    setNow: (ms) => { nowMs = ms; },
    recordLocalAnswer(wordId, { status = 'learning', streak = 1, weakClear = 0, attempts = 1, correct = 1, wrong = 0, lastAt } = {}) {
      store.stats[wordId] = {
        status,
        streak,
        weakClear,
        attempts,
        correct,
        wrong,
        avgMs: 900,
        lastAt: lastAt !== undefined ? lastAt : nowMs,
      };
      sandbox.saveStore();
    },
    async finishLocalSession({ grade = '5', mode = 'normal', part = 1, total = 10, correct = 9 } = {}) {
      const prevLastAt = store.sessions.length ? (store.sessions[store.sessions.length - 1].at || 0) : 0;
      const session = api.normalizeSessionEntry({
        at: Math.max(nowMs, prevLastAt + 1),
        grade,
        mode,
        part,
        pos: 'noun',
        total,
        correct,
        acc: Math.round((correct / total) * 100),
        wpm: 18.5,
        durationMs: 32000,
        weakScope: 'all',
      });
      store.sessions = api.mergeSessionsFromServer(store.sessions, [session]);
      sandbox.saveStore();
      return api.syncWithServer({ reason: 'finish', force: true, session });
    },
  };
}

test('静的契約検証: template.html とビルド済み site/app19/index.html の同期トリガと構文', () => {
  // ビルド済みインラインスクリプトが構文エラーゼロでパースできること
  const builtScript = extractInlineScript(BUILT_HTML);
  assert.doesNotThrow(() => new vm.Script(builtScript));

  // template.html と built index.html の同期モジュール本体が完全一致すること
  const tplBlock = extractBetween(TEMPLATE_HTML, '// TESTABLE-APP19-SYNC-START', '// TESTABLE-APP19-SYNC-END');
  const builtBlock = extractBetween(BUILT_HTML, '// TESTABLE-APP19-SYNC-START', '// TESTABLE-APP19-SYNC-END');
  assert.equal(builtBlock, tplBlock);

  // すべての必須トリガとUI要素が存在すること
  for (const html of [TEMPLATE_HTML, BUILT_HTML]) {
    assert.match(html, /id="btn-sync-relogin"/);
    assert.match(html, /syncWithServer\(\{\s*reason:\s*'boot',\s*force:\s*true\s*\}\)/);
    assert.match(html, /syncWithServer\(\{\s*reason:\s*'resume'\s*\}\)/);
    assert.match(html, /window\.addEventListener\('online'/);
    assert.match(html, /syncWithServer\(\{\s*reason:\s*'course'\s*\}\)/);
    assert.match(html, /syncWithServer\(\{\s*reason:\s*'karte'\s*\}\)/);
    assert.match(html, /syncWithServer\(\{\s*reason:\s*'finish',\s*force:\s*true,\s*session:\s*sessionEntry\s*\}\)/);
    assert.match(html, /syncWithServer\(\{\s*reason:\s*'auth',\s*force:\s*true\s*\}\)/);
    // フェーズ11〜14：コース確定＆ユーザー設定4項目の同期トリガと prefs 送信ペイロード
    assert.match(html, /syncWithServer\(\{\s*reason:\s*'course_change'\s*\}\)/);
    assert.match(html, /syncWithServer\(\{\s*reason:\s*reason \|\| 'prefs_change'\s*\}\)/);
    assert.match(html, /const PREFS_SYNC_DEBOUNCE_MS = 800;/);
    assert.match(html, /prefs:\s*store\.prefs,\s*prefsUpdatedAt:\s*Math\.max\(0,\s*Math\.round\(Number\(store\.prefsUpdatedAt\) \|\| 0\)\),/);
    assert.match(html, /const prefsAdopted = applyServerPrefs\(res\.data\.prefs,\s*res\.data\.prefsUpdatedAt\);/);
    assert.match(html, /function setAudioMuted\(nextMuted, opts = null\)/);
    assert.match(html, /function setIdleViewMode\(mode, opts = null\)/);
    assert.match(html, /commitUserPrefChange\(\{ simpleMode, idleViewMode \}\)/);
    assert.match(html, /commitUserPrefChange\(\{ lowercaseMode \}\)/);
    assert.match(html, /commitUserPrefChange\(\{ muted: audioState\.muted \}\)/);
    assert.match(html, /commitUserPrefChange\(\{ idleViewMode \}\)/);
  }
});

test('端末A・端末B 双方向自動同期: 起動時・復帰時(クールダウン)・シート開封時・セッション終了時', async () => {
  const mock = createMockApp19Server();
  const baseUrl = await mock.listen();
  try {
    const devA = createDeviceHarness(baseUrl, { initialNow: 1760000010000 });
    const devB = createDeviceHarness(baseUrl, { initialNow: 1760000010000 });

    // 端末Aで新規登録
    devA.api.setAuthMode('register');
    devA.els.syncNickEl.value = 'taro';
    devA.els.syncPinEl.value = '1234';
    await devA.api.submitAuth();
    assert.equal(devA.store.learner.nickname, 'taro');
    assert.ok(devA.store.learner.token);

    // 端末Bで同一ニックネームにログイン
    devB.api.setAuthMode('login');
    devB.els.syncNickEl.value = 'taro';
    devB.els.syncPinEl.value = '1234';
    await devB.api.submitAuth();
    assert.equal(devB.store.learner.nickname, 'taro');
    assert.ok(devB.store.learner.token);

    // 端末Aで学習してセッション完了
    devA.advanceTime(5000);
    devA.recordLocalAnswer('e5:apple:noun', { status: 'learning', streak: 1, attempts: 1, correct: 1, wrong: 0 });
    await devA.api.pushWordRecordAsync('e5:apple:noun', true, false, 950);
    const finA = await devA.finishLocalSession({ grade: '5', part: 1, total: 10, correct: 10 });
    assert.equal(finA.ok, true);

    // 1. 端末B 起動時同期（force: true）で stats・sessions とも自動反映
    devB.advanceTime(2000);
    const bootB = await devB.api.syncWithServer({ reason: 'boot', force: true });
    assert.equal(bootB.ok, true);
    assert.equal(devB.store.stats['e5:apple:noun'].status, 'learning');
    assert.equal(devB.store.stats['e5:apple:noun'].correct, 1);
    assert.equal(devB.store.sessions.length, 1);
    assert.equal(devB.store.sessions[0].correct, 10);

    // 2. 端末Aでさらに学習 → 端末B タブ復帰時（クールダウン内はスキップ、経過後は取得反映）
    devA.advanceTime(3000);
    devA.recordLocalAnswer('e5:dog:noun', { status: 'weak', streak: 0, attempts: 1, correct: 0, wrong: 1 });
    await devA.api.syncWithServer({ reason: 'finish', force: true });

    const reqCountBeforeCooldown = mock.requests.filter((r) => r.endpoint === 'sync.php').length;
    devB.advanceTime(2000); // 8秒未満
    const resumeSkip = await devB.api.syncWithServer({ reason: 'resume' });
    assert.equal(resumeSkip.skipped, true);
    assert.equal(resumeSkip.reason, 'cooldown');
    assert.equal(mock.requests.filter((r) => r.endpoint === 'sync.php').length, reqCountBeforeCooldown);

    devB.advanceTime(9000); // クールダウン経過
    const resumePull = await devB.api.syncWithServer({ reason: 'resume' });
    assert.equal(resumePull.ok, true);
    assert.equal(devB.store.stats['e5:dog:noun'].status, 'weak');

    // 3. コース画面開封時・カルテ画面開封時に自動取得＆シート再描画
    devA.advanceTime(10000);
    devA.recordLocalAnswer('e5:cat:noun', { status: 'mastered', streak: 3, attempts: 3, correct: 3, wrong: 0 });
    await devA.api.syncWithServer({ reason: 'finish', force: true });

    devB.advanceTime(10000);
    devB.els.sheetCourse.classList.add('open');
    const prevCourseRenders = devB.renderCounts.course;
    const courseRes = await devB.api.syncWithServer({ reason: 'course' });
    assert.equal(courseRes.ok, true);
    assert.equal(devB.store.stats['e5:cat:noun'].status, 'mastered');
    assert.equal(devB.renderCounts.course, prevCourseRenders + 1);
    devB.els.sheetCourse.classList.remove('open');

    devA.advanceTime(10000);
    devA.recordLocalAnswer('e5:book:noun', { status: 'learning', streak: 2, attempts: 2, correct: 2, wrong: 0 });
    await devA.api.syncWithServer({ reason: 'finish', force: true });

    devB.advanceTime(10000);
    devB.els.sheetKarte.classList.add('open');
    const prevKarteRenders = devB.renderCounts.karte;
    const karteRes = await devB.api.syncWithServer({ reason: 'karte' });
    assert.equal(karteRes.ok, true);
    assert.equal(devB.store.stats['e5:book:noun'].status, 'learning');
    assert.equal(devB.renderCounts.karte, prevKarteRenders + 1);
    devB.els.sheetKarte.classList.remove('open');

    // 4. セッション終了時にサーバー返却のマージ済み stats / sessions を破棄せずローカルへ取り込む
    devA.advanceTime(10000);
    devA.recordLocalAnswer('e5:pen:noun', { status: 'mastered', streak: 3, attempts: 3, correct: 3, wrong: 0 });
    await devA.finishLocalSession({ grade: '5', part: 2, total: 10, correct: 8 });

    devB.advanceTime(12000);
    devB.recordLocalAnswer('e5:sun:noun', { status: 'learning', streak: 1, attempts: 1, correct: 1, wrong: 0 });
    const finB = await devB.finishLocalSession({ grade: '5', part: 3, total: 10, correct: 9 });
    assert.equal(finB.ok, true);
    // 端末Aの pen と端末Bの sun の両方が端末Bに残っており、セッションも3件揃っていること
    assert.equal(devB.store.stats['e5:pen:noun'].status, 'mastered');
    assert.equal(devB.store.stats['e5:sun:noun'].status, 'learning');
    assert.equal(devB.store.sessions.length, 3);
    assert.deepEqual(
      devB.store.sessions.map((s) => s.part),
      [1, 2, 3],
    );
  } finally {
    await mock.close();
  }
});

test('in-flight 安全性: 通信中の新規回答が古い応答で巻き戻されず、並列の session 送信も欠落しない', async () => {
  const mock = createMockApp19Server();
  const baseUrl = await mock.listen();
  try {
    const dev = createDeviceHarness(baseUrl, { initialNow: 1760000100000 });
    dev.api.setAuthMode('register');
    dev.els.syncNickEl.value = 'hanako';
    dev.els.syncPinEl.value = '5678';
    await dev.api.submitAuth();

    // 初期レコードをサーバーへ反映
    dev.recordLocalAnswer('e5:apple:noun', { status: 'learning', streak: 1, attempts: 1, correct: 1, wrong: 0, lastAt: 1760000100000 });
    dev.recordLocalAnswer('e5:dog:noun', { status: 'learning', streak: 1, attempts: 1, correct: 1, wrong: 0, lastAt: 1760000100000 });
    await dev.api.syncWithServer({ reason: 'boot', force: true });

    // 1回目の sync.php を一時停止させ、その間にローカルで最新回答＋セッション終了を発生させる
    let releaseFirstSync;
    let firstSyncEntered;
    const firstSyncEnteredPromise = new Promise((r) => { firstSyncEntered = r; });
    let callIdx = 0;
    mock.hooks.onSyncBeforeRespond = async () => {
      callIdx++;
      if (callIdx === 1) {
        firstSyncEntered();
        await new Promise((r) => { releaseFirstSync = r; });
      }
    };

    dev.advanceTime(10000);
    const pFirst = dev.api.syncWithServer({ reason: 'course' });
    await firstSyncEnteredPromise;

    // 非force の多重呼出は進行中 Promise を共有し余分なリクエストを増やさない
    const pCoalesced = dev.api.syncWithServer({ reason: 'karte' });
    assert.equal(pCoalesced, pFirst);

    // 通信中にローカルで3パターンの更新：
    // 1) lastAt が新しい更新
    dev.recordLocalAnswer('e5:apple:noun', { status: 'mastered', streak: 3, attempts: 3, correct: 3, wrong: 0, lastAt: 1760000115000 });
    // 2) lastAt 同一だが attempts が多い更新
    dev.recordLocalAnswer('e5:dog:noun', { status: 'weak', streak: 0, attempts: 2, correct: 1, wrong: 1, lastAt: 1760000100000 });
    // 3) サーバー未登録の完全新規単語
    dev.recordLocalAnswer('e5:bird:noun', { status: 'learning', streak: 1, attempts: 1, correct: 1, wrong: 0, lastAt: 1760000116000 });

    // さらに通信中にセッション終了（force: true, session）が発生 → 捨てられずに追送されるべき
    dev.advanceTime(16000);
    const pFinish = dev.finishLocalSession({ grade: '5', part: 4, total: 10, correct: 10 });

    // 1回目の古いサーバー応答を解放
    releaseFirstSync();
    const resFirst = await pFirst;
    assert.equal(resFirst.ok, true);

    // 古い応答でローカル最新記録が巻き戻されていないこと
    assert.equal(dev.store.stats['e5:apple:noun'].status, 'mastered');
    assert.equal(dev.store.stats['e5:apple:noun'].lastAt, 1760000115000);
    assert.equal(dev.store.stats['e5:dog:noun'].status, 'weak');
    assert.equal(dev.store.stats['e5:dog:noun'].attempts, 2);
    assert.equal(dev.store.stats['e5:bird:noun'].status, 'learning');

    // 追送された finish セッションも完了し、サーバー側へ確実に保存されていること
    const resFinish = await pFinish;
    assert.equal(resFinish.ok, true);
    const serverLearner = mock.learners.get('hanako');
    assert.equal(serverLearner.stats.get('e5:apple:noun').status, 'mastered');
    assert.equal(serverLearner.stats.get('e5:dog:noun').attempts, 2);
    assert.equal(serverLearner.stats.get('e5:bird:noun').status, 'learning');
    assert.equal(serverLearner.sessions.size, 1);
  } finally {
    await mock.close();
  }
});

test('401 unauthorized 検出（sync / record）とローカル成績保持・再ログイン復帰、5xx オフライン表示と復帰', async () => {
  const mock = createMockApp19Server();
  const baseUrl = await mock.listen();
  try {
    const dev = createDeviceHarness(baseUrl, { initialNow: 1760000200000 });
    dev.api.setAuthMode('register');
    dev.els.syncNickEl.value = 'jiro';
    dev.els.syncPinEl.value = '2468';
    await dev.api.submitAuth();

    dev.recordLocalAnswer('e5:water:noun', { status: 'learning', streak: 2, attempts: 2, correct: 2, wrong: 0 });
    assert.equal(dev.els.btnSyncRelogin.style.display, 'none');

    // 1. 一時的な 500 エラー → オフライン表示へ変化、token は維持
    mock.hooks.forceStatus = { endpoint: 'sync.php', status: 500, body: { ok: false, error: 'sync_failed' } };
    const errRes = await dev.api.syncWithServer({ reason: 'boot', force: true });
    assert.equal(errRes.ok, false);
    assert.ok(dev.store.learner.token, '500ではtokenを消さない');
    assert.equal(dev.api.getState().syncState, 'offline');
    assert.match(dev.els.syncAuthedStatusEl.textContent, /未同期|オフライン/);
    assert.equal(dev.els.syncAuthedStatusEl.classList.contains('is-err'), true);

    // サーバー復旧 → 次回同期成功で「同期中: jiroさん」へ復帰
    mock.hooks.forceStatus = null;
    const recovRes = await dev.api.syncWithServer({ reason: 'online', force: true });
    assert.equal(recovRes.ok, true);
    assert.equal(dev.api.getState().syncState, 'ok');
    assert.equal(dev.els.syncAuthedStatusEl.textContent, '同期中: jiroさん');
    assert.equal(dev.els.syncAuthedStatusEl.classList.contains('is-ok'), true);

    // 2. syncWithServer で 401 unauthorized → token クリア、ローカル stats は保持、再ログイン案内表示
    dev.advanceTime(10000);
    dev.recordLocalAnswer('e5:unsynced:noun', { status: 'weak', streak: 0, attempts: 1, correct: 0, wrong: 1 });
    mock.revokeAllTokensFor('jiro');

    const unauthSync = await dev.api.syncWithServer({ reason: 'course' });
    assert.equal(unauthSync.unauthorized, true);
    assert.equal(dev.store.learner.token, '');
    assert.equal(dev.store.learner.tokenExpired, true);
    assert.equal(dev.store.stats['e5:unsynced:noun'].status, 'weak', '401でもローカル成績を消さない');
    assert.match(dev.els.syncAuthedStatusEl.textContent, /再ログインが必要/);
    assert.equal(dev.els.syncAuthedStatusEl.classList.contains('is-err'), true);
    assert.equal(dev.els.btnSyncRelogin.style.display, '');

    // 再ログイン導線から同一ニックネームで再認証 → 未同期ローカル成績がサーバーへ引き継がれる
    dev.api.enterReloginMode();
    assert.equal(dev.els.syncNickEl.value, 'jiro');
    dev.els.syncPinEl.value = '2468';
    await dev.api.submitAuth();
    assert.ok(dev.store.learner.token);
    assert.equal(dev.els.btnSyncRelogin.style.display, 'none');
    assert.equal(mock.learners.get('jiro').stats.get('e5:unsynced:noun').status, 'weak');

    // 3. pushWordRecordAsync で 401 unauthorized → 同様に検出・ステータス更新・ローカル保持
    mock.revokeAllTokensFor('jiro');
    const unauthRec = await dev.api.pushWordRecordAsync('e5:water:noun', true, false, 800);
    assert.equal(unauthRec.unauthorized, true);
    assert.equal(dev.store.learner.token, '');
    assert.equal(dev.store.stats['e5:water:noun'].status, 'learning');
    assert.match(dev.els.syncAuthedStatusEl.textContent, /再ログインが必要/);
  } finally {
    await mock.close();
  }
});

test('ログアウト時のローカル成績クリア・別ユーザー切替非混入・通信中ログアウト競合防止', async () => {
  const mock = createMockApp19Server();
  const baseUrl = await mock.listen();
  try {
    const dev = createDeviceHarness(baseUrl, { initialNow: 1760000300000 });

    // ユーザーA 登録＆学習
    dev.api.setAuthMode('register');
    dev.els.syncNickEl.value = 'userA';
    dev.els.syncPinEl.value = '1111';
    await dev.api.submitAuth();
    dev.recordLocalAnswer('e5:apple:noun', { status: 'mastered', streak: 3, attempts: 3, correct: 3, wrong: 0 });
    await dev.finishLocalSession({ grade: '5', part: 1, total: 10, correct: 10 });
    assert.equal(Object.keys(dev.store.stats).length, 1);
    assert.equal(dev.store.sessions.length, 1);

    // 通信中の sync.php の最中にログアウトしても、古い応答が再混入しないこと
    let releaseStaleSync;
    let enteredStaleSync;
    const enteredPromise = new Promise((r) => { enteredStaleSync = r; });
    mock.hooks.onSyncBeforeRespond = async () => {
      mock.hooks.onSyncBeforeRespond = null;
      enteredStaleSync();
      await new Promise((r) => { releaseStaleSync = r; });
    };

    dev.els.sheetCourse.classList.add('open');
    const staleP = dev.api.syncWithServer({ reason: 'boot', force: true });
    await enteredPromise;

    dev.api.handleLogout();
    assert.equal(dev.store.learner, null);
    assert.deepEqual(JSON.parse(JSON.stringify(dev.store.stats)), {});
    assert.deepEqual(JSON.parse(JSON.stringify(dev.store.sessions)), []);

    releaseStaleSync();
    const staleRes = await staleP;
    assert.equal(staleRes.stale, true);
    assert.deepEqual(JSON.parse(JSON.stringify(dev.store.stats)), {});
    assert.deepEqual(JSON.parse(JSON.stringify(dev.store.sessions)), []);

    // 同一端末で別ユーザーBを新規登録してもユーザーAの記録が混入しないこと
    dev.api.setAuthMode('register');
    dev.els.syncNickEl.value = 'userB';
    dev.els.syncPinEl.value = '2222';
    await dev.api.submitAuth();
    assert.deepEqual(JSON.parse(JSON.stringify(dev.store.stats)), {});
    assert.deepEqual(JSON.parse(JSON.stringify(dev.store.sessions)), []);
    assert.equal(mock.learners.get('userB').stats.size, 0);
    assert.equal(mock.learners.get('userB').sessions.size, 0);

    // ユーザーBをログアウトし、ユーザーAで再ログインするとサーバーから復元されること
    dev.api.handleLogout();
    dev.api.setAuthMode('login');
    dev.els.syncNickEl.value = 'userA';
    dev.els.syncPinEl.value = '1111';
    await dev.api.submitAuth();
    assert.equal(dev.store.stats['e5:apple:noun'].status, 'mastered');
    assert.equal(dev.store.sessions.length, 1);
  } finally {
    await mock.close();
  }
});

test('ゲスト状態で練習後に初回ログイン・登録するとローカル記録がサーバーへ同期され、PHP空配列応答にも耐える', async () => {
  const mock = createMockApp19Server();
  const baseUrl = await mock.listen();
  try {
    // 1. ゲスト練習 → 初回登録でローカル stats / sessions がサーバーへ引き継がれる
    const dev = createDeviceHarness(baseUrl, { initialNow: 1760000400000 });
    dev.recordLocalAnswer('e5:music:noun', { status: 'learning', streak: 2, attempts: 2, correct: 2, wrong: 0 });
    await dev.finishLocalSession({ grade: '5', part: 1, total: 10, correct: 8 });
    assert.equal(dev.store.learner, null);

    dev.api.setAuthMode('register');
    dev.els.syncNickEl.value = 'guest_grad';
    dev.els.syncPinEl.value = '9999';
    await dev.api.submitAuth();

    assert.equal(dev.store.stats['e5:music:noun'].status, 'learning');
    assert.equal(dev.store.sessions.length, 1);
    assert.equal(mock.learners.get('guest_grad').stats.get('e5:music:noun').status, 'learning');
    assert.equal(mock.learners.get('guest_grad').sessions.size, 1);

    // 2. PHP json_encode([]) で stats: [] が返った場合でも store.stats が配列化されないこと
    mock.hooks.emptyPhpArrayStats = true;
    const fresh = createDeviceHarness(baseUrl, { initialNow: 1760000500000 });
    fresh.api.setAuthMode('register');
    fresh.els.syncNickEl.value = 'empty_user';
    fresh.els.syncPinEl.value = '0000';
    await fresh.api.submitAuth();
    assert.equal(Array.isArray(fresh.store.stats), false);
    assert.deepEqual(JSON.parse(JSON.stringify(fresh.store.stats)), {});
    assert.deepEqual(JSON.parse(JSON.stringify(fresh.store.sessions)), []);
  } finally {
    await mock.close();
  }
});

test('PIN形式の境界値: 4〜6桁半角英数字のみ許可・大小文字正規化・前後空白トリム', () => {
  const dev = createDeviceHarness('http://127.0.0.1:1', { initialNow: 1760000900000 });
  // 正規化
  assert.equal(dev.api.normalizePin('  ab12 '), 'AB12');
  assert.equal(dev.api.normalizePin(null), '');
  assert.equal(dev.api.normalizePin(undefined), '');
  assert.equal(dev.api.normalizePin(1234), '1234');
  // 境界: 3桁拒否 / 4桁数字OK / 5桁英数字OK / 6桁英数字OK / 7桁拒否
  assert.equal(dev.api.isValidPin('abc'), false);
  assert.equal(dev.api.isValidPin('1234'), true);
  assert.equal(dev.api.isValidPin('a1b2c'), true);
  assert.equal(dev.api.isValidPin('ab12cd'), true);
  assert.equal(dev.api.isValidPin('abc1234'), false);
  // 記号・全角・空を拒否
  assert.equal(dev.api.isValidPin('ab-12'), false);
  assert.equal(dev.api.isValidPin('ab_cd'), false);
  assert.equal(dev.api.isValidPin('１２３４'), false);
  assert.equal(dev.api.isValidPin(''), false);
  // 前後空白はトリム、大小文字は正規化
  assert.equal(dev.api.isValidPin('  W8m9K4  '), true);
  assert.equal(dev.api.normalizePin('  W8m9K4  '), 'W8M9K4');
});

test('6桁英数字PIN 登録→大文字／混在ログイン成功→誤PIN・不正形式拒否（PHP契約準拠モック）', async () => {
  const mock = createMockApp19Server();
  const baseUrl = await mock.listen();
  try {
    // 1. 6桁英数字を小文字で登録（sessionPlainPin は大文字正規化）
    const reg = createDeviceHarness(baseUrl, { initialNow: 1760001000000 });
    reg.api.setAuthMode('register');
    reg.els.syncNickEl.value = 'alnum_user';
    reg.els.syncPinEl.value = 'ab12cd';
    await reg.api.submitAuth();
    assert.ok(reg.store.learner && reg.store.learner.token, '6桁英数字で登録成功');
    assert.equal(reg.api.getState().sessionPlainPin, 'AB12CD', 'sessionPlainPin は大文字正規化');

    // 2. 大文字でログイン成功
    const loginUpper = createDeviceHarness(baseUrl, { initialNow: 1760001010000 });
    loginUpper.api.setAuthMode('login');
    loginUpper.els.syncNickEl.value = 'alnum_user';
    loginUpper.els.syncPinEl.value = 'AB12CD';
    await loginUpper.api.submitAuth();
    assert.ok(loginUpper.store.learner && loginUpper.store.learner.token, '大文字PINでログイン成功');
    assert.equal(loginUpper.store.learner.nickname, 'alnum_user');

    // 3. 混在ケースでログイン成功
    const loginMixed = createDeviceHarness(baseUrl, { initialNow: 1760001020000 });
    loginMixed.api.setAuthMode('login');
    loginMixed.els.syncNickEl.value = 'alnum_user';
    loginMixed.els.syncPinEl.value = 'Ab12Cd';
    await loginMixed.api.submitAuth();
    assert.ok(loginMixed.store.learner && loginMixed.store.learner.token, '混在PINでログイン成功');

    // 4. 誤PIN は 401 pin_mismatch → 'PINが違います'
    const loginWrong = createDeviceHarness(baseUrl, { initialNow: 1760001030000 });
    loginWrong.api.setAuthMode('login');
    loginWrong.els.syncNickEl.value = 'alnum_user';
    loginWrong.els.syncPinEl.value = 'AB12CE';
    await loginWrong.api.submitAuth();
    assert.equal(loginWrong.store.learner, null, '誤PINではログインされない');
    assert.equal(loginWrong.api.getState().authStatusMsg, 'PINが違います');

    // 5. 不正形式（3桁）はクライアント側で送信前に拒否
    const bad = createDeviceHarness(baseUrl, { initialNow: 1760001040000 });
    bad.api.setAuthMode('register');
    bad.els.syncNickEl.value = 'bad_pin_user';
    bad.els.syncPinEl.value = 'abc';
    await bad.api.submitAuth();
    assert.equal(bad.store.learner, null);
    assert.equal(bad.api.getState().authStatusMsg, 'ニックネームと4〜6桁の半角英数字PINを入力してください');

    // 6. モックサーバー側も不正形式を 400 invalid_credentials_format で拒否
    for (const badPin of ['abc', 'abc1234', 'ab-12', '１２３４']) {
      const res = await fetch(`${baseUrl}/auth.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nickname: 'bad_pin_user', pin: badPin, mode: 'register' }),
      });
      assert.equal(res.status, 400, '不正形式 400: ' + badPin);
      const j = await res.json();
      assert.equal(j.error, 'invalid_credentials_format', '不正形式 error: ' + badPin);
    }
  } finally {
    await mock.close();
  }
});

test('フェーズ8 静的契約: 共有端末（?shared=1）の localStorage 隔離・オフライン抑止・保存抑止の配線', () => {
  for (const html of [TEMPLATE_HTML, BUILT_HTML]) {
    assert.match(html, /const isSharedDevice = urlParamsInit\.get\('shared'\) === '1';/);
    assert.match(html, /function loadStore\(\) \{[\s\S]*?if \(isSharedDevice\) \{[\s\S]*?return \{ stats: \{\}, sessions: \[\], prefs: defaultPrefs, prefsUpdatedAt: 0, omakaseCycles: \{\}, learner: null \};/);
    assert.match(html, /function saveStore\(\) \{\s*if \(isSharedDevice\) return;/);
    assert.match(html, /function saveSessionSnapshot\(\) \{[\s\S]*?if \(isSharedDevice\) return;/);
    assert.match(html, /function clearSessionSnapshot\(\) \{[\s\S]*?if \(isSharedDevice\) return;/);
    assert.match(html, /function readEvaluatedSessionSnapshot\(\) \{\s*if \(isSharedDevice\) return \{ valid: false, reason: 'missing' \};/);
    assert.match(html, /resolveInitialSimpleMode\(urlSimpleParam, isSharedDevice \? null : storedSimpleVal\)/);
    assert.match(html, /resolveInitialLowercaseMode\(urlLowerParam, isSharedDevice \? null : storedLowerVal\)/);
    assert.match(html, /通信できる状態でログインしてください/);
    assert.match(html, /if \(isSharedDevice\) \{\s*authStatusMsg = '通信できる状態でログインしてください';/);
    assert.match(html, /if \(!isSharedDevice\) await storeBrowserCredential\(finalNick, pin\);/);
    assert.match(html, /if \(isSharedDevice\) return Promise\.resolve\(false\);/);
  }
});

test('フェーズ8 通常版: 認証成功時にブラウザ資格情報ストアへ保存し、共有端末では保存・書込を抑止する', async () => {
  const mock = createMockApp19Server();
  const baseUrl = await mock.listen();
  try {
    const normal = createDeviceHarness(baseUrl, { initialNow: 1760002000000 });
    normal.api.setAuthMode('register');
    normal.els.syncNickEl.value = 'save_user';
    normal.els.syncPinEl.value = '4321';
    await normal.api.submitAuth();
    assert.ok(normal.store.learner && normal.store.learner.token);
    assert.equal(normal.credentialStoreCalls.length, 1, '通常版は認証成功時に1回だけ保存要求する');
    assert.deepEqual(normal.credentialStoreCalls[0], { id: 'save_user', password: '4321', name: 'save_user' });
    assert.equal(normal.storage.has('app19_state_v1'), true, '通常版は localStorage へ保存する');

    const shared = createDeviceHarness(baseUrl, { initialNow: 1760002010000, isShared: true });
    shared.api.setAuthMode('register');
    shared.els.syncNickEl.value = 'shared_user';
    shared.els.syncPinEl.value = '8765';
    await shared.api.submitAuth();
    assert.ok(shared.store.learner && shared.store.learner.token);
    assert.equal(shared.credentialStoreCalls.length, 0, '共有端末では資格情報を保存しない');
    assert.equal(shared.storage.size, 0, '共有端末では localStorage へ書かない');
  } finally {
    await mock.close();
  }
});

test('フェーズ8 共有端末: オフラインのローカルログイン抑止とログアウト時の設定リセット・自動ログアウト文言', async () => {
  // 1. 通信失敗時はローカルアカウントを作らず案内を表示する
  const offline = createDeviceHarness('http://127.0.0.1:1', {
    initialNow: 1760002100000,
    isShared: true,
    fetch: async () => { throw new Error('offline'); },
  });
  offline.api.setAuthMode('register');
  offline.els.syncNickEl.value = 'offline_user';
  offline.els.syncPinEl.value = '1234';
  await offline.api.submitAuth();
  assert.equal(offline.store.learner, null, '共有端末ではオフライン登録しない');
  assert.equal(offline.api.getState().sessionPlainPin, '');
  assert.equal(offline.api.getState().authStatusMsg, '通信できる状態でログインしてください');
  assert.equal(offline.api.getState().authStatusKind, 'err');
  assert.ok(offline.toasts.includes('通信できる状態でログインしてください'));
  assert.equal(offline.credentialStoreCalls.length, 0);

  // 2. ログイン後の手動交代で prefs・簡易モード・小文字モード・成績が初期値へ戻る
  const mock = createMockApp19Server();
  const baseUrl = await mock.listen();
  try {
    const shared = createDeviceHarness(baseUrl, { initialNow: 1760002200000, isShared: true });
    shared.api.setAuthMode('register');
    shared.els.syncNickEl.value = 'switch_user';
    shared.els.syncPinEl.value = '5555';
    await shared.api.submitAuth();
    assert.ok(shared.store.learner);
    shared.store.prefs = { grade: '2', mode: 'test', weakScope: '4', lastGradeMode: 'pos', part: 9, pos: 'verb', count: 30, hintEnabled: false };
    shared.recordLocalAnswer('e5:apple:noun', { status: 'learning' });
    shared.modeCalls.length = 0;

    shared.api.handleLogout();
    assert.equal(shared.store.learner, null);
    assert.deepEqual(JSON.parse(JSON.stringify(shared.store.stats)), {});
    assert.deepEqual(JSON.parse(JSON.stringify(shared.store.sessions)), []);
    assert.equal(shared.store.prefs.grade, '5');
    assert.equal(shared.store.prefs.mode, 'normal');
    assert.equal(shared.store.prefs.part, 0);
    assert.equal(shared.store.prefsUpdatedAt, 0);
    assert.deepEqual(shared.modeCalls, [
      { kind: 'simple', v: true, p: false },
      { kind: 'lower', v: true, p: false },
    ]);
    assert.equal(shared.toasts[shared.toasts.length - 1], 'ログアウトしました');

    // 3. 自動ログアウト時は専用のトーストを出す
    shared.api.setAuthMode('login');
    shared.els.syncNickEl.value = 'switch_user';
    shared.els.syncPinEl.value = '5555';
    await shared.api.submitAuth();
    shared.api.handleLogout({ auto: true });
    assert.equal(shared.store.learner, null);
    assert.equal(shared.toasts[shared.toasts.length - 1], '長時間操作がなかったため自動ログアウトしました');
  } finally {
    await mock.close();
  }
});

async function waitUntil(cond, timeoutMs = 4000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (cond()) return true;
    await new Promise((r) => setTimeout(r, 10));
  }
  return !!cond();
}

test('フェーズ8 共有端末: 認証入力の多層防御（起動時readonly・操作時解除・click/Enter送信・二重発火防止・双方クリア・preventSilentAccess）', async () => {
  const mock = createMockApp19Server();
  const baseUrl = await mock.listen();
  try {
    const shared = createDeviceHarness(baseUrl, { initialNow: 1760002300000, isShared: true });

    // 起動時: 入力欄は readonly で初期化され、preventSilentAccess が呼ばれる
    assert.equal(shared.els.syncNickEl.getAttribute('readonly'), '');
    assert.equal(shared.els.syncPinEl.getAttribute('readonly'), '');
    assert.ok(shared.preventSilentCalls.length >= 1, '起動時に preventSilentAccess が呼ばれる');

    // 共有端末の配線: 入力欄は keydown、実行ボタンは click 直接リスナー
    assert.equal(shared.els.syncNickEl.hasListener('keydown'), true, 'sync-nick に keydown リスナー');
    assert.equal(shared.els.syncPinEl.hasListener('keydown'), true, 'sync-pin に keydown リスナー');
    assert.equal(shared.els.btnAuthSubmit.hasListener('click'), true, 'btn-auth-submit に click リスナー');

    // focus / pointerdown / touchstart で readonly 解除
    for (const ev of ['focus', 'pointerdown', 'touchstart']) {
      shared.els.syncNickEl.setAttribute('readonly', '');
      shared.els.syncPinEl.setAttribute('readonly', '');
      shared.els.syncNickEl.dispatch(ev, {});
      shared.els.syncPinEl.dispatch(ev, {});
      assert.equal(shared.els.syncNickEl.getAttribute('readonly'), undefined, ev + ' で nick の readonly 解除');
      assert.equal(shared.els.syncPinEl.getAttribute('readonly'), undefined, ev + ' で pin の readonly 解除');
    }

    const authRequests = () => mock.requests.filter((r) => r.endpoint === 'auth.php').length;

    // 1. click 送信: 連続2回発火させても認証は 1 回だけ（二重発火防止）＋成功後に nick/pin 双方即クリア
    shared.api.setAuthMode('register');
    shared.els.syncNickEl.value = 'shared_click';
    shared.els.syncPinEl.value = '1357';
    const preventCalls = [];
    const clickEv = { preventDefault() { preventCalls.push('click'); } };
    shared.els.btnAuthSubmit.dispatch('click', clickEv);
    shared.els.btnAuthSubmit.dispatch('click', clickEv);
    await waitUntil(() => !!shared.store.learner && shared.els.btnAuthSubmit.disabled === false && shared.els.syncPinEl.value === '');
    await new Promise((r) => setTimeout(r, 60));
    assert.equal(authRequests(), 1, 'click 連打でも auth.php は 1 回だけ');
    assert.equal(preventCalls.length, 2, 'click は preventDefault される');
    assert.equal(shared.store.learner.nickname, 'shared_click');
    assert.equal(shared.els.syncNickEl.value, '', '成功後にニックネーム入力欄もクリア');
    assert.equal(shared.els.syncPinEl.value, '', '成功後に PIN 入力欄もクリア');
    assert.equal(shared.credentialStoreCalls.length, 0, '共有端末では資格情報を保存しない');

    // 2. ログアウト（交代）: readonly 再付与 ＋ preventSilentAccess 再呼び出し
    const silentBefore = shared.preventSilentCalls.length;
    shared.api.handleLogout();
    assert.equal(shared.store.learner, null);
    assert.equal(shared.els.syncNickEl.getAttribute('readonly'), '', 'ログアウトで readonly を再付与');
    assert.equal(shared.els.syncPinEl.getAttribute('readonly'), '');
    assert.equal(shared.preventSilentCalls.length, silentBefore + 1, 'ログアウト時も preventSilentAccess を呼ぶ');

    // 3. Enter キー送信: 連続 keydown でも認証は 1 回だけ
    shared.api.setAuthMode('login');
    shared.els.syncNickEl.dispatch('focus', {});
    shared.els.syncPinEl.dispatch('focus', {});
    shared.els.syncNickEl.value = 'shared_click';
    shared.els.syncPinEl.value = '1357';
    const authBefore = authRequests();
    const enterEv = { key: 'Enter', preventDefault() {} };
    shared.els.syncPinEl.dispatch('keydown', enterEv);
    shared.els.syncPinEl.dispatch('keydown', enterEv);
    await waitUntil(() => !!shared.store.learner && shared.els.btnAuthSubmit.disabled === false && shared.els.syncNickEl.value === '');
    await new Promise((r) => setTimeout(r, 60));
    assert.equal(authRequests(), authBefore + 1, 'Enter 連打でも auth.php は 1 回だけ');
    assert.equal(shared.store.learner.nickname, 'shared_click');
    assert.equal(shared.els.syncNickEl.value, '', 'Enter 認証後もニックネームをクリア');
    assert.equal(shared.els.syncPinEl.value, '', 'Enter 認証後も PIN をクリア');

    // 4. Enter 以外のキーでは送信しない
    shared.api.handleLogout();
    shared.els.syncNickEl.value = 'shared_click';
    shared.els.syncPinEl.value = '1357';
    const beforeOther = authRequests();
    shared.els.syncNickEl.dispatch('keydown', { key: 'a', preventDefault() {} });
    assert.equal(authRequests(), beforeOther, 'Enter 以外では送信しない');
    assert.equal(shared.store.learner, null);
  } finally {
    await mock.close();
  }
});

test('フェーズ8 通常版: 共有端末向けの抑止配線は張られず、従来どおり <form> と資格情報ストアで動作する', async () => {
  const mock = createMockApp19Server();
  const baseUrl = await mock.listen();
  try {
    const normal = createDeviceHarness(baseUrl, { initialNow: 1760002400000 });
    assert.equal(normal.els.syncNickEl.hasListener('keydown'), false, '通常版は keydown リスナーを付けない（<form> の submit で受ける）');
    assert.equal(normal.els.btnAuthSubmit.hasListener('click'), false, '通常版は click 直接リスナーを付けない（二重発火防止）');
    assert.equal(normal.preventSilentCalls.length, 0, '通常版では preventSilentAccess を呼ばない');
    assert.equal(normal.els.syncNickEl.getAttribute('readonly'), undefined, '通常版は readonly を付与しない');
    assert.equal(normal.els.syncPinEl.getAttribute('readonly'), undefined);

    normal.api.setAuthMode('register');
    normal.els.syncNickEl.value = 'normal_form_user';
    normal.els.syncPinEl.value = '2468';
    await normal.api.submitAuth();
    await new Promise((r) => setTimeout(r, 40));
    assert.equal(normal.store.learner.nickname, 'normal_form_user');
    assert.equal(normal.credentialStoreCalls.length, 1, '通常版は認証成功時に資格情報ストアへ保存する');
    assert.deepEqual(normal.credentialStoreCalls[0], { id: 'normal_form_user', password: '2468', name: 'normal_form_user' });
    assert.equal(normal.storage.has('app19_state_v1'), true, '通常版は localStorage へ保存する');
  } finally {
    await mock.close();
  }
});

test('フェーズ8 共有端末: preventSilentAccess の reject は安全に握りつぶされる', async () => {
  const dev = createDeviceHarness('http://127.0.0.1:1', {
    initialNow: 1760002500000,
    isShared: true,
    preventSilentReject: true,
    fetch: async () => { throw new Error('offline'); },
  });
  assert.ok(dev.preventSilentCalls.length >= 1);
  await new Promise((r) => setTimeout(r, 30));
  dev.api.handleLogout();
  await new Promise((r) => setTimeout(r, 30));
  assert.ok(dev.preventSilentCalls.length >= 2, 'ログアウト時も呼ばれる');
});

test('フェーズ11 prefs 正規化・Last-Write-Wins マージの純粋関数', () => {
  const dev = createDeviceHarness('http://127.0.0.1:1', {
    initialNow: 1760002600000,
    fetch: async () => { throw new Error('offline'); },
  });

  // 1. normalizePrefs: 正常値をそのまま保持（13キー）
  assert.deepEqual(
    JSON.parse(JSON.stringify(dev.api.normalizePrefs({
      grade: 'pre1', mode: 'pos', weakScope: 'pre2', lastGradeMode: 'test',
      part: 7, pos: 'adv', count: 20, hintEnabled: false,
      simpleMode: false, lowercaseMode: false, muted: true, idleViewMode: 3,
      posTier: 'extra',
    }))),
    {
      grade: 'pre1', mode: 'pos', weakScope: 'pre2', lastGradeMode: 'test',
      part: 7, pos: 'adv', count: 20, hintEnabled: false,
      simpleMode: false, lowercaseMode: false, muted: true, idleViewMode: 3,
      posTier: 'extra',
    },
  );

  // 2. normalizePrefs: 不正・欠損・型違いは既定値（★1 おまかせ＋新キー既定値）へフォールバック
  assert.deepEqual(
    JSON.parse(JSON.stringify(dev.api.normalizePrefs({
      grade: 'zzz', mode: 'evil', weakScope: 'xxx', lastGradeMode: 'yyy',
      part: 9999, pos: 'pron', count: 77, hintEnabled: 'yes',
      idleViewMode: 99, posTier: 'unknown',
    }))),
    {
      grade: '5', mode: 'normal', weakScope: 'all', lastGradeMode: 'normal',
      part: 500, pos: 'noun', count: 10, hintEnabled: true,
      simpleMode: true, lowercaseMode: true, muted: false, idleViewMode: 4,
      posTier: 'core',
    },
  );
  assert.deepEqual(
    JSON.parse(JSON.stringify(dev.api.normalizePrefs({ part: -9, count: 10, idleViewMode: -2 }))),
    {
      grade: '5', mode: 'normal', weakScope: 'all', lastGradeMode: 'normal',
      part: 0, pos: 'noun', count: 10, hintEnabled: true,
      simpleMode: true, lowercaseMode: true, muted: false, idleViewMode: 0,
      posTier: 'core',
    },
  );
  assert.equal(dev.api.normalizePrefs(null), null);
  assert.equal(dev.api.normalizePrefs('str'), null);
  assert.equal(dev.api.normalizePrefs([1, 2]), null);

  // 3. mergePrefsFromServer: サーバーが新しければ採用（local=0・server>0 を含む）
  const localPrefs = { grade: '5', mode: 'normal', weakScope: 'all', lastGradeMode: 'normal', part: 0, pos: 'noun', count: 10, hintEnabled: true };
  const serverPrefs = { grade: '3', mode: 'pos', weakScope: 'all', lastGradeMode: 'normal', part: 2, pos: 'verb', count: 20, hintEnabled: true };
  const adopt = dev.api.mergePrefsFromServer(localPrefs, 0, serverPrefs, 500);
  assert.equal(adopt.adopted, true);
  assert.equal(adopt.prefsUpdatedAt, 500);
  assert.equal(adopt.prefs.grade, '3');
  assert.equal(adopt.prefs.part, 2);

  // 4. 同時刻・古いサーバー値は採用しない
  const equal = dev.api.mergePrefsFromServer(localPrefs, 500, serverPrefs, 500);
  assert.equal(equal.adopted, false);
  assert.equal(equal.prefs.grade, '5');
  assert.equal(equal.prefsUpdatedAt, 500);
  const older = dev.api.mergePrefsFromServer(localPrefs, 900, serverPrefs, 500);
  assert.equal(older.adopted, false);
  assert.equal(older.prefsUpdatedAt, 900);

  // 5. サーバーが未保存（null / 0）ならローカル維持
  const noServer = dev.api.mergePrefsFromServer(localPrefs, 0, null, 0);
  assert.equal(noServer.adopted, false);
  assert.equal(noServer.prefs.grade, '5');
  const zeroServer = dev.api.mergePrefsFromServer(localPrefs, 0, serverPrefs, 0);
  assert.equal(zeroServer.adopted, false, 'prefsUpdatedAt=0 のサーバー値は採用しない');
});

test('フェーズ11 コース選択のクラウド同期: 通常端末は選択コースを保存し別端末が復元・LWW で古い更新は拒否される', async () => {
  const mock = createMockApp19Server();
  const baseUrl = await mock.listen();
  try {
    // 端末A: 新規登録 → コースを確定（★3 P2・20問）→ course_change 同期で保存
    const devA = createDeviceHarness(baseUrl, { initialNow: 1760003000000 });
    devA.api.setAuthMode('register');
    devA.els.syncNickEl.value = 'prefs_user';
    devA.els.syncPinEl.value = '1234';
    await devA.api.submitAuth();
    assert.equal(devA.store.learner.nickname, 'prefs_user');

    devA.advanceTime(5000);
    const courseAt = devA.getNow();
    devA.store.prefs = {
      grade: '3', mode: 'normal', weakScope: 'all', lastGradeMode: 'normal',
      part: 2, pos: 'noun', count: 20, hintEnabled: true,
    };
    devA.store.prefsUpdatedAt = courseAt;
    const resA = await devA.api.syncWithServer({ reason: 'course_change', force: true });
    assert.equal(resA.ok, true);
    const lastSyncBody = mock.requests.filter((r) => r.endpoint === 'sync.php').pop().body;
    assert.deepEqual(lastSyncBody.prefs, devA.store.prefs, 'sync ペイロードに prefs が含まれること');
    assert.equal(lastSyncBody.prefsUpdatedAt, courseAt, 'sync ペイロードに prefsUpdatedAt が含まれること');
    assert.equal(resA.prefsAdopted, false, '自分の新しい prefs がサーバー値で上書きされないこと');
    assert.equal(devA.store.prefs.part, 2);

    // 端末B: 同じ学習者でログイン → auth 同期でサーバーの保存コースを受信して反映
    const devB = createDeviceHarness(baseUrl, { initialNow: 1760003200000 });
    assert.equal(devB.store.prefs.part, 0, '初回デフォルトはおまかせ（part: 0）');
    assert.equal(devB.store.prefsUpdatedAt, 0);
    devB.api.setAuthMode('login');
    devB.els.syncNickEl.value = 'prefs_user';
    devB.els.syncPinEl.value = '1234';
    await devB.api.submitAuth();
    assert.equal(devB.store.prefs.grade, '3', '別端末で保存コースの級が復元されること');
    assert.equal(devB.store.prefs.part, 2, '別端末で保存コースのパートが復元されること');
    assert.equal(devB.store.prefs.count, 20);
    assert.equal(devB.store.prefsUpdatedAt, courseAt, 'prefsUpdatedAt もサーバー値へ揃うこと');
    const persisted = JSON.parse(devB.storage.get('app19_state_v1'));
    assert.equal(persisted.prefs.part, 2, 'localStorage にも復元結果が保存されること');
    assert.equal(persisted.prefsUpdatedAt, courseAt, 'localStorage へ prefsUpdatedAt を保存すること');

    // 端末B: 古い prefsUpdatedAt での上書きは拒否され、サーバー側の新しい値が返って維持される
    devB.store.prefs = {
      grade: '2', mode: 'normal', weakScope: 'all', lastGradeMode: 'normal',
      part: 1, pos: 'noun', count: 10, hintEnabled: true,
    };
    devB.store.prefsUpdatedAt = 1000;
    const stale = await devB.api.syncWithServer({ reason: 'course_change', force: true });
    assert.equal(stale.ok, true);
    assert.equal(stale.prefs.grade, '3', '古い prefsUpdatedAt ではサーバーが上書きされないこと');
    assert.equal(stale.prefsAdopted, true, 'サーバーが新しいためクライアント側はサーバー値を採用すること');
    assert.equal(devB.store.prefs.grade, '3');
    assert.equal(devB.store.prefs.part, 2);
    assert.equal(devB.store.prefsUpdatedAt, courseAt);

    // 端末B: 新しい時刻でコースを再確定 → LWW でサーバー更新が勝つ
    devB.setNow(courseAt + 20000);
    devB.store.prefs = {
      grade: 'pre1', mode: 'pos', weakScope: 'all', lastGradeMode: 'normal',
      part: 0, pos: 'adj', count: 10, hintEnabled: false,
    };
    devB.store.prefsUpdatedAt = devB.getNow();
    const win = await devB.api.syncWithServer({ reason: 'course_change', force: true });
    assert.equal(win.ok, true);
    assert.equal(win.prefsAdopted, false);
    assert.equal(win.prefs.grade, 'pre1');
    assert.equal(win.prefs.pos, 'adj');
    assert.equal(win.prefs.part, 0);
    assert.equal(win.prefsUpdatedAt, devB.getNow());

    // 端末C: 後からログインすると最新の保存コース（★6 形容詞）が復元される
    const devC = createDeviceHarness(baseUrl, { initialNow: 1760003400000 });
    devC.api.setAuthMode('login');
    devC.els.syncNickEl.value = 'prefs_user';
    devC.els.syncPinEl.value = '1234';
    await devC.api.submitAuth();
    assert.equal(devC.store.prefs.grade, 'pre1');
    assert.equal(devC.store.prefs.mode, 'pos');
    assert.equal(devC.store.prefs.pos, 'adj');
    assert.equal(devC.store.prefs.hintEnabled, false);
  } finally {
    await mock.close();
  }
});

test('フェーズ11 共有端末: ログイン中は本人のクラウド保存コースを取得・変更を保存し、ログアウトで初期値へ完全リセット（localStorage 不使用）', async () => {
  const mock = createMockApp19Server();
  const baseUrl = await mock.listen();
  try {
    // 1. 通常端末で学習者を登録し、保存コース（★2 動詞・20問）を作っておく
    const seed = createDeviceHarness(baseUrl, { initialNow: 1760004000000 });
    seed.api.setAuthMode('register');
    seed.els.syncNickEl.value = 'shared_user';
    seed.els.syncPinEl.value = '1357';
    await seed.api.submitAuth();
    const seedAt = seed.getNow();
    seed.store.prefs = {
      grade: '4', mode: 'pos', weakScope: 'all', lastGradeMode: 'normal',
      part: 0, pos: 'verb', count: 20, hintEnabled: true,
    };
    seed.store.prefsUpdatedAt = seedAt;
    const seedRes = await seed.api.syncWithServer({ reason: 'course_change', force: true });
    assert.equal(seedRes.ok, true);
    assert.equal(seedRes.prefs.grade, '4');

    // 2. 共有端末: 初期はおまかせ・prefsUpdatedAt=0・localStorage 空
    const shared = createDeviceHarness(baseUrl, { initialNow: 1760004200000, isShared: true });
    assert.equal(shared.store.prefs.part, 0);
    assert.equal(shared.store.prefsUpdatedAt, 0);
    assert.equal(shared.storage.size, 0, '共有端末は localStorage を読み書きしない');

    // 3. ログイン直後の auth 同期で、ローカル prefsUpdatedAt=0 のためサーバー保存コースを安全に受信
    shared.api.setAuthMode('login');
    shared.els.syncNickEl.value = 'shared_user';
    shared.els.syncPinEl.value = '1357';
    await shared.api.submitAuth();
    assert.equal(shared.store.learner.nickname, 'shared_user');
    assert.equal(shared.store.prefs.grade, '4', '共有端末でもログイン中は本人の保存コースを読み込む');
    assert.equal(shared.store.prefs.mode, 'pos');
    assert.equal(shared.store.prefs.pos, 'verb');
    assert.equal(shared.store.prefs.count, 20);
    assert.equal(shared.store.prefsUpdatedAt, seedAt);

    // 4. 共有端末でコース変更 → course_change 同期でクラウド保存される
    shared.advanceTime(30000);
    const changeAt = shared.getNow();
    shared.store.prefs = {
      grade: '2', mode: 'normal', weakScope: 'all', lastGradeMode: 'normal',
      part: 1, pos: 'noun', count: 10, hintEnabled: true,
    };
    shared.store.prefsUpdatedAt = changeAt;
    const changed = await shared.api.syncWithServer({ reason: 'course_change', force: true });
    assert.equal(changed.ok, true);
    assert.equal(changed.prefs.grade, '2');
    assert.equal(changed.prefs.part, 1);
    assert.equal(changed.prefsUpdatedAt, changeAt);

    // 5. 交代／ログアウト: 端末ローカルは defaultPrefs（13キー・part: 0）・prefsUpdatedAt=0 へ完全リセット
    shared.api.handleLogout();
    assert.equal(shared.store.learner, null);
    assert.deepEqual(JSON.parse(JSON.stringify(shared.store.prefs)), {
      grade: '5', mode: 'normal', weakScope: 'all', lastGradeMode: 'normal',
      part: 0, pos: 'noun', count: 10, hintEnabled: true,
      simpleMode: true, lowercaseMode: true, muted: false, idleViewMode: 0,
      posTier: 'core',
    });
    assert.equal(shared.store.prefsUpdatedAt, 0, 'ログアウト後は prefsUpdatedAt=0（次の利用者の保存コースを上書きしない）');
    assert.equal(shared.storage.size, 0, '共有端末はログアウトでも localStorage へ書かない');
    assert.ok(shared.modeCalls.some((c) => c.kind === 'simple' && c.v === true));
    assert.ok(shared.modeCalls.some((c) => c.kind === 'lower' && c.v === true));

    // 6. 交代後の再ログイン: ローカル prefsUpdatedAt=0 なので再びクラウドの最新コース（★5 P1）を受け取れる
    shared.setNow(changeAt + 60000);
    shared.api.setAuthMode('login');
    shared.els.syncNickEl.value = 'shared_user';
    shared.els.syncPinEl.value = '1357';
    await shared.api.submitAuth();
    assert.equal(shared.store.prefs.grade, '2');
    assert.equal(shared.store.prefs.part, 1);
    assert.equal(shared.store.prefsUpdatedAt, changeAt);
    assert.equal(shared.storage.size, 0, 'ログイン後も共有端末は localStorage を使わない');
  } finally {
    await mock.close();
  }
});

test('フェーズ14 ユーザー設定12キー: normalizePrefs(fallback) / prefsEqual / サーバー採用反映（URL明示優先含む）', () => {
  const dev = createDeviceHarness('http://127.0.0.1:1', {
    initialNow: 1760005000000,
    fetch: async () => { throw new Error('offline'); },
  });

  // 1. defaultPrefs は 13 キーを返す
  const def = JSON.parse(JSON.stringify(dev.api.defaultPrefs()));
  assert.deepEqual(def, {
    grade: '5', mode: 'normal', weakScope: 'all', lastGradeMode: 'normal',
    part: 0, pos: 'noun', count: 10, hintEnabled: true,
    simpleMode: true, lowercaseMode: true, muted: false, idleViewMode: 0,
    posTier: 'core',
  });

  // 2. normalizePrefs の fallback 補完（旧8/12キーサーバー応答でもローカルの新キーを維持）
  const localFb = Object.assign({}, def, { simpleMode: false, lowercaseMode: false, muted: true, idleViewMode: 2, posTier: 'extra' });
  const fromLegacy = JSON.parse(JSON.stringify(dev.api.normalizePrefs({ grade: '3', part: 4 }, localFb)));
  assert.equal(fromLegacy.grade, '3');
  assert.equal(fromLegacy.part, 4);
  assert.equal(fromLegacy.simpleMode, false);
  assert.equal(fromLegacy.lowercaseMode, false);
  assert.equal(fromLegacy.muted, true);
  assert.equal(fromLegacy.idleViewMode, 2);
  assert.equal(fromLegacy.posTier, 'extra');

  // 3. prefsEqual は新キーの差分も検知する
  assert.equal(dev.api.prefsEqual(def, Object.assign({}, def)), true);
  assert.equal(dev.api.prefsEqual(def, Object.assign({}, def, { simpleMode: false })), false);
  assert.equal(dev.api.prefsEqual(def, Object.assign({}, def, { lowercaseMode: false })), false);
  assert.equal(dev.api.prefsEqual(def, Object.assign({}, def, { muted: true })), false);
  assert.equal(dev.api.prefsEqual(def, Object.assign({}, def, { idleViewMode: 2 })), false);
  assert.equal(dev.api.prefsEqual(def, Object.assign({}, def, { posTier: 'extra' })), false);

  // 4. applyServerPrefs: 通常起動時は新 4 キーすべてを UI/WASM/audio へ skipSync: true で反映
  dev.modeCalls.length = 0;
  dev.audioMuteCalls.length = 0;
  dev.idleViewCalls.length = 0;
  const adopted = dev.api.applyServerPrefs({
    grade: '4', mode: 'normal', weakScope: 'all', lastGradeMode: 'normal',
    part: 1, pos: 'noun', count: 10, hintEnabled: true,
    simpleMode: false, lowercaseMode: false, muted: true, idleViewMode: 3,
  }, 1760005001000);
  assert.equal(adopted, true);
  assert.deepEqual(dev.modeCalls, [
    { kind: 'simple', v: false, p: { persist: true, skipSync: true } },
    { kind: 'lower', v: false, p: { persist: true, skipSync: true } },
  ]);
  assert.deepEqual(dev.audioMuteCalls, [{ v: true, opts: { skipSync: true } }]);
  assert.deepEqual(dev.idleViewCalls, [{ v: 3, opts: { skipSync: true, skipCameraGuard: true } }]);

  // 5. URL 明示指定（?simple= / ?lower= / ?view=）がある項目はサーバー採用時でも上書きしない
  const devUrl = createDeviceHarness('http://127.0.0.1:1', {
    initialNow: 1760005000000,
    hasExplicitUrlSimple: true,
    hasExplicitUrlLower: true,
    hasExplicitUrlView: true,
    fetch: async () => { throw new Error('offline'); },
  });
  devUrl.api.applyServerPrefs({
    grade: '2', simpleMode: false, lowercaseMode: false, muted: true, idleViewMode: 4,
  }, 1760005002000);
  assert.equal(devUrl.modeCalls.length, 0, 'URL明示の simple/lower は上書きしない');
  assert.equal(devUrl.idleViewCalls.length, 0, 'URL明示の view は上書きしない');
  assert.deepEqual(devUrl.audioMuteCalls, [{ v: true, opts: { skipSync: true } }], 'URL未指定の muted は反映される');
});

test('フェーズ14 ヘッダー設定変更の自動同期（800msデバウンス）・未ログイン非送信・別端末復元・共有端末隔離', async () => {
  const mock = createMockApp19Server();
  const baseUrl = await mock.listen();
  try {
    // 1. 未ログイン時は commitUserPrefChange でローカル更新しても prefsUpdatedAt=0 固定・サーバー送信しない
    const guest = createDeviceHarness(baseUrl, { initialNow: 1760006000000 });
    const reqBeforeGuest = mock.requests.length;
    const chGuest = guest.api.commitUserPrefChange({ simpleMode: false, muted: true });
    assert.equal(chGuest, true);
    assert.equal(guest.store.prefs.simpleMode, false);
    assert.equal(guest.store.prefs.muted, true);
    assert.equal(guest.store.prefsUpdatedAt, 0, '未ログイン時は prefsUpdatedAt を 0 固定（ログイン時にクラウド ★ を上書きしない）');
    await new Promise((r) => setTimeout(r, 900));
    assert.equal(mock.requests.length, reqBeforeGuest, '未ログイン時は同期送信しない');

    // 2. ログイン中の端末Aで連続操作 → 800ms デバウンスで 1 回に集約されてサーバーへ保存される
    const devA = createDeviceHarness(baseUrl, { initialNow: 1760006100000 });
    devA.api.setAuthMode('register');
    devA.els.syncNickEl.value = 'ui_prefs_user';
    devA.els.syncPinEl.value = '1234';
    await devA.api.submitAuth();
    const syncCountAfterAuth = mock.requests.filter((r) => r.endpoint === 'sync.php').length;

    devA.advanceTime(1000);
    assert.equal(devA.api.commitUserPrefChange({ simpleMode: false }), true);
    devA.advanceTime(100);
    assert.equal(devA.api.commitUserPrefChange({ lowercaseMode: false }), true);
    devA.advanceTime(100);
    assert.equal(devA.api.commitUserPrefChange({ muted: true, idleViewMode: 2 }), true);
    // 値が変わらない呼び出しは false で時刻も進めない
    const tsBeforeNoop = devA.store.prefsUpdatedAt;
    devA.advanceTime(100);
    assert.equal(devA.api.commitUserPrefChange({ muted: true, idleViewMode: 2 }), false);
    assert.equal(devA.store.prefsUpdatedAt, tsBeforeNoop);

    // 800ms デバウンス完了を待機 → 1 回だけ sync.php が呼ばれ 4 項目すべて保存される
    await waitUntil(() => mock.requests.filter((r) => r.endpoint === 'sync.php').length > syncCountAfterAuth, 2500);
    await new Promise((r) => setTimeout(r, 80));
    assert.equal(mock.requests.filter((r) => r.endpoint === 'sync.php').length, syncCountAfterAuth + 1, '連続操作はデバウンスで1回に集約');
    const saved = mock.learners.get('ui_prefs_user').prefs;
    assert.equal(saved.simpleMode, false);
    assert.equal(saved.lowercaseMode, false);
    assert.equal(saved.muted, true);
    assert.equal(saved.idleViewMode, 2);

    // 3. 端末B（別端末）でログイン → 新 4 項目も含め即復元＆UI 反映される
    const devB = createDeviceHarness(baseUrl, { initialNow: 1760006200000 });
    devB.api.setAuthMode('login');
    devB.els.syncNickEl.value = 'ui_prefs_user';
    devB.els.syncPinEl.value = '1234';
    await devB.api.submitAuth();
    assert.equal(devB.store.prefs.simpleMode, false);
    assert.equal(devB.store.prefs.lowercaseMode, false);
    assert.equal(devB.store.prefs.muted, true);
    assert.equal(devB.store.prefs.idleViewMode, 2);
    assert.ok(devB.audioMuteCalls.some((c) => c.v === true && c.opts && c.opts.skipSync === true));
    assert.ok(devB.idleViewCalls.some((c) => c.v === 2 && c.opts && c.opts.skipSync === true));

    // 4. 共有端末（?shared=1）では設定変更＆デバウンス同期後も localStorage へ一切書かず、ログアウトで全リセットされる
    const shared = createDeviceHarness(baseUrl, { initialNow: 1760006300000, isShared: true });
    shared.api.setAuthMode('login');
    shared.els.syncNickEl.value = 'ui_prefs_user';
    shared.els.syncPinEl.value = '1234';
    await shared.api.submitAuth();
    assert.equal(shared.store.prefs.muted, true);
    assert.equal(shared.storage.size, 0, '共有端末はログイン・サーバー復元後も localStorage 不使用');

    shared.advanceTime(5000);
    const syncBeforeSharedChange = mock.requests.filter((r) => r.endpoint === 'sync.php').length;
    shared.api.commitUserPrefChange({ muted: false, idleViewMode: 4 });
    assert.equal(shared.storage.size, 0, '共有端末は設定変更時も localStorage へ書かない');
    await waitUntil(() => mock.requests.filter((r) => r.endpoint === 'sync.php').length > syncBeforeSharedChange, 2500);
    assert.equal(mock.learners.get('ui_prefs_user').prefs.muted, false);
    assert.equal(mock.learners.get('ui_prefs_user').prefs.idleViewMode, 4);

    shared.audioMuteCalls.length = 0;
    shared.idleViewCalls.length = 0;
    shared.api.handleLogout();
    assert.equal(shared.store.prefs.simpleMode, true);
    assert.equal(shared.store.prefs.lowercaseMode, true);
    assert.equal(shared.store.prefs.muted, false);
    assert.equal(shared.store.prefs.idleViewMode, 0);
    assert.deepEqual(shared.audioMuteCalls, [{ v: false, opts: { skipSync: true } }]);
    assert.deepEqual(shared.idleViewCalls, [{ v: 0, opts: { skipSync: true, skipCameraGuard: true } }]);
    assert.equal(shared.storage.size, 0, '共有端末はログアウト後も localStorage 不使用');
  } finally {
    await mock.close();
  }
});

test('フェーズ15 ★レベル同期修正: course_change の force 送信（8秒クールダウン・in-flight 重複でもドロップされない）', async () => {
  const mock = createMockApp19Server();
  const baseUrl = await mock.listen();
  try {
    const dev = createDeviceHarness(baseUrl, { initialNow: 1760007000000 });
    dev.api.setAuthMode('register');
    dev.els.syncNickEl.value = 'grade_force_user';
    dev.els.syncPinEl.value = '2468';
    await dev.api.submitAuth();

    // 1. シート開封直後（reason:'course' から 1 秒以内＝8 秒クールダウン中）でも course_change は強制送信される
    dev.advanceTime(10000);
    const openRes = await dev.api.syncWithServer({ reason: 'course' });
    assert.equal(openRes.ok, true);
    assert.notEqual(openRes.skipped, true);

    dev.advanceTime(500); // クールダウン内（500ms < 8000ms）
    const reqBefore = mock.requests.filter((r) => r.endpoint === 'sync.php').length;
    dev.store.prefs.grade = '3';
    dev.store.prefsUpdatedAt = 1760007010500;
    const ccRes = await dev.api.syncWithServer({ reason: 'course_change' });
    assert.equal(ccRes.ok, true);
    assert.notEqual(ccRes.skipped, true, 'course_change は 8 秒クールダウンでスキップされない');
    assert.equal(mock.requests.filter((r) => r.endpoint === 'sync.php').length, reqBefore + 1);
    assert.equal(mock.learners.get('grade_force_user').prefs.grade, '3');

    // 2. in-flight 通信中に course_change が来たら旧リクエストへ相乗りせず追送される
    dev.advanceTime(10000);
    let releaseFirstSync;
    mock.hooks.onSyncBeforeRespond = async () => {
      mock.hooks.onSyncBeforeRespond = null;
      await new Promise((r) => { releaseFirstSync = r; });
    };
    const pOpen = dev.api.syncWithServer({ reason: 'course', force: true });
    await waitUntil(() => typeof releaseFirstSync === 'function', 1000);

    // 通信中にユーザーが ★5（grade:'2'）へ変更
    dev.advanceTime(200);
    dev.store.prefs.grade = '2';
    dev.store.prefsUpdatedAt = 1760007020700;
    const pChange = dev.api.syncWithServer({ reason: 'course_change' });
    releaseFirstSync();
    const [rOpen, rChange] = await Promise.all([pOpen, pChange]);
    assert.equal(rOpen.ok, true);
    assert.equal(rChange.ok, true);
    assert.equal(mock.learners.get('grade_force_user').prefs.grade, '2', 'in-flight 中の course_change も追送で確実に保存される');
  } finally {
    await mock.close();
  }
});

test('フェーズ15 ★レベル同期修正: シート開いたままログイン時の draftCourse 同期・未ログイン操作後のクラウド ★ 保護・通常端末ログアウト＆別ユーザー切替リセット', async () => {
  const mock = createMockApp19Server();
  const baseUrl = await mock.listen();
  try {
    // 事前準備：端末A でユーザーA が ★3（grade:'3'）、ユーザーB が ★2（grade:'4'）をクラウド保存
    const seedA = createDeviceHarness(baseUrl, { initialNow: 1760008000000 });
    seedA.api.setAuthMode('register');
    seedA.els.syncNickEl.value = 'star_user_a';
    seedA.els.syncPinEl.value = '1111';
    await seedA.api.submitAuth();
    seedA.advanceTime(1000);
    seedA.api.commitUserPrefChange({ grade: '3', part: 5 }, { reason: 'course_change', skipSync: true });
    await seedA.api.syncWithServer({ reason: 'course_change' });
    assert.equal(mock.learners.get('star_user_a').prefs.grade, '3');

    const seedB = createDeviceHarness(baseUrl, { initialNow: 1760008002000 });
    seedB.api.setAuthMode('register');
    seedB.els.syncNickEl.value = 'star_user_b';
    seedB.els.syncPinEl.value = '2222';
    await seedB.api.submitAuth();
    seedB.advanceTime(1000);
    seedB.api.commitUserPrefChange({ grade: '4', part: 2 }, { reason: 'course_change', skipSync: true });
    await seedB.api.syncWithServer({ reason: 'course_change' });
    assert.equal(mock.learners.get('star_user_b').prefs.grade, '4');

    // 1. 通常端末で未ログインのまま設定操作（ヘッダー＆コース選択）→ prefsUpdatedAt === 0 固定
    //    さらにコースシートを開いたまま（draftCourse.grade='5'）でユーザーA ログイン → クラウド ★3 が破壊されず draftCourse も同期される
    const dev = createDeviceHarness(baseUrl, { initialNow: 1760009000000 });
    dev.els.sheetCourse.classList.add('open');
    dev.api.commitUserPrefChange({ simpleMode: false, muted: true });
    assert.equal(dev.store.prefsUpdatedAt, 0, '未ログイン操作では prefsUpdatedAt を進めない');
    dev.draftCourse.grade = '5';
    dev.renderCounts.course = 0;

    dev.api.setAuthMode('login');
    dev.els.syncNickEl.value = 'star_user_a';
    dev.els.syncPinEl.value = '1111';
    await dev.api.submitAuth();
    assert.equal(dev.store.prefs.grade, '3', '未ログイン操作でクラウドの ★3 が上書き破壊されない');
    assert.equal(dev.quiz.grade, '3');
    assert.equal(dev.draftCourse.grade, '3', 'シートを開いたままログインしても draftCourse が ★3 へ同期される');
    assert.ok(dev.renderCounts.course > 0, '開いているコースシートが再描画される');
    assert.equal(mock.learners.get('star_user_a').prefs.grade, '3', 'サーバー側 ★3 も無傷');

    // 2. 通常端末でログアウト → prefsUpdatedAt === 0 リセット＆ draftCourse 同期
    dev.api.handleLogout();
    assert.equal(dev.store.learner, null);
    assert.equal(dev.store.prefsUpdatedAt, 0, '非共有端末でもログアウト時に prefsUpdatedAt=0 へリセット');

    // 3. 直後に別ユーザーB でログイン → 前ユーザーA の設定で上書きせずユーザーB のクラウド ★2 を復元
    dev.advanceTime(5000);
    dev.api.setAuthMode('login');
    dev.els.syncNickEl.value = 'star_user_b';
    dev.els.syncPinEl.value = '2222';
    await dev.api.submitAuth();
    assert.equal(dev.store.prefs.grade, '4', '別ユーザーB のクラウド ★2 が復元される');
    assert.equal(dev.draftCourse.grade, '4');
    assert.equal(mock.learners.get('star_user_b').prefs.grade, '4', 'ユーザーB のクラウド ★2 が保護される');

    // 4. ログアウト後に新規ユーザーC（サーバー prefs=null）を登録 → 前ユーザーB の ★2 が混入せず defaultPrefs（★1）へ初期化
    dev.api.handleLogout();
    dev.advanceTime(5000);
    dev.api.setAuthMode('register');
    dev.els.syncNickEl.value = 'star_user_c';
    dev.els.syncPinEl.value = '3333';
    await dev.api.submitAuth();
    assert.equal(dev.store.prefs.grade, '5', '新規ユーザーC は初期値 ★1 から開始する（前ユーザーB の ★2 が混入しない）');
    assert.equal(dev.store.prefs.part, 0);
    assert.equal(dev.store.prefsUpdatedAt, 0);
    assert.equal(dev.draftCourse.grade, '5');

    // 5. 練習中（isPracticing=true）に applyServerPrefs が届いても練習中 quiz は維持しつつ store.prefs / draftCourse は更新され、終了時の再整合で quiz へ反映される
    dev.setPracticing(true);
    dev.quiz.grade = '5';
    const adoptedDuringPractice = dev.api.applyServerPrefs({
      grade: '2', mode: 'normal', part: 3, pos: 'verb', count: 20, hintEnabled: false,
    }, 1760010000000);
    assert.equal(adoptedDuringPractice, true);
    assert.equal(dev.store.prefs.grade, '2');
    assert.equal(dev.draftCourse.grade, '2');
    assert.equal(dev.quiz.grade, '5', '練習中の quiz は即座に壊さない');
    dev.setPracticing(false);
    dev.api.applyPrefsToQuizFromStore();
    assert.equal(dev.quiz.grade, '2', '練習終了後の再整合で store.prefs の ★5 が quiz へ反映される');
    assert.equal(dev.quiz.part, 3);
    assert.equal(dev.quiz.pos, 'verb');
  } finally {
    await mock.close();
  }
});

test('フェーズ15 静的契約: コースシート即時反映・ヒントchange・stopPractice再整合・検索pos正規化・未ログイン巻き戻り防止', () => {
  for (const html of [TEMPLATE_HTML, BUILT_HTML]) {
    // 1. syncWithServer の force 対象に course_change と omakase_cycle が含まれる
    assert.match(html, /const force = !!\(o\.force \|\| session \|\| reason === 'prefs_change' \|\| reason === 'course_change' \|\| reason === 'omakase_cycle'\);/);
    // 2. syncDraftCourseFromStore / commitDraftCourseChange が定義され、全シート操作とヒント change で呼ばれる
    assert.match(html, /function syncDraftCourseFromStore\(\) \{/);
    assert.match(html, /function commitDraftCourseChange\(\) \{[\s\S]*?commitUserPrefChange\([\s\S]*?reason: 'course_change'[\s\S]*?applyPrefsToQuizFromStore\(\);[\s\S]*?syncCornerCourseLabel\(\);/);
    assert.match(html, /if \(btn\.dataset\.guideGrade\) \{[\s\S]*?commitDraftCourseChange\(\);/);
    assert.match(html, /if \(btn\.dataset\.grade\) \{[\s\S]*?commitDraftCourseChange\(\);/);
    assert.match(html, /if \(btn\.dataset\.topWeak\) \{[\s\S]*?commitDraftCourseChange\(\);/);
    assert.match(html, /if \(btn\.dataset\.weakScope\) \{[\s\S]*?commitDraftCourseChange\(\);/);
    assert.match(html, /if \(btn\.dataset\.mode\) \{[\s\S]*?commitDraftCourseChange\(\);/);
    assert.match(html, /if \(btn\.dataset\.count\) \{[\s\S]*?commitDraftCourseChange\(\);/);
    assert.match(html, /if \(btn\.dataset\.part !== undefined\) \{[\s\S]*?commitDraftCourseChange\(\);/);
    assert.match(html, /if \(btn\.dataset\.pos\) \{[\s\S]*?commitDraftCourseChange\(\);/);
    assert.match(html, /chkHintEnable\?\.addEventListener\('change', \(\) => \{[\s\S]*?draftCourse\.hintEnabled = !!chkHintEnable\.checked;[\s\S]*?commitDraftCourseChange\(\);/);
    // 3. applyServerPrefs / handleLogout で syncDraftCourseFromStore() を呼ぶ
    assert.match(html, /if \(typeof syncDraftCourseFromStore === 'function'\) syncDraftCourseFromStore\(\);\s*\n\s*if \(typeof saveStore === 'function'\) saveStore\(\);/);
    // 4. stopPractice() で store.prefs ⇔ quiz・draftCourse・コーナーラベルを再整合する
    const stopBody = /function stopPractice\(\) \{([\s\S]*?)\n  \}/.exec(html);
    assert.ok(stopBody, 'stopPractice 定義');
    assert.match(stopBody[1], /applyPrefsToQuizFromStore\(\);/);
    assert.match(stopBody[1], /syncDraftCourseFromStore\(\);/);
    assert.match(stopBody[1], /syncCornerCourseLabel\(\);/);
    // 5. 検索結果「このパートで練習」が pos: 'all' を渡さず PREF_POS へ正規化する
    assert.doesNotMatch(html, /startPractice\(\{ grade: g, mode: 'normal', part, pos: 'all', count: 20 \}/);
    assert.match(html, /const safePos = PREF_POS\.includes\(String\(quiz\.pos\)\) \? String\(quiz\.pos\) : 'noun';\s*\n\s*closeAllSheets\(\);\s*\n\s*startPractice\(\{ grade: g, mode: 'normal', part, pos: safePos, count: 20 \}, false\);/);
  }
});

test('品詞別 posTier のクラウド往復同期と旧 12 キークライアント互換保持', async () => {
  const mock = createMockApp19Server();
  const baseUrl = await mock.listen();
  try {
    // 1. 端末A: 品詞別「発展（extra）」を保存 → 端末B でログインして復元
    const devA = createDeviceHarness(baseUrl, { initialNow: 1760012000000 });
    devA.api.setAuthMode('register');
    devA.els.syncNickEl.value = 'postier_user';
    devA.els.syncPinEl.value = '1234';
    await devA.api.submitAuth();

    devA.advanceTime(1000);
    assert.equal(devA.api.commitUserPrefChange({ grade: '3', mode: 'pos', pos: 'noun', posTier: 'extra' }, { reason: 'course_change', skipSync: true }), true);
    const saveRes = await devA.api.syncWithServer({ reason: 'course_change' });
    assert.equal(saveRes.ok, true);
    assert.equal(mock.learners.get('postier_user').prefs.posTier, 'extra');

    const devB = createDeviceHarness(baseUrl, { initialNow: 1760012010000 });
    devB.api.setAuthMode('login');
    devB.els.syncNickEl.value = 'postier_user';
    devB.els.syncPinEl.value = '1234';
    await devB.api.submitAuth();
    assert.equal(devB.store.prefs.mode, 'pos');
    assert.equal(devB.store.prefs.pos, 'noun');
    assert.equal(devB.store.prefs.posTier, 'extra', '別端末で posTier=extra が復元される');
    assert.equal(devB.quiz.posTier, 'extra', 'quiz へ posTier=extra が反映される');
    assert.equal(devB.draftCourse.posTier, 'extra', 'draftCourse へ posTier=extra が反映される');

    // 2. 旧 12 キークライアント（posTier 未送信）が新しい時刻で同期してもサーバー上の posTier=extra が保持される
    const legacyRes = await fetch(`${baseUrl}/sync.php`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        token: devB.store.learner.token,
        stats: {},
        sessions: [],
        prefs: {
          grade: '4', mode: 'pos', weakScope: 'all', lastGradeMode: 'pos',
          part: 0, pos: 'adj', count: 20, hintEnabled: true,
          simpleMode: true, lowercaseMode: true, muted: false, idleViewMode: 0,
        },
        prefsUpdatedAt: 1760012020000,
      }),
    });
    const legacyData = await legacyRes.json();
    assert.equal(legacyData.ok, true);
    assert.equal(legacyData.prefs.grade, '4');
    assert.equal(legacyData.prefs.pos, 'adj');
    assert.equal(legacyData.prefs.posTier, 'extra', '旧12キークライアント送信でも既存 posTier=extra が消えない');

    // 3. 共有端末でログアウトすると quiz.posTier / store.prefs.posTier も core にリセットされる
    const shared = createDeviceHarness(baseUrl, { initialNow: 1760012030000, isShared: true });
    shared.api.setAuthMode('login');
    shared.els.syncNickEl.value = 'postier_user';
    shared.els.syncPinEl.value = '1234';
    await shared.api.submitAuth();
    assert.equal(shared.store.prefs.posTier, 'extra');
    assert.equal(shared.quiz.posTier, 'extra');
    shared.api.handleLogout();
    assert.equal(shared.store.prefs.posTier, 'core');
    assert.equal(shared.quiz.posTier, 'core');
    assert.equal(shared.draftCourse.posTier, 'core');
  } finally {
    await mock.close();
  }
});

test('おまかせ 20 問周期のクラウド同期: record.php 即時送信・sync.php 級単位マージ・別ユーザー切替クリア・旧クライアント互換', async () => {
  const mock = createMockApp19Server();
  const baseUrl = await mock.listen();
  try {
    const devA = createDeviceHarness(baseUrl, { initialNow: 1760020000000 });
    devA.api.setAuthMode('register');
    devA.els.syncNickEl.value = 'omakase_user';
    devA.els.syncPinEl.value = '1234';
    await devA.api.submitAuth();

    // 1. record.php へ omakaseCycle を同時送信（追加 HTTP リクエストなし）
    const cycle5 = {
      grade: '5',
      wordIds: ['e5:w1:noun', 'e5:w2:noun', 'e5:w3:noun', 'e5:w4:noun'],
      cursor: 1,
      updatedAt: 1760020001000,
    };
    const reqBefore = mock.requests.length;
    const recRes = await devA.api.pushWordRecordAsync('e5:w1:noun', true, false, 1000, cycle5);
    assert.equal(recRes.ok, true);
    assert.equal(mock.requests.length, reqBefore + 1, 'record.php 1 リクエストのみで omakaseCycle を同時保存する');
    assert.equal(mock.requests[mock.requests.length - 1].endpoint, 'record.php');
    assert.equal(mock.requests[mock.requests.length - 1].body.omakaseCycle.cursor, 1);
    assert.equal(mock.learners.get('omakase_user').omakaseCycles['5'].cursor, 1);
    assert.equal(devA.store.omakaseCycles['5'].cursor, 1);

    // 2. 端末 B でログインすると sync.php 経由で grade 5 の続きが復元される
    const devB = createDeviceHarness(baseUrl, { initialNow: 1760020002000 });
    devB.api.setAuthMode('login');
    devB.els.syncNickEl.value = 'omakase_user';
    devB.els.syncPinEl.value = '1234';
    await devB.api.submitAuth();
    assert.equal(devB.store.omakaseCycles['5'].cursor, 1, '端末 B が grade 5 の cursor=1 を復元');
    assert.deepEqual(Array.from(devB.store.omakaseCycles['5'].wordIds), cycle5.wordIds);

    // 3. 級単位マージ（別級非衝突＆同級 LWW・同値時は cursor 大が勝つ）
    // 端末 A は grade 4 を進め、端末 B は grade 5 をさらに進める
    devA.store.omakaseCycles['4'] = {
      wordIds: ['e4:a:noun', 'e4:b:noun'],
      cursor: 1,
      updatedAt: 1760020005000,
    };
    await devA.api.syncWithServer({ reason: 'omakase_cycle' });
    devB.store.omakaseCycles['5'] = {
      wordIds: cycle5.wordIds.slice(),
      cursor: 3,
      updatedAt: 1760020006000,
    };
    await devB.api.syncWithServer({ reason: 'omakase_cycle' });
    // 端末 A が古い grade 5（updatedAt 古い）を持ったまま再同期しても grade 5 は 3 のまま・grade 4 も 1 のまま両立する
    devA.store.omakaseCycles['5'] = {
      wordIds: cycle5.wordIds.slice(),
      cursor: 2,
      updatedAt: 1760020004000,
    };
    const mergedResA = await devA.api.syncWithServer({ reason: 'manual', force: true });
    assert.equal(mergedResA.ok, true);
    assert.equal(devA.store.omakaseCycles['5'].cursor, 3, '同級 LWW で新しい端末 B が勝つ');
    assert.equal(devA.store.omakaseCycles['4'].cursor, 1, '別級 grade 4 は非衝突で保持される');

    // 同 updatedAt 時は cursor が大きい方が勝つ
    const tieMerged = devA.api.mergeOmakaseCyclesFromServer(
      { '5': { wordIds: ['e5:a:noun', 'e5:b:noun'], cursor: 1, updatedAt: 9000 } },
      { '5': { wordIds: ['e5:a:noun', 'e5:b:noun'], cursor: 2, updatedAt: 9000 } },
    );
    assert.equal(tieMerged['5'].cursor, 2, '同 updatedAt は cursor が大きい方を採用');

    // 4. 旧クライアント（omakaseCycles 未送信）で sync.php を呼んでもサーバー保持値が消えない
    const legacySyncRes = await fetch(`${baseUrl}/sync.php`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        token: devA.store.learner.token,
        stats: {},
        sessions: [],
      }),
    });
    const legacySyncData = await legacySyncRes.json();
    assert.equal(legacySyncData.ok, true);
    assert.equal(legacySyncData.omakaseCycles['5'].cursor, 3);
    assert.equal(legacySyncData.omakaseCycles['4'].cursor, 1);

    // 5. 別ユーザー切替とログアウトで omakaseCycles が完全クリアされる
    devA.api.setAuthMode('register');
    devA.els.syncNickEl.value = 'other_user';
    devA.els.syncPinEl.value = '5678';
    await devA.api.submitAuth();
    assert.deepEqual(JSON.parse(JSON.stringify(devA.store.omakaseCycles)), {}, '別ユーザー切替で omakaseCycles 完全クリア');

    devB.api.handleLogout();
    assert.deepEqual(JSON.parse(JSON.stringify(devB.store.omakaseCycles)), {}, 'handleLogout で omakaseCycles 完全クリア');
  } finally {
    await mock.close();
  }
});

