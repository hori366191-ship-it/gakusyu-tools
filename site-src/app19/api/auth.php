<?php
// app19 生徒ログイン・新規登録（ニックネーム＋4〜6桁英数字PIN・大文字正規化・個人情報非保持）

declare(strict_types=1);
require_once __DIR__ . '/db.php';

function app19_handle_auth(array $in, PDO $pdo): array {
    $modeRaw = isset($in['mode']) ? trim((string)$in['mode']) : '';
    $mode = $modeRaw === '' ? 'auto' : $modeRaw;
    if (!in_array($mode, ['register', 'login', 'auto'], true)) {
        return ['status' => 400, 'body' => ['ok' => false, 'error' => 'invalid_mode']];
    }

    $nick = app19_validate_nickname((string)($in['nickname'] ?? ''));
    // 大文字・小文字を区別しない（既存4桁数字PINは不変）
    $pin = app19_normalize_pin((string)($in['pin'] ?? ''));
    if ($nick === '' || $pin === null) {
        return ['status' => 400, 'body' => ['ok' => false, 'error' => 'invalid_credentials_format']];
    }

    $stmt = $pdo->prepare('SELECT id, nickname, pin_hash, token_version FROM learners WHERE nickname = ?');
    $stmt->execute([$nick]);
    $row = $stmt->fetch();
    $now = time();

    if ($mode === 'register') {
        if ($row) {
            return ['status' => 409, 'body' => ['ok' => false, 'error' => 'nickname_taken']];
        }
        $hash = password_hash($pin, PASSWORD_DEFAULT);
        try {
            $ins = $pdo->prepare('INSERT INTO learners (nickname, pin_hash, created_at, updated_at) VALUES (?, ?, ?, ?)');
            $ins->execute([$nick, $hash, $now, $now]);
        } catch (PDOException $e) {
            return ['status' => 409, 'body' => ['ok' => false, 'error' => 'nickname_taken']];
        }
        $lid = (int)$pdo->lastInsertId();
        return [
            'status' => 200,
            'body' => [
                'ok' => true,
                'created' => true,
                'learner_id' => $lid,
                'nickname' => $nick,
                'token' => app19_issue_token($lid, $nick, 0),
            ],
        ];
    }

    if ($mode === 'login') {
        if (!$row) {
            return ['status' => 404, 'body' => ['ok' => false, 'error' => 'not_found']];
        }
        if (!password_verify($pin, (string)$row['pin_hash'])) {
            return ['status' => 401, 'body' => ['ok' => false, 'error' => 'pin_mismatch']];
        }
        $lid = (int)$row['id'];
        $up = $pdo->prepare('UPDATE learners SET updated_at = ? WHERE id = ?');
        $up->execute([$now, $lid]);
        return [
            'status' => 200,
            'body' => [
                'ok' => true,
                'created' => false,
                'learner_id' => $lid,
                'nickname' => (string)$row['nickname'],
                'token' => app19_issue_token($lid, (string)$row['nickname'], (int)$row['token_version']),
            ],
        ];
    }

    // 後方互換の auto モード（mode 省略時：未登録なら作成、既存ならPIN照合ログイン）
    if ($row) {
        if (!password_verify($pin, (string)$row['pin_hash'])) {
            return ['status' => 401, 'body' => ['ok' => false, 'error' => 'pin_mismatch']];
        }
        $lid = (int)$row['id'];
        $up = $pdo->prepare('UPDATE learners SET updated_at = ? WHERE id = ?');
        $up->execute([$now, $lid]);
        return [
            'status' => 200,
            'body' => [
                'ok' => true,
                'created' => false,
                'learner_id' => $lid,
                'nickname' => (string)$row['nickname'],
                'token' => app19_issue_token($lid, (string)$row['nickname'], (int)$row['token_version']),
            ],
        ];
    }

    $hash = password_hash($pin, PASSWORD_DEFAULT);
    $ins = $pdo->prepare('INSERT INTO learners (nickname, pin_hash, created_at, updated_at) VALUES (?, ?, ?, ?)');
    $ins->execute([$nick, $hash, $now, $now]);
    $lid = (int)$pdo->lastInsertId();
    return [
        'status' => 200,
        'body' => [
            'ok' => true,
            'created' => true,
            'learner_id' => $lid,
            'nickname' => $nick,
            'token' => app19_issue_token($lid, $nick, 0),
        ],
    ];
}

if (PHP_SAPI !== 'cli' && realpath($_SERVER['SCRIPT_FILENAME'] ?? '') === __FILE__) {
    app19_send_cors();
    $pdo = app19_db();
    if (!app19_check_rate_limit($pdo)) app19_json(['ok' => false, 'error' => 'rate_limited'], 429);
    $res = app19_handle_auth(app19_read_json(), $pdo);
    app19_json($res['body'], $res['status']);
}
