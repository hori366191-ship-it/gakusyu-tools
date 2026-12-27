<?php
// app19 PHP + SQLite3 API オフライン結合テスト（一時DBで全エンドポイント＆苦手昇格ルールを自動検証）

declare(strict_types=1);

$tmpDb = sys_get_temp_dir() . '/app19_api_test_' . getmypid() . '.sqlite';
@unlink($tmpDb);
@unlink($tmpDb . '-wal');
@unlink($tmpDb . '-shm');
putenv('APP19_DB_PATH=' . $tmpDb);
putenv('APP19_TOKEN_SECRET=test-secret-key-app19-2026');

require_once __DIR__ . '/auth.php';
require_once __DIR__ . '/record.php';
require_once __DIR__ . '/sync.php';

function assert_eq($actual, $expected, string $label): void {
    if ($actual !== $expected) {
        fwrite(STDERR, "FAIL [$label]: expected=" . json_encode($expected) . " actual=" . json_encode($actual) . "\n");
        exit(1);
    }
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

@unlink($tmpDb);
@unlink($tmpDb . '-wal');
@unlink($tmpDb . '-shm');
echo "ALL_PHP_API_TESTS_PASSED (19/19)\n";
