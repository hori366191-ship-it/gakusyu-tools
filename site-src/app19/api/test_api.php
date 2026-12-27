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
echo "ALL_PHP_API_TESTS_PASSED (31/31)\n";
