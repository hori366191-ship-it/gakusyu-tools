<?php
// app19 PHP + SQLite3 API オフライン結合テスト（一時DBで全エンドポイント＆苦手昇格ルールを自動検証）

declare(strict_types=1);

$tmpDb = sys_get_temp_dir() . '/app19_api_test_' . getmypid() . '.sqlite';
$tmpBackupDir = sys_get_temp_dir() . '/app19_api_backup_test_' . getmypid();
@unlink($tmpDb);
@unlink($tmpDb . '-wal');
@unlink($tmpDb . '-shm');
putenv('APP19_DB_PATH=' . $tmpDb);
putenv('APP19_TOKEN_SECRET=test-secret-key-app19-2026');

require_once __DIR__ . '/auth.php';
require_once __DIR__ . '/record.php';
require_once __DIR__ . '/sync.php';
require_once __DIR__ . '/admin/lib.php';

function assert_eq($actual, $expected, string $label): void {
    if ($actual !== $expected) {
        fwrite(STDERR, "FAIL [$label]: expected=" . json_encode($expected) . " actual=" . json_encode($actual) . "\n");
        exit(1);
    }
}

// 旧形式（tv 未付与）トークンの生成（後方互換テスト用）
function app19_test_legacy_token(int $learnerId, string $nickname, int $ttl = 3600): string {
    $cfg = app19_config();
    $payload = rtrim(strtr(base64_encode(json_encode([
        'lid' => $learnerId,
        'nick' => $nickname,
        'exp' => time() + $ttl,
    ], JSON_UNESCAPED_UNICODE)), '+/', '-_'), '=');
    return $payload . '.' . hash_hmac('sha256', $payload, $cfg['token_secret']);
}

$pdo = app19_db();

// 1. 新規登録（ニックネーム＋4桁PIN）
$r1 = app19_handle_auth(['nickname' => 'テスト生徒A', 'pin' => '1234'], $pdo);
assert_eq($r1['status'], 200, 'auth register status');
assert_eq($r1['body']['ok'], true, 'auth register ok');
assert_eq($r1['body']['created'], true, 'auth register created');
$token = $r1['body']['token'];

// 2. 誤PIN拒否
$rBad = app19_handle_auth(['nickname' => 'テスト生徒A', 'pin' => '9999'], $pdo);
assert_eq($rBad['status'], 401, 'auth wrong pin rejected');

// 3. 既存再ログイン
$r2 = app19_handle_auth(['nickname' => 'テスト生徒A', 'pin' => '1234'], $pdo);
assert_eq($r2['status'], 200, 'auth relogin status');
assert_eq($r2['body']['created'], false, 'auth relogin not created');

// 4. 誤答 → 苦手(weak)入り
$w1 = app19_handle_record(['token' => $token, 'word_id' => 'e5:apple:noun', 'correct' => 0, 'used_hint' => 0, 'response_ms' => 2400], $pdo);
assert_eq($w1['body']['stat']['status'], 'weak', 'wrong enters weak');
assert_eq($w1['body']['stat']['weakClear'], 0, 'wrong resets weakClear');

// 5. ヒントあり正解 → 苦手解除カウントに含めない（weak維持！）
$w2 = app19_handle_record(['token' => $token, 'word_id' => 'e5:apple:noun', 'correct' => 1, 'used_hint' => 1, 'response_ms' => 1800], $pdo);
assert_eq($w2['body']['stat']['status'], 'weak', 'hinted correct keeps weak');
assert_eq($w2['body']['stat']['weakClear'], 0, 'hinted correct does not increment weakClear');

// 6. ノーヒント1回目正解 → weak維持だが weakClear=1
$w3 = app19_handle_record(['token' => $token, 'word_id' => 'e5:apple:noun', 'correct' => 1, 'used_hint' => 0, 'response_ms' => 1400], $pdo);
assert_eq($w3['body']['stat']['status'], 'weak', '1st no-hint correct still weak');
assert_eq($w3['body']['stat']['weakClear'], 1, '1st no-hint sets weakClear=1');

// 7. ノーヒント2回連続正解 → 即 learning へ苦手卒業！
$w4 = app19_handle_record(['token' => $token, 'word_id' => 'e5:apple:noun', 'correct' => 1, 'used_hint' => 0, 'response_ms' => 1100], $pdo);
assert_eq($w4['body']['stat']['status'], 'learning', '2nd no-hint graduates weak -> learning');

// 8. さらに1回ノーヒント正解（通算streak 3） → mastered 昇格！
$w5 = app19_handle_record(['token' => $token, 'word_id' => 'e5:apple:noun', 'correct' => 1, 'used_hint' => 0, 'response_ms' => 950], $pdo);
assert_eq($w5['body']['stat']['status'], 'mastered', '3rd streak promotes to mastered');

// 9. sync.php 双方向マージ（クライアント新規単語＋セッション履歴追加）
$sy = app19_handle_sync([
    'token' => $token,
    'stats' => [
        'e5:dog:noun' => ['status' => 'learning', 'streak' => 1, 'weakClear' => 0, 'attempts' => 1, 'correct' => 1, 'wrong' => 0, 'avgMs' => 1200, 'lastAt' => time() * 1000],
    ],
    'sessions' => [
        ['at' => time() * 1000, 'grade' => '5', 'mode' => 'normal', 'part' => 1, 'pos' => '', 'total' => 10, 'correct' => 9, 'wpm' => 18.5, 'durationMs' => 32000],
    ],
], $pdo);
assert_eq($sy['status'], 200, 'sync status');
assert_eq($sy['body']['stats']['e5:apple:noun']['status'], 'mastered', 'sync preserves server mastered');
assert_eq($sy['body']['stats']['e5:dog:noun']['status'], 'learning', 'sync merges client word');
assert_eq(count($sy['body']['sessions']), 1, 'sync stores session');

// 10. 不正トークン拒否
$unauth = app19_handle_stats(['token' => 'bad.token'], $pdo);
assert_eq($unauth['status'], 401, 'invalid token rejected');

// 11. mode=register 新規登録成功
$regOk = app19_handle_auth(['nickname' => '新規生徒B', 'pin' => '5678', 'mode' => 'register'], $pdo);
assert_eq($regOk['status'], 200, 'register new status');
assert_eq($regOk['body']['ok'], true, 'register new ok');
assert_eq($regOk['body']['created'], true, 'register new created');

// 12. mode=register 重複ニックネーム拒否 (409 nickname_taken)
$countBeforeDup = (int)$pdo->query('SELECT COUNT(*) FROM learners')->fetchColumn();
$regDup = app19_handle_auth(['nickname' => '新規生徒B', 'pin' => '0000', 'mode' => 'register'], $pdo);
assert_eq($regDup['status'], 409, 'register duplicate status');
assert_eq($regDup['body']['ok'], false, 'register duplicate ok=false');
assert_eq($regDup['body']['error'], 'nickname_taken', 'register duplicate error');
assert_eq((int)$pdo->query('SELECT COUNT(*) FROM learners')->fetchColumn(), $countBeforeDup, 'register duplicate does not insert');

// 13. mode=login 未登録ニックネーム拒否 (404 not_found・DB未増加)
$countBeforeMiss = (int)$pdo->query('SELECT COUNT(*) FROM learners')->fetchColumn();
$loginMiss = app19_handle_auth(['nickname' => '存在しない生徒Z', 'pin' => '1111', 'mode' => 'login'], $pdo);
assert_eq($loginMiss['status'], 404, 'login not_found status');
assert_eq($loginMiss['body']['ok'], false, 'login not_found ok=false');
assert_eq($loginMiss['body']['error'], 'not_found', 'login not_found error');
assert_eq((int)$pdo->query('SELECT COUNT(*) FROM learners')->fetchColumn(), $countBeforeMiss, 'login not_found does not insert');

// 14. mode=login 誤PIN拒否 (401 pin_mismatch)
$loginBadPin = app19_handle_auth(['nickname' => '新規生徒B', 'pin' => '9999', 'mode' => 'login'], $pdo);
assert_eq($loginBadPin['status'], 401, 'login wrong pin status');
assert_eq($loginBadPin['body']['ok'], false, 'login wrong pin ok=false');
assert_eq($loginBadPin['body']['error'], 'pin_mismatch', 'login wrong pin error');

// 15. mode=login 正PINログイン成功 (200 created=false)
$loginOk = app19_handle_auth(['nickname' => '新規生徒B', 'pin' => '5678', 'mode' => 'login'], $pdo);
assert_eq($loginOk['status'], 200, 'login valid pin status');
assert_eq($loginOk['body']['ok'], true, 'login valid pin ok');
assert_eq($loginOk['body']['created'], false, 'login valid pin created=false');

// 16. 不正 mode 拒否 (400 invalid_mode)
$badMode = app19_handle_auth(['nickname' => '新規生徒B', 'pin' => '5678', 'mode' => 'unknown'], $pdo);
assert_eq($badMode['status'], 400, 'invalid mode status');
assert_eq($badMode['body']['ok'], false, 'invalid mode ok=false');
assert_eq($badMode['body']['error'], 'invalid_mode', 'invalid mode error');

// 17. 5桁英数字PIN 登録／ログイン成功
$reg5 = app19_handle_auth(['nickname' => '英数字生徒C', 'pin' => 'a1b2c', 'mode' => 'register'], $pdo);
assert_eq($reg5['status'], 200, '5-char alnum register status');
assert_eq($reg5['body']['created'], true, '5-char alnum register created');
$login5 = app19_handle_auth(['nickname' => '英数字生徒C', 'pin' => 'A1B2C', 'mode' => 'login'], $pdo);
assert_eq($login5['status'], 200, '5-char alnum login status');
assert_eq($login5['body']['created'], false, '5-char alnum login created=false');

// 18. 6桁英数字PIN 小文字登録 → 大文字／混在でログイン成功・誤PIN拒否
$reg6 = app19_handle_auth(['nickname' => '英数字生徒D', 'pin' => 'ab12cd', 'mode' => 'register'], $pdo);
assert_eq($reg6['status'], 200, '6-char alnum register status');
$login6Upper = app19_handle_auth(['nickname' => '英数字生徒D', 'pin' => 'AB12CD', 'mode' => 'login'], $pdo);
assert_eq($login6Upper['status'], 200, '6-char alnum login upper status');
$login6Mixed = app19_handle_auth(['nickname' => '英数字生徒D', 'pin' => 'Ab12Cd', 'mode' => 'login'], $pdo);
assert_eq($login6Mixed['status'], 200, '6-char alnum login mixed case status');
$login6Wrong = app19_handle_auth(['nickname' => '英数字生徒D', 'pin' => 'AB12CE', 'mode' => 'login'], $pdo);
assert_eq($login6Wrong['status'], 401, '6-char alnum wrong pin status');
assert_eq($login6Wrong['body']['error'], 'pin_mismatch', '6-char alnum wrong pin error');

// 19. 不正形式拒否（3桁・7桁・記号・全角）は 400 invalid_credentials_format
foreach (['abc', 'abc1234', 'ab-12', '１２３４'] as $badPin) {
    $bad = app19_handle_auth(['nickname' => '英数字生徒D', 'pin' => $badPin, 'mode' => 'login'], $pdo);
    assert_eq($bad['status'], 400, 'invalid pin format status: ' . $badPin);
    assert_eq($bad['body']['error'], 'invalid_credentials_format', 'invalid pin format error: ' . $badPin);
}

// 20. 旧トークン（tv なし）の token_version=0 後方互換通過
$learnerAId = (int)$r1['body']['learner_id'];
$learnerBId = (int)$regOk['body']['learner_id'];
$tokenB = (string)$loginOk['body']['token'];
$legacyToken = app19_test_legacy_token($learnerAId, 'テスト生徒A', 3600);
$legacyStats = app19_handle_stats(['token' => $legacyToken], $pdo);
assert_eq($legacyStats['status'], 200, 'legacy token stats status');
assert_eq($legacyStats['body']['ok'], true, 'legacy token stats ok');
$legacyVerified = app19_verify_token($legacyToken, $pdo);
assert_eq($legacyVerified['learner_id'] ?? null, $learnerAId, 'legacy token verifies at tv=0');

// 21. PIN 正規化（前後空白・大文字化・不正形式 null）
assert_eq(app19_normalize_pin('  ab12 '), 'AB12', 'normalize pin trims and uppercases');
assert_eq(app19_normalize_pin('a1b2c'), 'A1B2C', 'normalize pin 5 chars');
assert_eq(app19_normalize_pin('abc'), null, 'normalize pin rejects 3 chars');
assert_eq(app19_normalize_pin('abc1234'), null, 'normalize pin rejects 7 chars');
assert_eq(app19_normalize_pin('ab-12'), null, 'normalize pin rejects symbol');
assert_eq(app19_normalize_pin('１２３４'), null, 'normalize pin rejects fullwidth');

// 22. 管理画面設定の fail-closed 判定・PIN 自動生成
assert_eq(app19_admin_is_configured(['admin_password_hash' => '']), false, 'admin is_configured empty false');
assert_eq(app19_admin_is_configured([]), false, 'admin is_configured missing false');
assert_eq(app19_admin_is_configured(['admin_password_hash' => 'plain-text']), false, 'admin is_configured invalid hash false');
$validAdminHash = password_hash('sensei-pass-2026', PASSWORD_DEFAULT);
assert_eq(app19_admin_is_configured(['admin_password_hash' => $validAdminHash]), true, 'admin is_configured valid true');
$unconfLogin = app19_admin_verify_login($pdo, ['admin_password_hash' => ''], 'x', app19_client_ip_hash('198.51.100.10'));
assert_eq($unconfLogin['status'], 503, 'admin login unconfigured 503');
$gen4 = app19_admin_generate_pin(4);
assert_eq((bool)preg_match('/^[0-9]{4}$/', $gen4), true, 'admin generate pin 4 digits');
$adminCfg = app19_config();
$adminCfg['admin_password_hash'] = $validAdminHash;
$adminCfg['admin_backup_dir'] = $tmpBackupDir;

// 23. 講師ログイン誤パスワード失敗（401）＋監査ログ admin_login_fail
$adminIp1 = app19_client_ip_hash('198.51.100.11');
$adminLoginFail = app19_admin_verify_login($pdo, $adminCfg, 'wrong-pass', $adminIp1);
assert_eq($adminLoginFail['status'], 401, 'admin login wrong password status');
assert_eq($adminLoginFail['ok'], false, 'admin login wrong password ok=false');
$failAudit = (int)$pdo->query("SELECT COUNT(*) FROM admin_audit_logs WHERE action = 'admin_login_fail'")->fetchColumn();
assert_eq($failAudit >= 1, true, 'admin login fail audited');

// 24. 講師ログイン成功（200）＋失敗カウント解除
$adminLoginOk = app19_admin_verify_login($pdo, $adminCfg, 'sensei-pass-2026', $adminIp1);
assert_eq($adminLoginOk['status'], 200, 'admin login success status');
assert_eq($adminLoginOk['ok'], true, 'admin login success ok');
$rlStmt = $pdo->prepare('SELECT COUNT(*) FROM rate_limits WHERE ip_key = ?');
$rlStmt->execute(['admin_login:' . $adminIp1]);
assert_eq((int)$rlStmt->fetchColumn(), 0, 'admin login success clears rate limit');
$okAudit = (int)$pdo->query("SELECT COUNT(*) FROM admin_audit_logs WHERE action = 'admin_login_ok'")->fetchColumn();
assert_eq($okAudit >= 1, true, 'admin login ok audited');

// 25. 講師ログイン 5 回連続失敗で 429 ロック（正しいパスワードも拒否）
$adminIp2 = app19_client_ip_hash('198.51.100.12');
for ($i = 1; $i <= 4; $i++) {
    $attempt = app19_admin_verify_login($pdo, $adminCfg, 'bad-' . $i, $adminIp2);
    assert_eq($attempt['status'], 401, 'admin login failure #' . $i . ' status');
}
$fifth = app19_admin_verify_login($pdo, $adminCfg, 'bad-5', $adminIp2);
assert_eq($fifth['status'], 429, 'admin login 5th failure locks 429');
$lockedCorrect = app19_admin_verify_login($pdo, $adminCfg, 'sensei-pass-2026', $adminIp2);
assert_eq($lockedCorrect['status'], 429, 'admin login locked rejects correct password');
assert_eq($lockedCorrect['error'], 'too_many_attempts', 'admin login locked error');
$lockAudit = (int)$pdo->query("SELECT COUNT(*) FROM admin_audit_logs WHERE action = 'admin_login_locked'")->fetchColumn();
assert_eq($lockAudit >= 1, true, 'admin login locked audited');

// 26. 生徒一覧の検索・集計・ワイルドカードエスケープ・並び替え
$listSearch = app19_admin_list_learners($pdo, 'テスト', 'updated_desc', 50);
assert_eq(count($listSearch), 1, 'admin list search partial match count');
$rowA = $listSearch[0] ?? [];
assert_eq($rowA['nickname'] ?? null, 'テスト生徒A', 'admin list search nickname');
assert_eq($rowA['word_count'] ?? null, 2, 'admin list word_count');
assert_eq($rowA['mastered_count'] ?? null, 1, 'admin list mastered_count');
assert_eq($rowA['weak_count'] ?? null, 0, 'admin list weak_count');
assert_eq($rowA['session_count'] ?? null, 1, 'admin list session_count');
assert_eq(app19_admin_list_learners($pdo, '%', 'updated_desc', 50), [], 'admin list escapes percent wildcard');
assert_eq(app19_admin_list_learners($pdo, '_', 'updated_desc', 50), [], 'admin list escapes underscore wildcard');
$listByWords = app19_admin_list_learners($pdo, '', 'words_desc', 50);
assert_eq($listByWords[0]['nickname'] ?? null, 'テスト生徒A', 'admin list words_desc first');
$listByNick = app19_admin_list_learners($pdo, '', 'nick_asc', 50);
assert_eq($listByNick[0]['nickname'] ?? null, 'テスト生徒A', 'admin list nick_asc first');

// 27. PIN 再設定 → 旧トークン（tv=0・tv なし）失効・旧 PIN 拒否・新 PIN ログイン成功・監査ログに平文 PIN なし
$adminIp3 = app19_client_ip_hash('198.51.100.13');
$resetBad = app19_admin_reset_pin($pdo, $learnerAId, 'ab', $adminIp3);
assert_eq($resetBad['ok'], false, 'admin reset pin rejects invalid');
assert_eq($resetBad['error'], 'invalid_pin', 'admin reset pin invalid error');
$reset = app19_admin_reset_pin($pdo, $learnerAId, 'ab12', $adminIp3);
assert_eq($reset['ok'], true, 'admin reset pin ok');
assert_eq($reset['nickname'], 'テスト生徒A', 'admin reset pin nickname');
assert_eq($reset['new_pin'], 'AB12', 'admin reset pin normalized uppercase');
assert_eq($reset['token_version'], 1, 'admin reset pin bumps token_version');

$stAfterReset1 = app19_handle_stats(['token' => $token], $pdo);
assert_eq($stAfterReset1['status'], 401, 'old tv=0 token rejected on stats');
$recAfterReset = app19_handle_record(['token' => $token, 'word_id' => 'e5:apple:noun', 'correct' => 1], $pdo);
assert_eq($recAfterReset['status'], 401, 'old tv=0 token rejected on record');
$syncAfterReset = app19_handle_sync(['token' => $token, 'stats' => [], 'sessions' => []], $pdo);
assert_eq($syncAfterReset['status'], 401, 'old tv=0 token rejected on sync');

$stLegacy = app19_handle_stats(['token' => $legacyToken], $pdo);
assert_eq($stLegacy['status'], 401, 'legacy tv-less token rejected on stats');
$recLegacy = app19_handle_record(['token' => $legacyToken, 'word_id' => 'e5:apple:noun', 'correct' => 1], $pdo);
assert_eq($recLegacy['status'], 401, 'legacy tv-less token rejected on record');
$syncLegacy = app19_handle_sync(['token' => $legacyToken, 'stats' => [], 'sessions' => []], $pdo);
assert_eq($syncLegacy['status'], 401, 'legacy tv-less token rejected on sync');

$oldPinLogin = app19_handle_auth(['nickname' => 'テスト生徒A', 'pin' => '1234', 'mode' => 'login'], $pdo);
assert_eq($oldPinLogin['status'], 401, 'old pin rejected after reset');
$newPinLogin = app19_handle_auth(['nickname' => 'テスト生徒A', 'pin' => 'Ab12', 'mode' => 'login'], $pdo);
assert_eq($newPinLogin['status'], 200, 'new pin mixed-case login succeeds');
assert_eq($newPinLogin['body']['ok'] ?? null, true, 'new pin login ok');
$newTokenA = (string)($newPinLogin['body']['token'] ?? '');
$stNew = app19_handle_stats(['token' => $newTokenA], $pdo);
assert_eq($stNew['status'], 200, 'new token works on stats after reset');

$resetLog = $pdo->query("SELECT action, target_learner_id, target_nickname, detail FROM admin_audit_logs WHERE action = 'pin_reset' ORDER BY id DESC LIMIT 1")->fetch(PDO::FETCH_ASSOC);
assert_eq($resetLog !== false, true, 'pin_reset audit exists');
assert_eq((int)($resetLog['target_learner_id'] ?? -1), $learnerAId, 'pin_reset audit target id');
assert_eq((string)($resetLog['target_nickname'] ?? ''), 'テスト生徒A', 'pin_reset audit target nickname');
$plainPinLeak = false;
$allAuditRows = $pdo->query('SELECT action, target_nickname, detail FROM admin_audit_logs')->fetchAll(PDO::FETCH_ASSOC);
foreach ($allAuditRows as $arow) {
    foreach ($arow as $aval) {
        if (stripos((string)$aval, 'AB12') !== false) $plainPinLeak = true;
    }
}
assert_eq($plainPinLeak, false, 'audit logs contain no plaintext pin');

// 28. 強制ログアウト（トークン失効のみ）→ PIN 不変で同じ PIN 再ログイン復帰
$revokeIp = app19_client_ip_hash('198.51.100.14');
$revoke = app19_admin_revoke_tokens($pdo, $learnerBId, $revokeIp);
assert_eq($revoke['ok'], true, 'admin revoke ok');
assert_eq($revoke['token_version'], 1, 'admin revoke bumps token_version');
$stRevoked = app19_handle_stats(['token' => $tokenB], $pdo);
assert_eq($stRevoked['status'], 401, 'revoked token rejected');
$reloginB = app19_handle_auth(['nickname' => '新規生徒B', 'pin' => '5678', 'mode' => 'login'], $pdo);
assert_eq($reloginB['status'], 200, 'same pin login works after revoke');
$stRelogin = app19_handle_stats(['token' => (string)($reloginB['body']['token'] ?? '')], $pdo);
assert_eq($stRelogin['status'], 200, 'relogin token works after revoke');
$revokeAudit = (int)$pdo->query("SELECT COUNT(*) FROM admin_audit_logs WHERE action = 'token_revoke'")->fetchColumn();
assert_eq($revokeAudit >= 1, true, 'token_revoke audited');

// 29. アカウント削除（確認不一致拒否 → 一致削除・関連記録 CASCADE・削除済みトークン拒否）
$delReg = app19_handle_auth(['nickname' => '削除テスト生徒', 'pin' => '9090', 'mode' => 'register'], $pdo);
assert_eq($delReg['status'], 200, 'delete target register ok');
$delId = (int)($delReg['body']['learner_id'] ?? 0);
$delToken = (string)($delReg['body']['token'] ?? '');
$delRec = app19_handle_record(['token' => $delToken, 'word_id' => 'e5:cat:noun', 'correct' => 0], $pdo);
assert_eq($delRec['status'], 200, 'delete target record ok');
$delSync = app19_handle_sync([
    'token' => $delToken,
    'stats' => [],
    'sessions' => [
        ['at' => time() * 1000, 'grade' => '5', 'mode' => 'normal', 'part' => 1, 'pos' => '', 'total' => 5, 'correct' => 4, 'wpm' => 15.0, 'durationMs' => 10000],
    ],
], $pdo);
assert_eq($delSync['status'], 200, 'delete target sync ok');

$delIp = app19_client_ip_hash('198.51.100.15');
$delMismatch = app19_admin_delete_learner($pdo, $delId, '違う名前', $delIp);
assert_eq($delMismatch['ok'], false, 'delete mismatch rejected');
assert_eq($delMismatch['error'], 'nickname_mismatch', 'delete mismatch error');
$existsStmt = $pdo->prepare('SELECT COUNT(*) FROM learners WHERE id = ?');
$existsStmt->execute([$delId]);
assert_eq((int)$existsStmt->fetchColumn(), 1, 'delete mismatch keeps learner');

$delOk = app19_admin_delete_learner($pdo, $delId, '削除テスト生徒', $delIp);
assert_eq($delOk['ok'], true, 'delete confirmed ok');
assert_eq($delOk['deleted_words'], 1, 'delete reports word count');
assert_eq($delOk['deleted_sessions'], 1, 'delete reports session count');
$existsStmt->execute([$delId]);
assert_eq((int)$existsStmt->fetchColumn(), 0, 'deleted learner gone');
$wcLeft = $pdo->prepare('SELECT COUNT(*) FROM word_stats WHERE learner_id = ?');
$wcLeft->execute([$delId]);
assert_eq((int)$wcLeft->fetchColumn(), 0, 'cascade removes word_stats');
$scLeft = $pdo->prepare('SELECT COUNT(*) FROM sessions WHERE learner_id = ?');
$scLeft->execute([$delId]);
assert_eq((int)$scLeft->fetchColumn(), 0, 'cascade removes sessions');
$stDeleted = app19_handle_stats(['token' => $delToken], $pdo);
assert_eq($stDeleted['status'], 401, 'deleted learner token rejected');
$delAudit = (int)$pdo->query("SELECT COUNT(*) FROM admin_audit_logs WHERE action = 'learner_delete'")->fetchColumn();
assert_eq($delAudit >= 1, true, 'learner_delete audited');
// VACUUM INTO は同一接続に未完了ステートメントがあると失敗するため閉じる
$rlStmt->closeCursor();
$existsStmt->closeCursor();
$wcLeft->closeCursor();
$scLeft->closeCursor();
$rlStmt = null;
$existsStmt = null;
$wcLeft = null;
$scLeft = null;

// 30. 手動 SQLite バックアップ作成・一覧・有効性＋サマリー集計
if (!is_dir($tmpBackupDir)) @mkdir($tmpBackupDir, 0700, true);
$backupIp = app19_client_ip_hash('198.51.100.16');
$backup = app19_admin_create_backup($pdo, $adminCfg, $backupIp);
assert_eq($backup['ok'], true, 'admin backup create ok');
assert_eq(is_file((string)$backup['path']), true, 'admin backup file exists');
$backupList = app19_admin_list_backups($adminCfg);
assert_eq(count($backupList) >= 1, true, 'admin backup list not empty');
assert_eq($backupList[0]['name'] ?? null, $backup['file'] ?? null, 'admin backup list latest name');
$backupPdo = new PDO('sqlite:' . $backup['path']);
$backupPdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
$backupLearners = (int)$backupPdo->query('SELECT COUNT(*) FROM learners')->fetchColumn();
assert_eq($backupLearners >= 1, true, 'admin backup is valid sqlite db');
$backupPdo = null;
$backupAudit = (int)$pdo->query("SELECT COUNT(*) FROM admin_audit_logs WHERE action = 'db_backup'")->fetchColumn();
assert_eq($backupAudit >= 1, true, 'db_backup audited');

$summary = app19_admin_summary($pdo, $adminCfg);
assert_eq($summary['learner_count'], (int)$pdo->query('SELECT COUNT(*) FROM learners')->fetchColumn(), 'admin summary learner_count');
assert_eq($summary['word_record_count'], (int)$pdo->query('SELECT COUNT(*) FROM word_stats')->fetchColumn(), 'admin summary word_record_count');
assert_eq($summary['session_count'], (int)$pdo->query('SELECT COUNT(*) FROM sessions')->fetchColumn(), 'admin summary session_count');
assert_eq($summary['db_size'] > 0, true, 'admin summary db_size');
assert_eq($summary['latest_backup']['name'] ?? null, $backup['file'] ?? null, 'admin summary latest_backup');

// 31. 旧スキーマ（token_version なし）DB への冪等マイグレーション
$legacyDbPath = $tmpDb . '.legacy.sqlite';
@unlink($legacyDbPath);
$legacyPdo = new PDO('sqlite:' . $legacyDbPath);
$legacyPdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
$legacyPdo->exec("
    CREATE TABLE learners (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nickname TEXT NOT NULL UNIQUE,
        pin_hash TEXT NOT NULL,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
    );
    INSERT INTO learners (nickname, pin_hash, created_at, updated_at) VALUES ('旧生徒', 'x', 1, 2);
");
app19_migrate_schema($legacyPdo);
$cols = $legacyPdo->query('PRAGMA table_info(learners)')->fetchAll(PDO::FETCH_ASSOC);
assert_eq(in_array('token_version', array_column($cols, 'name'), true), true, 'migration adds token_version column');
$legacyRow = $legacyPdo->query("SELECT token_version FROM learners WHERE nickname = '旧生徒'")->fetch(PDO::FETCH_ASSOC);
assert_eq((int)($legacyRow['token_version'] ?? -1), 0, 'migration backfills token_version=0');
$auditTableExists = (int)$legacyPdo->query("SELECT COUNT(*) FROM sqlite_master WHERE type='table' AND name='admin_audit_logs'")->fetchColumn();
assert_eq($auditTableExists, 1, 'migration creates admin_audit_logs');
app19_migrate_schema($legacyPdo);
$cols2 = array_column($legacyPdo->query('PRAGMA table_info(learners)')->fetchAll(PDO::FETCH_ASSOC), 'name');
assert_eq(count(array_keys($cols2, 'token_version', true)), 1, 'migration is idempotent');
$legacyPdo = null;
@unlink($legacyDbPath);

// 32. 旧スキーマ（prefs 列なし）DB への prefs_json / prefs_updated_at 冪等マイグレーション
$prefsMigPath = $tmpDb . '.prefs.sqlite';
@unlink($prefsMigPath);
$prefsPdo = new PDO('sqlite:' . $prefsMigPath);
$prefsPdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
$prefsPdo->exec("
    CREATE TABLE learners (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nickname TEXT NOT NULL UNIQUE,
        pin_hash TEXT NOT NULL,
        token_version INTEGER NOT NULL DEFAULT 0,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
    );
    INSERT INTO learners (nickname, pin_hash, created_at, updated_at) VALUES ('設定旧生徒', 'x', 1, 2);
");
app19_migrate_schema($prefsPdo);
$pCols = array_column($prefsPdo->query('PRAGMA table_info(learners)')->fetchAll(PDO::FETCH_ASSOC), 'name');
assert_eq(in_array('prefs_json', $pCols, true), true, 'migration adds prefs_json column');
assert_eq(in_array('prefs_updated_at', $pCols, true), true, 'migration adds prefs_updated_at column');
$pRow = $prefsPdo->query("SELECT prefs_json, prefs_updated_at FROM learners WHERE nickname = '設定旧生徒'")->fetch(PDO::FETCH_ASSOC);
assert_eq((string)($pRow['prefs_json'] ?? 'x'), '', 'migration backfills prefs_json empty');
assert_eq((int)($pRow['prefs_updated_at'] ?? -1), 0, 'migration backfills prefs_updated_at=0');
app19_migrate_schema($prefsPdo);
$pCols2 = array_column($prefsPdo->query('PRAGMA table_info(learners)')->fetchAll(PDO::FETCH_ASSOC), 'name');
assert_eq(count(array_keys($pCols2, 'prefs_json', true)), 1, 'prefs_json migration is idempotent');
assert_eq(count(array_keys($pCols2, 'prefs_updated_at', true)), 1, 'prefs_updated_at migration is idempotent');
$prefsPdo = null;
@unlink($prefsMigPath);

// 33. prefs ホワイトリスト正規化（不正値・型違いを既定値へ落とす）
$san = app19_sanitize_prefs([
    'grade' => 'hoge', 'mode' => 'evil', 'weakScope' => 'xyz', 'lastGradeMode' => 'zzz',
    'part' => 9999, 'pos' => 'pron', 'count' => 999, 'hintEnabled' => 0,
]);
assert_eq($san['grade'], '5', 'sanitize grade falls back to 5');
assert_eq($san['mode'], 'normal', 'sanitize mode falls back to normal');
assert_eq($san['weakScope'], 'all', 'sanitize weakScope falls back to all');
assert_eq($san['lastGradeMode'], 'normal', 'sanitize lastGradeMode falls back to normal');
assert_eq($san['part'], 500, 'sanitize part clamps to 500');
assert_eq($san['pos'], 'noun', 'sanitize pos falls back to noun');
assert_eq($san['count'], 10, 'sanitize count falls back to 10');
assert_eq($san['hintEnabled'], false, 'sanitize hintEnabled keeps bool');
assert_eq(app19_sanitize_prefs('not-array'), null, 'sanitize non-array returns null');
$sanNeg = app19_sanitize_prefs(['grade' => 'pre1', 'mode' => 'test', 'part' => -3, 'count' => 20]);
assert_eq($sanNeg['grade'], 'pre1', 'sanitize keeps valid grade');
assert_eq($sanNeg['lastGradeMode'], 'test', 'sanitize derives lastGradeMode from valid mode');
assert_eq($sanNeg['part'], 0, 'sanitize part clamps to 0');
assert_eq($sanNeg['count'], 20, 'sanitize keeps count 20');
assert_eq($sanNeg['hintEnabled'], true, 'sanitize hintEnabled defaults true');

// 34. sync.php で prefs 保存＆stats.php（sync 応答）で返却
$rp = app19_handle_auth(['nickname' => '設定生徒C', 'pin' => '2468', 'mode' => 'register'], $pdo);
assert_eq($rp['status'], 200, 'prefs learner register status');
$pToken = $rp['body']['token'];
$stEmpty = app19_handle_stats(['token' => $pToken], $pdo);
assert_eq($stEmpty['body']['prefs'], null, 'prefs initially null');
assert_eq($stEmpty['body']['prefsUpdatedAt'], 0, 'prefsUpdatedAt initially 0');
$syncPrefs1 = app19_handle_sync([
    'token' => $pToken,
    'prefs' => [
        'grade' => '3', 'mode' => 'pos', 'weakScope' => 'all', 'lastGradeMode' => 'normal',
        'part' => 2, 'pos' => 'verb', 'count' => 20, 'hintEnabled' => false,
    ],
    'prefsUpdatedAt' => 1760000000000,
], $pdo);
assert_eq($syncPrefs1['status'], 200, 'sync prefs status');
assert_eq($syncPrefs1['body']['prefs']['grade'], '3', 'sync saves prefs grade');
assert_eq($syncPrefs1['body']['prefs']['mode'], 'pos', 'sync saves prefs mode');
assert_eq($syncPrefs1['body']['prefs']['part'], 2, 'sync saves prefs part');
assert_eq($syncPrefs1['body']['prefs']['pos'], 'verb', 'sync saves prefs pos');
assert_eq($syncPrefs1['body']['prefs']['count'], 20, 'sync saves prefs count');
assert_eq($syncPrefs1['body']['prefs']['hintEnabled'], false, 'sync saves prefs hintEnabled');
assert_eq($syncPrefs1['body']['prefsUpdatedAt'], 1760000000000, 'sync returns prefsUpdatedAt');
$stSaved = app19_handle_stats(['token' => $pToken], $pdo);
assert_eq($stSaved['body']['prefs']['grade'], '3', 'stats returns saved prefs grade');
assert_eq($stSaved['body']['prefs']['mode'], 'pos', 'stats returns saved prefs mode');
assert_eq($stSaved['body']['prefsUpdatedAt'], 1760000000000, 'stats returns saved prefsUpdatedAt');

// 35. prefs の Last-Write-Wins（古い/0/未送信では上書き不可・新しい時刻のみ更新）
$syncSame = app19_handle_sync([
    'token' => $pToken,
    'prefs' => ['grade' => '2', 'mode' => 'test', 'weakScope' => 'all', 'lastGradeMode' => 'normal', 'part' => 0, 'pos' => 'noun', 'count' => 10, 'hintEnabled' => true],
    'prefsUpdatedAt' => 1760000000000,
], $pdo);
assert_eq($syncSame['body']['prefs']['grade'], '3', 'same timestamp does not overwrite');
$syncZero = app19_handle_sync([
    'token' => $pToken,
    'prefs' => ['grade' => '2', 'mode' => 'test'],
    'prefsUpdatedAt' => 0,
], $pdo);
assert_eq($syncZero['body']['prefs']['grade'], '3', 'zero prefsUpdatedAt does not overwrite');
$syncNoKey = app19_handle_sync([
    'token' => $pToken,
    'prefs' => ['grade' => '2', 'mode' => 'test'],
], $pdo);
assert_eq($syncNoKey['body']['prefs']['grade'], '3', 'missing prefsUpdatedAt does not overwrite');
assert_eq($syncNoKey['body']['prefsUpdatedAt'], 1760000000000, 'rejected writes keep server prefsUpdatedAt');
$syncNew = app19_handle_sync([
    'token' => $pToken,
    'prefs' => [
        'grade' => 'pre1', 'mode' => 'weak', 'weakScope' => 'pre2', 'lastGradeMode' => 'test',
        'part' => 0, 'pos' => 'adj', 'count' => 10, 'hintEnabled' => true,
    ],
    'prefsUpdatedAt' => 1760000000500,
], $pdo);
assert_eq($syncNew['body']['prefs']['grade'], 'pre1', 'newer timestamp overwrites grade');
assert_eq($syncNew['body']['prefs']['mode'], 'weak', 'newer timestamp overwrites mode');
assert_eq($syncNew['body']['prefs']['weakScope'], 'pre2', 'newer timestamp overwrites weakScope');
assert_eq($syncNew['body']['prefs']['lastGradeMode'], 'test', 'newer timestamp overwrites lastGradeMode');
assert_eq($syncNew['body']['prefs']['part'], 0, 'newer timestamp stores omakase part 0');
assert_eq($syncNew['body']['prefsUpdatedAt'], 1760000000500, 'newer timestamp updates prefsUpdatedAt');

// 36. 旧 word_id → 新 word_id 冪等マイグレーション（旧IDのみ行の移行・衝突マージ・旧行削除・2回目スキップ）
$migDbPath = $tmpDb . '.wordmig.sqlite';
@unlink($migDbPath);
$migPdo = new PDO('sqlite:' . $migDbPath);
$migPdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
$migPdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
$migPdo->exec("
    CREATE TABLE learners (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nickname TEXT NOT NULL UNIQUE,
        pin_hash TEXT NOT NULL,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
    );
    CREATE TABLE word_stats (
        learner_id INTEGER NOT NULL,
        word_id TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'new',
        correct_streak INTEGER NOT NULL DEFAULT 0,
        weak_clear_streak INTEGER NOT NULL DEFAULT 0,
        attempts INTEGER NOT NULL DEFAULT 0,
        correct INTEGER NOT NULL DEFAULT 0,
        wrong INTEGER NOT NULL DEFAULT 0,
        avg_ms INTEGER NOT NULL DEFAULT 0,
        last_at INTEGER NOT NULL DEFAULT 0,
        PRIMARY KEY (learner_id, word_id)
    );
    INSERT INTO learners (id, nickname, pin_hash, created_at, updated_at) VALUES (1, 'migA', 'x', 1, 2), (2, 'migB', 'x', 1, 2);
    INSERT INTO word_stats (learner_id, word_id, status, correct_streak, weak_clear_streak, attempts, correct, wrong, avg_ms, last_at)
    VALUES
        (1, 'e4:one:other', 'weak', 0, 1, 3, 1, 2, 1500, 1000),
        (1, 'e5:trousers:noun', 'learning', 2, 0, 4, 3, 1, 1200, 5000),
        (1, 'e4:pants:noun', 'weak', 0, 0, 6, 2, 4, 1800, 4000),
        (2, 'e5:pants:noun', 'weak', 0, 0, 2, 1, 1, 2000, 3000),
        (2, 'e4:pants:noun', 'mastered', 3, 0, 2, 2, 0, 900, 4000);
");
app19_migrate_schema($migPdo);
$pants1 = $migPdo->query("SELECT * FROM word_stats WHERE learner_id = 1 AND word_id = 'e4:pants:noun'")->fetch(PDO::FETCH_ASSOC);
assert_eq((is_array($pants1) ? $pants1['status'] : null), 'learning', 'migration merge keeps newer last_at row status');
assert_eq((is_array($pants1) ? (int)$pants1['correct_streak'] : -1), 2, 'migration merge keeps newer correct_streak');
assert_eq((is_array($pants1) ? (int)$pants1['attempts'] : -1), 6, 'migration merge takes max attempts');
assert_eq((is_array($pants1) ? (int)$pants1['correct'] : -1), 3, 'migration merge takes max correct');
assert_eq((is_array($pants1) ? (int)$pants1['wrong'] : -1), 4, 'migration merge takes max wrong');
assert_eq((is_array($pants1) ? (int)$pants1['avg_ms'] : -1), 1200, 'migration merge keeps newer avg_ms');
assert_eq((is_array($pants1) ? (int)$pants1['last_at'] : -1), 5000, 'migration merge keeps newer last_at');
assert_eq((int)$migPdo->query("SELECT COUNT(*) FROM word_stats WHERE learner_id = 1 AND word_id = 'e4:pants:noun'")->fetchColumn(), 1, 'migration merge collapses into single row');
$oldOnlyMig = $migPdo->query("SELECT * FROM word_stats WHERE learner_id = 1 AND word_id = 'e5:one:other'")->fetch(PDO::FETCH_ASSOC);
assert_eq((is_array($oldOnlyMig) ? $oldOnlyMig['status'] : null), 'weak', 'migration renames old-only row to new id');
assert_eq((is_array($oldOnlyMig) ? (int)$oldOnlyMig['attempts'] : -1), 3, 'migration preserves old-only attempts');
assert_eq((is_array($oldOnlyMig) ? (int)$oldOnlyMig['last_at'] : -1), 1000, 'migration preserves old-only last_at');
assert_eq((int)$migPdo->query("SELECT COUNT(*) FROM word_stats WHERE word_id IN ('e4:one:other','e5:trousers:noun','e5:pants:noun')")->fetchColumn(), 0, 'migration removes all old id rows');
$pants2 = $migPdo->query("SELECT * FROM word_stats WHERE learner_id = 2 AND word_id = 'e4:pants:noun'")->fetch(PDO::FETCH_ASSOC);
assert_eq((is_array($pants2) ? $pants2['status'] : null), 'mastered', 'migration merge keeps newer existing row status');
assert_eq((is_array($pants2) ? (int)$pants2['attempts'] : -1), 2, 'migration merge keeps max attempts');
assert_eq((is_array($pants2) ? (int)$pants2['correct'] : -1), 2, 'migration merge keeps max correct');
assert_eq((is_array($pants2) ? (int)$pants2['avg_ms'] : -1), 900, 'migration merge keeps newer existing avg_ms');
assert_eq((string)$migPdo->query("SELECT v FROM schema_meta WHERE k = 'word_id_migration_v1'")->fetchColumn(), '1', 'migration records schema_meta marker');
// 2回目実行：マーカー済みのため再移行されない（後から旧ID行を入れても触らない＝冪等スキップ）
$migPdo->exec("INSERT INTO word_stats (learner_id, word_id, status, attempts, last_at) VALUES (2, 'e4:one:other', 'weak', 1, 9999)");
app19_migrate_schema($migPdo);
assert_eq((int)$migPdo->query("SELECT COUNT(*) FROM word_stats WHERE word_id = 'e4:one:other'")->fetchColumn(), 1, 'second migration run is skipped');
$migPdo = null;
@unlink($migDbPath);

// 37. sync.php は旧 ID を受信すると新 ID へ正規化して保存・返却する（旧ID行は残らない・混在時は新しい方が勝つ）
$rpMig = app19_handle_auth(['nickname' => '移行テスト生徒E', 'pin' => '1357', 'mode' => 'register'], $pdo);
assert_eq($rpMig['status'], 200, 'migration sync learner register status');
$migToken = $rpMig['body']['token'];
$migLid = (int)$pdo->query("SELECT id FROM learners WHERE nickname = '移行テスト生徒E'")->fetchColumn();
$migBaseMs = time() * 1000;
$syncMig = app19_handle_sync([
    'token' => $migToken,
    'stats' => [
        'e4:one:other' => ['status' => 'weak', 'streak' => 0, 'weakClear' => 0, 'attempts' => 1, 'correct' => 0, 'wrong' => 1, 'avgMs' => 1600, 'lastAt' => $migBaseMs - 1000],
        'e5:trousers:noun' => ['status' => 'weak', 'streak' => 0, 'weakClear' => 0, 'attempts' => 1, 'correct' => 0, 'wrong' => 1, 'avgMs' => 1500, 'lastAt' => $migBaseMs - 500],
        'e4:pants:noun' => ['status' => 'learning', 'streak' => 1, 'weakClear' => 0, 'attempts' => 2, 'correct' => 2, 'wrong' => 0, 'avgMs' => 1100, 'lastAt' => $migBaseMs],
    ],
], $pdo);
assert_eq($syncMig['status'], 200, 'sync old word_id status');
assert_eq(isset($syncMig['body']['stats']['e5:one:other']), true, 'sync returns canonical word_id');
assert_eq(isset($syncMig['body']['stats']['e4:one:other']), false, 'sync response has no old word_id');
assert_eq((string)($syncMig['body']['stats']['e5:one:other']['status'] ?? ''), 'weak', 'sync canonical word_id keeps client status');
$pantsStat = $syncMig['body']['stats']['e4:pants:noun'] ?? null;
assert_eq((string)($pantsStat['status'] ?? ''), 'learning', 'sync mixed old/new keeps newer status');
assert_eq((int)($pantsStat['attempts'] ?? -1), 2, 'sync mixed old/new keeps newer attempts');
$chkOldMig = $pdo->prepare("SELECT COUNT(*) FROM word_stats WHERE learner_id = ? AND word_id IN ('e4:one:other','e5:trousers:noun','e5:pants:noun')");
$chkOldMig->execute([$migLid]);
assert_eq((int)$chkOldMig->fetchColumn(), 0, 'sync stores no old word_id rows');
$chkNewMig = $pdo->prepare("SELECT COUNT(*) FROM word_stats WHERE learner_id = ? AND word_id = 'e5:one:other'");
$chkNewMig->execute([$migLid]);
assert_eq((int)$chkNewMig->fetchColumn(), 1, 'sync stores canonical word_id row');

// 38. record.php は旧 ID を受信すると新 ID へ正規化して保存する
$recMig = app19_handle_record(['token' => $migToken, 'word_id' => 'e2:foot:noun', 'correct' => 0, 'used_hint' => 1, 'response_ms' => 2000], $pdo);
assert_eq($recMig['status'], 200, 'record old word_id status');
assert_eq((string)($recMig['body']['word_id'] ?? ''), 'e5:foot:noun', 'record returns canonical word_id');
$recOldMig = $pdo->prepare("SELECT COUNT(*) FROM word_stats WHERE learner_id = ? AND word_id = 'e2:foot:noun'");
$recOldMig->execute([$migLid]);
assert_eq((int)$recOldMig->fetchColumn(), 0, 'record stores no old word_id row');
$recNewMig = $pdo->prepare("SELECT status, attempts FROM word_stats WHERE learner_id = ? AND word_id = 'e5:foot:noun'");
$recNewMig->execute([$migLid]);
$recNewMigRow = $recNewMig->fetch(PDO::FETCH_ASSOC);
assert_eq((int)($recNewMigRow['attempts'] ?? 0), 1, 'record stores canonical word_id row');
assert_eq((string)($recNewMigRow['status'] ?? ''), 'weak', 'record applies answer state on canonical word_id');

// 39. ユーザー設定4キー（simpleMode / lowercaseMode / muted / idleViewMode）の正規化・クランプ・保存・取得・旧8キー部分送信時の保持
$san4High = app19_sanitize_prefs([
    'grade' => '4', 'simpleMode' => false, 'lowercaseMode' => 0, 'muted' => true, 'idleViewMode' => 99,
]);
assert_eq($san4High['simpleMode'], false, 'sanitize simpleMode false');
assert_eq($san4High['lowercaseMode'], false, 'sanitize lowercaseMode false');
assert_eq($san4High['muted'], true, 'sanitize muted true');
assert_eq($san4High['idleViewMode'], 4, 'sanitize idleViewMode clamps 99 -> 4');
$san4Low = app19_sanitize_prefs(['idleViewMode' => -2]);
assert_eq($san4Low['simpleMode'], true, 'sanitize simpleMode defaults true');
assert_eq($san4Low['lowercaseMode'], false, 'sanitize lowercaseMode defaults false');
assert_eq($san4Low['muted'], false, 'sanitize muted defaults false');
assert_eq($san4Low['idleViewMode'], 0, 'sanitize idleViewMode clamps -2 -> 0');

$syncExt1 = app19_handle_sync([
    'token' => $pToken,
    'prefs' => [
        'grade' => '3', 'mode' => 'normal', 'weakScope' => 'all', 'lastGradeMode' => 'normal',
        'part' => 2, 'pos' => 'noun', 'count' => 10, 'hintEnabled' => true,
        'simpleMode' => false, 'lowercaseMode' => false, 'muted' => true, 'idleViewMode' => 2,
    ],
    'prefsUpdatedAt' => 1760000001000,
], $pdo);
assert_eq($syncExt1['status'], 200, 'sync extended prefs status');
assert_eq($syncExt1['body']['prefs']['simpleMode'], false, 'sync saves simpleMode');
assert_eq($syncExt1['body']['prefs']['lowercaseMode'], false, 'sync saves lowercaseMode');
assert_eq($syncExt1['body']['prefs']['muted'], true, 'sync saves muted');
assert_eq($syncExt1['body']['prefs']['idleViewMode'], 2, 'sync saves idleViewMode');
$stExt = app19_handle_stats(['token' => $pToken], $pdo);
assert_eq($stExt['body']['prefs']['simpleMode'], false, 'stats returns simpleMode');
assert_eq($stExt['body']['prefs']['lowercaseMode'], false, 'stats returns lowercaseMode');
assert_eq($stExt['body']['prefs']['muted'], true, 'stats returns muted');
assert_eq($stExt['body']['prefs']['idleViewMode'], 2, 'stats returns idleViewMode');

// 旧 8 キークライアントからの部分送信（新しい prefsUpdatedAt）でも既存の新 4 キーが消えずに保持される
$syncLegacy8 = app19_handle_sync([
    'token' => $pToken,
    'prefs' => [
        'grade' => '2', 'mode' => 'pos', 'weakScope' => 'all', 'lastGradeMode' => 'pos',
        'part' => 0, 'pos' => 'verb', 'count' => 20, 'hintEnabled' => false,
    ],
    'prefsUpdatedAt' => 1760000002000,
], $pdo);
assert_eq($syncLegacy8['status'], 200, 'sync legacy 8-key status');
assert_eq($syncLegacy8['body']['prefs']['grade'], '2', 'legacy 8-key updates grade');
assert_eq($syncLegacy8['body']['prefs']['pos'], 'verb', 'legacy 8-key updates pos');
assert_eq($syncLegacy8['body']['prefs']['simpleMode'], false, 'legacy 8-key preserves existing simpleMode');
assert_eq($syncLegacy8['body']['prefs']['lowercaseMode'], false, 'legacy 8-key preserves existing lowercaseMode');
assert_eq($syncLegacy8['body']['prefs']['muted'], true, 'legacy 8-key preserves existing muted');
assert_eq($syncLegacy8['body']['prefs']['idleViewMode'], 2, 'legacy 8-key preserves existing idleViewMode');
assert_eq($syncLegacy8['body']['prefs']['posTier'], 'core', 'legacy 8-key defaults posTier to core');

// 40. 品詞別 tier 設定（posTier: core/extra）のサニタイズ・保存・取得・旧12キークライアント互換保持
$sanPosExtra = app19_sanitize_prefs(['mode' => 'pos', 'pos' => 'noun', 'posTier' => 'extra']);
assert_eq($sanPosExtra['posTier'], 'extra', 'sanitize posTier keeps extra');
$sanPosInvalid = app19_sanitize_prefs(['mode' => 'pos', 'posTier' => 'invalid']);
assert_eq($sanPosInvalid['posTier'], 'core', 'sanitize invalid posTier falls back to core');
$sanPosFallback = app19_sanitize_prefs(['grade' => '3'], ['posTier' => 'extra']);
assert_eq($sanPosFallback['posTier'], 'extra', 'sanitize missing posTier preserves existing extra');
$sanPosInvalidFallback = app19_sanitize_prefs(['grade' => '3'], ['posTier' => 'broken']);
assert_eq($sanPosInvalidFallback['posTier'], 'core', 'sanitize broken existing posTier falls back to core');

$syncPosTier = app19_handle_sync([
    'token' => $pToken,
    'prefs' => [
        'grade' => '3', 'mode' => 'pos', 'weakScope' => 'all', 'lastGradeMode' => 'pos',
        'part' => 0, 'pos' => 'noun', 'count' => 10, 'hintEnabled' => true,
        'simpleMode' => false, 'lowercaseMode' => false, 'muted' => true, 'idleViewMode' => 2,
        'posTier' => 'extra',
    ],
    'prefsUpdatedAt' => 1760000003000,
], $pdo);
assert_eq($syncPosTier['status'], 200, 'sync posTier extra status');
assert_eq($syncPosTier['body']['prefs']['posTier'], 'extra', 'sync saves posTier extra');
$stPosTier = app19_handle_stats(['token' => $pToken], $pdo);
assert_eq($stPosTier['body']['prefs']['posTier'], 'extra', 'stats returns saved posTier extra');

// 旧 12 キークライアントからの送信（posTier 欠損・新しい prefsUpdatedAt）でも既存 posTier=extra が保持される
$syncLegacy12 = app19_handle_sync([
    'token' => $pToken,
    'prefs' => [
        'grade' => '4', 'mode' => 'pos', 'weakScope' => 'all', 'lastGradeMode' => 'pos',
        'part' => 0, 'pos' => 'adj', 'count' => 20, 'hintEnabled' => true,
        'simpleMode' => true, 'lowercaseMode' => true, 'muted' => false, 'idleViewMode' => 1,
    ],
    'prefsUpdatedAt' => 1760000004000,
], $pdo);
assert_eq($syncLegacy12['status'], 200, 'sync legacy 12-key status');
assert_eq($syncLegacy12['body']['prefs']['grade'], '4', 'legacy 12-key updates grade');
assert_eq($syncLegacy12['body']['prefs']['pos'], 'adj', 'legacy 12-key updates pos');
assert_eq($syncLegacy12['body']['prefs']['posTier'], 'extra', 'legacy 12-key preserves existing posTier extra');

// 41. 旧スキーマ（omakase_cycles 列なし）DB への omakase_cycles_json / omakase_cycles_updated_at 冪等マイグレーション
$omkMigPath = $tmpDb . '.omakase.sqlite';
@unlink($omkMigPath);
$omkPdo = new PDO('sqlite:' . $omkMigPath);
$omkPdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
$omkPdo->exec("
    CREATE TABLE learners (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nickname TEXT NOT NULL UNIQUE,
        pin_hash TEXT NOT NULL,
        token_version INTEGER NOT NULL DEFAULT 0,
        prefs_json TEXT NOT NULL DEFAULT '',
        prefs_updated_at INTEGER NOT NULL DEFAULT 0,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
    );
    INSERT INTO learners (nickname, pin_hash, created_at, updated_at) VALUES ('周期旧生徒', 'x', 1, 2);
");
app19_migrate_schema($omkPdo);
$oCols = array_column($omkPdo->query('PRAGMA table_info(learners)')->fetchAll(PDO::FETCH_ASSOC), 'name');
assert_eq(in_array('omakase_cycles_json', $oCols, true), true, 'migration adds omakase_cycles_json column');
assert_eq(in_array('omakase_cycles_updated_at', $oCols, true), true, 'migration adds omakase_cycles_updated_at column');
$oRow = $omkPdo->query("SELECT omakase_cycles_json, omakase_cycles_updated_at FROM learners WHERE nickname = '周期旧生徒'")->fetch(PDO::FETCH_ASSOC);
assert_eq((string)($oRow['omakase_cycles_json'] ?? ''), '{}', 'migration backfills omakase_cycles_json={}');
assert_eq((int)($oRow['omakase_cycles_updated_at'] ?? -1), 0, 'migration backfills omakase_cycles_updated_at=0');
app19_migrate_schema($omkPdo);
$oCols2 = array_column($omkPdo->query('PRAGMA table_info(learners)')->fetchAll(PDO::FETCH_ASSOC), 'name');
assert_eq(count(array_keys($oCols2, 'omakase_cycles_json', true)), 1, 'omakase_cycles_json migration is idempotent');
assert_eq(count(array_keys($oCols2, 'omakase_cycles_updated_at', true)), 1, 'omakase_cycles_updated_at migration is idempotent');
$omkPdo = null;
@unlink($omkMigPath);

// 42. app19_sanitize_omakase_cycles / app19_merge_omakase_cycles（許可級・上限20・旧ID正規化・重複除去・cursorクランプ・級別LWW）
$manyIds = [];
for ($i = 1; $i <= 25; $i++) {
    $manyIds[] = 'e5:w' . $i . ':noun';
}
$sanCycles = app19_sanitize_omakase_cycles([
    '5' => [
        'wordIds' => ['e5:apple:noun', 'e4:one:other', 'e5:one:other', 'bad id!!', '', 'e5:dog:noun'],
        'cursor' => 99,
        'updatedAt' => 1760000100000,
    ],
    'pre2' => [
        'wordIds' => $manyIds,
        'cursor' => -5,
        'updatedAt' => -10,
    ],
    'invalid_grade' => [
        'wordIds' => ['e5:apple:noun'],
        'cursor' => 0,
        'updatedAt' => 100,
    ],
    '4' => [
        'wordIds' => [],
        'cursor' => 0,
        'updatedAt' => 100,
    ],
]);
assert_eq(array_map('strval', array_keys($sanCycles)), ['5', 'pre2'], 'sanitize keeps only valid non-empty grades');
assert_eq(str_starts_with(app19_encode_omakase_cycles(['5' => $sanCycles['5']]), '{"5":'), true, 'encode single numeric grade key as JSON object');
assert_eq($sanCycles['5']['wordIds'], ['e5:apple:noun', 'e5:one:other', 'e5:dog:noun'], 'sanitize canonicalizes old word_id and deduplicates');
assert_eq($sanCycles['5']['cursor'], 3, 'sanitize clamps cursor to wordIds count');
assert_eq($sanCycles['5']['updatedAt'], 1760000100000, 'sanitize keeps valid updatedAt');
assert_eq(count($sanCycles['pre2']['wordIds']), 20, 'sanitize caps wordIds at 20');
assert_eq($sanCycles['pre2']['cursor'], 0, 'sanitize clamps negative cursor to 0');
assert_eq($sanCycles['pre2']['updatedAt'], 0, 'sanitize clamps negative updatedAt to 0');

$mergedCycles = app19_merge_omakase_cycles(
    [
        '5' => ['wordIds' => ['e5:apple:noun', 'e5:dog:noun'], 'cursor' => 1, 'updatedAt' => 1000],
        '4' => ['wordIds' => ['e4:book:noun', 'e4:pen:noun'], 'cursor' => 1, 'updatedAt' => 2000],
    ],
    [
        '5' => ['wordIds' => ['e5:apple:noun', 'e5:dog:noun'], 'cursor' => 2, 'updatedAt' => 1000], // 同 updatedAt で cursor 大が勝つ
        '4' => ['wordIds' => ['e4:book:noun', 'e4:pen:noun'], 'cursor' => 2, 'updatedAt' => 1500], // 古い updatedAt は負ける
        '3' => ['wordIds' => ['e3:plan:noun'], 'cursor' => 0, 'updatedAt' => 3000],               // 新規級は追加
    ]
);
assert_eq($mergedCycles['5']['cursor'], 2, 'merge tie-breaks same updatedAt by larger cursor');
assert_eq($mergedCycles['4']['cursor'], 1, 'merge keeps newer server grade');
assert_eq($mergedCycles['4']['updatedAt'], 2000, 'merge keeps newer server updatedAt');
assert_eq($mergedCycles['3']['wordIds'], ['e3:plan:noun'], 'merge adds independent grade without clobbering');

// 43. record.php で omakaseCycle を同時保存（該当級のみマージ更新・他級維持・旧クライアント未送信で無変更）
$rpCyc = app19_handle_auth(['nickname' => '周期生徒F', 'pin' => '4321', 'mode' => 'register'], $pdo);
assert_eq($rpCyc['status'], 200, 'omakase cycle learner register status');
$cycToken = $rpCyc['body']['token'];
$stCyc0 = app19_handle_stats(['token' => $cycToken], $pdo);
assert_eq($stCyc0['body']['omakaseCycles'], [], 'stats initially returns empty omakaseCycles');
assert_eq($stCyc0['body']['omakaseCyclesUpdatedAt'], 0, 'stats initially returns omakaseCyclesUpdatedAt=0');

$recCyc1 = app19_handle_record([
    'token' => $cycToken,
    'word_id' => 'e5:apple:noun',
    'correct' => 1,
    'used_hint' => 0,
    'response_ms' => 1100,
    'omakaseCycle' => [
        'grade' => '5',
        'wordIds' => ['e5:apple:noun', 'e5:dog:noun', 'e5:cat:noun'],
        'cursor' => 1,
        'updatedAt' => 1760000500000,
    ],
], $pdo);
assert_eq($recCyc1['status'], 200, 'record with omakaseCycle status');
assert_eq($recCyc1['body']['omakaseCycle']['grade'] ?? null, '5', 'record returns omakaseCycle grade');
assert_eq($recCyc1['body']['omakaseCycle']['cursor'] ?? null, 1, 'record returns omakaseCycle cursor');

// 別級（grade=4）を record.php で更新しても grade=5 は消えない
$recCyc2 = app19_handle_record([
    'token' => $cycToken,
    'word_id' => 'e4:book:noun',
    'correct' => 0,
    'used_hint' => 0,
    'response_ms' => 1300,
    'omakaseCycle' => [
        'grade' => '4',
        'wordIds' => ['e4:book:noun', 'e4:pen:noun'],
        'cursor' => 1,
        'updatedAt' => 1760000500500,
    ],
], $pdo);
assert_eq($recCyc2['status'], 200, 'record second grade omakaseCycle status');

// 古い updatedAt の送信は巻き戻さない
$recCycStale = app19_handle_record([
    'token' => $cycToken,
    'word_id' => 'e5:dog:noun',
    'correct' => 1,
    'omakaseCycle' => [
        'grade' => '5',
        'wordIds' => ['e5:apple:noun', 'e5:dog:noun', 'e5:cat:noun'],
        'cursor' => 0,
        'updatedAt' => 1760000400000,
    ],
], $pdo);
assert_eq($recCycStale['body']['omakaseCycle']['cursor'] ?? null, 1, 'record does not rewind omakaseCycle with stale updatedAt');

// 旧クライアント（omakaseCycle 未送信）でも既存 omakaseCycles を壊さない
$recLegacyNoCycle = app19_handle_record([
    'token' => $cycToken,
    'word_id' => 'e5:cat:noun',
    'correct' => 1,
], $pdo);
assert_eq($recLegacyNoCycle['status'], 200, 'legacy record without omakaseCycle status');
assert_eq(array_key_exists('omakaseCycle', $recLegacyNoCycle['body']), false, 'legacy record omits omakaseCycle key');

$stCyc1 = app19_handle_stats(['token' => $cycToken], $pdo);
assert_eq($stCyc1['body']['omakaseCycles']['5']['cursor'] ?? null, 1, 'stats preserves grade 5 cycle');
assert_eq($stCyc1['body']['omakaseCycles']['4']['cursor'] ?? null, 1, 'stats preserves grade 4 cycle');
assert_eq($stCyc1['body']['omakaseCyclesUpdatedAt'], 1760000500500, 'stats returns max omakaseCyclesUpdatedAt');

// 44. sync.php の omakaseCycles 級別マージ＆旧クライアント未送信時の既存保持
$syncCyc1 = app19_handle_sync([
    'token' => $cycToken,
    'stats' => [],
    'sessions' => [],
    'omakaseCycles' => [
        '5' => ['wordIds' => ['e5:apple:noun', 'e5:dog:noun', 'e5:cat:noun'], 'cursor' => 2, 'updatedAt' => 1760000600000],
        'pre1' => ['wordIds' => ['ep1:alpha:noun', 'ep1:beta:noun'], 'cursor' => 1, 'updatedAt' => 1760000600100],
    ],
], $pdo);
assert_eq($syncCyc1['status'], 200, 'sync omakaseCycles status');
assert_eq($syncCyc1['body']['omakaseCycles']['5']['cursor'] ?? null, 2, 'sync updates grade 5 cursor');
assert_eq($syncCyc1['body']['omakaseCycles']['4']['cursor'] ?? null, 1, 'sync preserves untouched grade 4');
assert_eq($syncCyc1['body']['omakaseCycles']['pre1']['cursor'] ?? null, 1, 'sync adds grade pre1');
assert_eq($syncCyc1['body']['omakaseCyclesUpdatedAt'], 1760000600100, 'sync updates omakaseCyclesUpdatedAt');

// 旧クライアント（omakaseCycles 未送信）で sync してもサーバー保持値を維持して返却
$syncCycLegacy = app19_handle_sync([
    'token' => $cycToken,
    'stats' => [],
    'sessions' => [],
], $pdo);
assert_eq($syncCycLegacy['status'], 200, 'legacy sync without omakaseCycles status');
assert_eq($syncCycLegacy['body']['omakaseCycles']['5']['cursor'] ?? null, 2, 'legacy sync keeps grade 5');
assert_eq($syncCycLegacy['body']['omakaseCycles']['4']['cursor'] ?? null, 1, 'legacy sync keeps grade 4');
assert_eq($syncCycLegacy['body']['omakaseCycles']['pre1']['cursor'] ?? null, 1, 'legacy sync keeps grade pre1');

// 45. PRAGMA busy_timeout が 5000ms に設定されていること
$busyTimeout = (int)$pdo->query('PRAGMA busy_timeout')->fetchColumn();
assert_eq($busyTimeout, 5000, 'PRAGMA busy_timeout is 5000');

// 46. sync.php の partial: true チャンク分割送信（軽量応答・stats省略）→ 最終チャンクで全件マージ取得
$rpChunk = app19_handle_auth(['nickname' => 'チャンク生徒G', 'pin' => '7890', 'mode' => 'register'], $pdo);
assert_eq($rpChunk['status'], 200, 'chunk learner register status');
$chunkToken = (string)$rpChunk['body']['token'];
$chunkBaseMs = time() * 1000;

// 途中チャンク 1（2 語 + 不正キー 1 件は無視）
$part1 = app19_handle_sync([
    'token' => $chunkToken,
    'partial' => true,
    'stats' => [
        'e5:chunk1a:noun' => ['status' => 'learning', 'streak' => 1, 'weakClear' => 0, 'attempts' => 1, 'correct' => 1, 'wrong' => 0, 'avgMs' => 900, 'lastAt' => $chunkBaseMs],
        'e5:chunk1b:noun' => ['status' => 'weak', 'streak' => 0, 'weakClear' => 0, 'attempts' => 2, 'correct' => 1, 'wrong' => 1, 'avgMs' => 1200, 'lastAt' => $chunkBaseMs + 1],
        'invalid!!id' => ['status' => 'learning', 'attempts' => 1, 'lastAt' => $chunkBaseMs + 2],
    ],
], $pdo);
assert_eq($part1['status'], 200, 'partial chunk 1 status');
assert_eq($part1['body']['ok'], true, 'partial chunk 1 ok');
assert_eq($part1['body']['partial'], true, 'partial chunk 1 partial flag');
assert_eq($part1['body']['nickname'], 'チャンク生徒G', 'partial chunk 1 nickname');
assert_eq($part1['body']['mergedStats'], 2, 'partial chunk 1 mergedStats count');
assert_eq(array_key_exists('stats', $part1['body']), false, 'partial chunk 1 omits full stats');

// 途中チャンク 2（2 語）
$part2 = app19_handle_sync([
    'token' => $chunkToken,
    'partial' => true,
    'stats' => [
        'e5:chunk2a:verb' => ['status' => 'mastered', 'streak' => 3, 'weakClear' => 0, 'attempts' => 3, 'correct' => 3, 'wrong' => 0, 'avgMs' => 800, 'lastAt' => $chunkBaseMs + 10],
        'e5:chunk2b:adj' => ['status' => 'learning', 'streak' => 2, 'weakClear' => 0, 'attempts' => 2, 'correct' => 2, 'wrong' => 0, 'avgMs' => 1000, 'lastAt' => $chunkBaseMs + 11],
    ],
], $pdo);
assert_eq($part2['status'], 200, 'partial chunk 2 status');
assert_eq($part2['body']['partial'], true, 'partial chunk 2 partial flag');
assert_eq($part2['body']['mergedStats'], 2, 'partial chunk 2 mergedStats count');
assert_eq(array_key_exists('stats', $part2['body']), false, 'partial chunk 2 omits full stats');

// 最終チャンク（partial なし → 全 5 語が揃った完全応答）
$partFinal = app19_handle_sync([
    'token' => $chunkToken,
    'stats' => [
        'e5:chunk3a:noun' => ['status' => 'learning', 'streak' => 1, 'weakClear' => 0, 'attempts' => 1, 'correct' => 1, 'wrong' => 0, 'avgMs' => 950, 'lastAt' => $chunkBaseMs + 20],
    ],
    'sessions' => [
        ['at' => $chunkBaseMs + 30, 'grade' => '5', 'mode' => 'normal', 'part' => 1, 'pos' => '', 'total' => 10, 'correct' => 9, 'wpm' => 20.0, 'durationMs' => 25000],
    ],
], $pdo);
assert_eq($partFinal['status'], 200, 'final chunk status');
assert_eq($partFinal['body']['ok'], true, 'final chunk ok');
assert_eq(array_key_exists('partial', $partFinal['body']), false, 'final chunk omits partial flag');
assert_eq(count($partFinal['body']['stats']), 5, 'final chunk returns all 5 merged words');
assert_eq($partFinal['body']['stats']['e5:chunk1a:noun']['status'], 'learning', 'final chunk has chunk 1a');
assert_eq($partFinal['body']['stats']['e5:chunk1b:noun']['status'], 'weak', 'final chunk has chunk 1b');
assert_eq($partFinal['body']['stats']['e5:chunk2a:verb']['status'], 'mastered', 'final chunk has chunk 2a');
assert_eq($partFinal['body']['stats']['e5:chunk2b:adj']['status'], 'learning', 'final chunk has chunk 2b');
assert_eq($partFinal['body']['stats']['e5:chunk3a:noun']['status'], 'learning', 'final chunk has chunk 3a');
assert_eq(count($partFinal['body']['sessions']), 1, 'final chunk stores session');

// 一時ファイルの後片付け
if (is_dir($tmpBackupDir)) {
    $backupFiles = glob($tmpBackupDir . '/*');
    if (is_array($backupFiles)) {
        foreach ($backupFiles as $bf) @unlink($bf);
    }
    @rmdir($tmpBackupDir);
}
@unlink($tmpDb);
@unlink($tmpDb . '-wal');
@unlink($tmpDb . '-shm');
echo "ALL_PHP_API_TESTS_PASSED (46/46)\n";
