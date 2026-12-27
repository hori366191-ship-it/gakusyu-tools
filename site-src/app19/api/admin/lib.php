<?php
// app19 講師向けアカウント管理ページ 共通ライブラリ（さくらレンタルサーバー専用・CLIテスト可能）

declare(strict_types=1);

// ブラウザから直接リクエストされた場合は 403（CLI のテスト実行は許可）
if (PHP_SAPI !== 'cli' && realpath($_SERVER['SCRIPT_FILENAME'] ?? '') === __FILE__) {
    http_response_code(403);
    exit;
}

require_once dirname(__DIR__) . '/db.php';

// 管理画面が利用可能か（未設定なら全操作 fail-closed）
function app19_admin_is_configured(array $cfg): bool {
    $hash = (string)($cfg['admin_password_hash'] ?? '');
    if ($hash === '') return false;
    $info = password_get_info($hash);
    $algo = $info['algo'] ?? null;
    return $algo !== null && $algo !== 0 && $algo !== '';
}

function app19_admin_https_detected(): bool {
    if (!empty($_SERVER['HTTPS']) && strtolower((string)$_SERVER['HTTPS']) !== 'off') return true;
    if ((string)($_SERVER['SERVER_PORT'] ?? '') === '443') return true;
    return strtolower((string)($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '')) === 'https';
}

function app19_admin_send_security_headers(): void {
    if (PHP_SAPI === 'cli') return;
    header('X-Robots-Tag: noindex, nofollow, noarchive');
    header('X-Frame-Options: DENY');
    header('X-Content-Type-Options: nosniff');
    header('Referrer-Policy: no-referrer');
    header('Cache-Control: no-store, no-cache, must-revalidate, private');
    header('Pragma: no-cache');
    header("Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; form-action 'self'; frame-ancestors 'none'; base-uri 'none'");
}

function app19_admin_session_start(): void {
    if (PHP_SAPI === 'cli') return;
    if (session_status() === PHP_SESSION_ACTIVE) return;
    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    ini_set('session.cookie_httponly', '1');
    $path = str_replace('\\', '/', dirname((string)($_SERVER['SCRIPT_NAME'] ?? '/')));
    if ($path === '.' || $path === '') $path = '/';
    session_name('app19admin');
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => $path,
        'httponly' => true,
        'secure' => app19_admin_https_detected(),
        'samesite' => 'Lax',
    ]);
    session_start();
}

function app19_admin_login_success(array $cfg, ?int $now = null): void {
    if (session_status() !== PHP_SESSION_ACTIVE) return;
    session_regenerate_id(true);
    $_SESSION['admin_authed'] = true;
    $_SESSION['admin_last_activity'] = $now ?? time();
    unset($_SESSION['admin_csrf'], $_SESSION['admin_flash_pin']);
}

function app19_admin_logout(): void {
    if (session_status() !== PHP_SESSION_ACTIVE) return;
    unset(
        $_SESSION['admin_authed'],
        $_SESSION['admin_last_activity'],
        $_SESSION['admin_csrf'],
        $_SESSION['admin_flash_pin']
    );
    session_regenerate_id(true);
}

function app19_admin_is_logged_in(array $cfg, ?int $now = null): bool {
    if (session_status() !== PHP_SESSION_ACTIVE) return false;
    if (empty($_SESSION['admin_authed'])) return false;
    $now = $now ?? time();
    $ttl = (int)($cfg['admin_session_ttl_sec'] ?? 1800);
    if ($ttl <= 0) $ttl = 1800;
    $last = (int)($_SESSION['admin_last_activity'] ?? 0);
    if ($last <= 0 || ($now - $last) > $ttl) {
        app19_admin_logout();
        $_SESSION['admin_error'] = '無操作のため自動的にログアウトしました。再度ログインしてください。';
        return false;
    }
    $_SESSION['admin_last_activity'] = $now;
    return true;
}

function app19_admin_csrf_token(): string {
    if (session_status() !== PHP_SESSION_ACTIVE) return '';
    if (empty($_SESSION['admin_csrf']) || !is_string($_SESSION['admin_csrf'])) {
        $_SESSION['admin_csrf'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['admin_csrf'];
}

function app19_admin_csrf_verify(mixed $token): bool {
    if (session_status() !== PHP_SESSION_ACTIVE) return false;
    $expected = $_SESSION['admin_csrf'] ?? '';
    if (!is_string($expected) || $expected === '') return false;
    if (!is_string($token) || $token === '') return false;
    return hash_equals($expected, $token);
}

// 監査ログ記録（平文 PIN・パスワードは絶対に渡さないこと）
function app19_admin_audit(
    PDO $pdo,
    string $action,
    ?int $targetLearnerId,
    string $targetNickname,
    string $detail,
    string $ipHash,
    ?int $now = null
): void {
    $stmt = $pdo->prepare('
        INSERT INTO admin_audit_logs (action, target_learner_id, target_nickname, detail, ip_hash, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
    ');
    $stmt->bindValue(1, $action, PDO::PARAM_STR);
    if ($targetLearnerId === null) {
        $stmt->bindValue(2, null, PDO::PARAM_NULL);
    } else {
        $stmt->bindValue(2, $targetLearnerId, PDO::PARAM_INT);
    }
    $stmt->bindValue(3, $targetNickname, PDO::PARAM_STR);
    $stmt->bindValue(4, $detail, PDO::PARAM_STR);
    $stmt->bindValue(5, $ipHash, PDO::PARAM_STR);
    $stmt->bindValue(6, $now ?? time(), PDO::PARAM_INT);
    $stmt->execute();
}

// 講師ログイン検証（10分窓・5回失敗で429ロック）
function app19_admin_verify_login(PDO $pdo, array $cfg, string $password, string $ipHash, ?int $now = null): array {
    if (!app19_admin_is_configured($cfg)) {
        return ['status' => 503, 'ok' => false, 'error' => 'not_configured'];
    }
    $now = $now ?? time();
    $window = 600;
    $maxFails = 5;
    $key = 'admin_login:' . $ipHash;

    $stmt = $pdo->prepare('SELECT window_start, count FROM rate_limits WHERE ip_key = ?');
    $stmt->execute([$key]);
    $row = $stmt->fetch();
    if ($row && ($now - (int)$row['window_start']) < $window && (int)$row['count'] >= $maxFails) {
        $retry = max(1, $window - ($now - (int)$row['window_start']));
        app19_admin_audit($pdo, 'admin_login_locked', null, '', 'retry_after=' . $retry, $ipHash, $now);
        return ['status' => 429, 'ok' => false, 'error' => 'too_many_attempts', 'retry_after' => $retry];
    }

    $stored = (string)($cfg['admin_password_hash'] ?? '');
    if (password_verify($password, $stored)) {
        $del = $pdo->prepare('DELETE FROM rate_limits WHERE ip_key = ?');
        $del->execute([$key]);
        app19_admin_audit($pdo, 'admin_login_ok', null, '', '', $ipHash, $now);
        return ['status' => 200, 'ok' => true];
    }

    if (!$row || ($now - (int)$row['window_start']) >= $window) {
        $windowStart = $now;
        $fails = 1;
        $up = $pdo->prepare('REPLACE INTO rate_limits (ip_key, window_start, count) VALUES (?, ?, ?)');
        $up->execute([$key, $windowStart, $fails]);
    } else {
        $windowStart = (int)$row['window_start'];
        $fails = (int)$row['count'] + 1;
        $up = $pdo->prepare('UPDATE rate_limits SET count = ? WHERE ip_key = ?');
        $up->execute([$fails, $key]);
    }
    app19_admin_audit($pdo, 'admin_login_fail', null, '', 'fails=' . $fails, $ipHash, $now);
    if ($fails >= $maxFails) {
        $retry = max(1, $window - ($now - $windowStart));
        app19_admin_audit($pdo, 'admin_login_locked', null, '', 'retry_after=' . $retry, $ipHash, $now);
        return ['status' => 429, 'ok' => false, 'error' => 'too_many_attempts', 'retry_after' => $retry];
    }
    return ['status' => 401, 'ok' => false, 'error' => 'invalid_password', 'remaining' => $maxFails - $fails];
}

// 生徒一覧（学習語数・習得/苦手・セッション数・最終利用を集計して返す）
function app19_admin_list_learners(PDO $pdo, string $query = '', string $sort = 'updated_desc', int $limit = 200): array {
    $sorts = [
        'updated_desc' => 'l.updated_at DESC, l.id DESC',
        'created_desc' => 'l.created_at DESC, l.id DESC',
        'nick_asc' => 'l.nickname COLLATE NOCASE ASC, l.id ASC',
        'words_desc' => 'word_count DESC, l.updated_at DESC, l.id DESC',
    ];
    $orderBy = $sorts[$sort] ?? $sorts['updated_desc'];
    $limit = max(1, min(500, $limit));

    $sql = "
        SELECT l.id, l.nickname, l.created_at, l.updated_at, l.token_version,
            COALESCE(ws.word_count, 0) AS word_count,
            COALESCE(ws.mastered_count, 0) AS mastered_count,
            COALESCE(ws.weak_count, 0) AS weak_count,
            COALESCE(ws.last_learn_at, 0) AS last_learn_at,
            COALESCE(ss.session_count, 0) AS session_count,
            COALESCE(ss.last_played_at, 0) AS last_played_at
        FROM learners l
        LEFT JOIN (
            SELECT learner_id,
                COUNT(*) AS word_count,
                SUM(CASE WHEN status = 'mastered' THEN 1 ELSE 0 END) AS mastered_count,
                SUM(CASE WHEN status = 'weak' THEN 1 ELSE 0 END) AS weak_count,
                MAX(last_at) AS last_learn_at
            FROM word_stats
            GROUP BY learner_id
        ) ws ON ws.learner_id = l.id
        LEFT JOIN (
            SELECT learner_id,
                COUNT(*) AS session_count,
                MAX(played_at) AS last_played_at
            FROM sessions
            GROUP BY learner_id
        ) ss ON ss.learner_id = l.id
    ";
    $params = [];
    $q = trim($query);
    if ($q !== '') {
        $escaped = strtr($q, ['\\' => '\\\\', '%' => '\\%', '_' => '\\_']);
        $sql .= " WHERE l.nickname LIKE :q ESCAPE '\\' ";
        $params[':q'] = '%' . $escaped . '%';
    }
    $sql .= " ORDER BY {$orderBy} LIMIT {$limit}";
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);

    $rows = [];
    foreach ($stmt->fetchAll() as $r) {
        $lastLearn = (int)$r['last_learn_at'];
        $lastPlayed = (int)$r['last_played_at'];
        if ($lastLearn > 0) $lastLearn = (int)floor($lastLearn / 1000);
        if ($lastPlayed > 0) $lastPlayed = (int)floor($lastPlayed / 1000);
        $updatedAt = (int)$r['updated_at'];
        $rows[] = [
            'id' => (int)$r['id'],
            'nickname' => (string)$r['nickname'],
            'created_at' => (int)$r['created_at'],
            'updated_at' => $updatedAt,
            'token_version' => (int)$r['token_version'],
            'word_count' => (int)$r['word_count'],
            'mastered_count' => (int)$r['mastered_count'],
            'weak_count' => (int)$r['weak_count'],
            'last_learn_at' => $lastLearn,
            'session_count' => (int)$r['session_count'],
            'last_played_at' => $lastPlayed,
            'last_active_at' => max($updatedAt, $lastLearn, $lastPlayed),
        ];
    }
    return $rows;
}

function app19_admin_summary(PDO $pdo, array $cfg): array {
    $learnerCount = (int)$pdo->query('SELECT COUNT(*) FROM learners')->fetchColumn();
    $wordRecordCount = (int)$pdo->query('SELECT COUNT(*) FROM word_stats')->fetchColumn();
    $sessionCount = (int)$pdo->query('SELECT COUNT(*) FROM sessions')->fetchColumn();
    $dbPath = (string)($cfg['db_path'] ?? '');
    $dbSize = ($dbPath !== '' && is_file($dbPath)) ? (int)filesize($dbPath) : 0;
    $walPath = $dbPath !== '' ? $dbPath . '-wal' : '';
    $walSize = ($walPath !== '' && is_file($walPath)) ? (int)filesize($walPath) : 0;
    $backups = app19_admin_list_backups($cfg);
    return [
        'learner_count' => $learnerCount,
        'word_record_count' => $wordRecordCount,
        'session_count' => $sessionCount,
        'db_size' => $dbSize,
        'wal_size' => $walSize,
        'backup_count' => count($backups),
        'latest_backup' => $backups[0] ?? null,
    ];
}

function app19_admin_generate_pin(int $digits = 4): string {
    $digits = max(1, min(6, $digits));
    $max = (10 ** $digits) - 1;
    return str_pad((string)random_int(0, $max), $digits, '0', STR_PAD_LEFT);
}

// PIN 再設定（旧トークンも即時失効させる。平文 PIN は戻り値のみ・ログへ残さない）
function app19_admin_reset_pin(PDO $pdo, int $learnerId, string $newPin, string $ipHash): array {
    $norm = app19_normalize_pin($newPin);
    if ($norm === null) {
        return ['ok' => false, 'error' => 'invalid_pin'];
    }
    $sel = $pdo->prepare('SELECT id, nickname, token_version FROM learners WHERE id = ?');
    $sel->execute([$learnerId]);
    $row = $sel->fetch();
    if (!$row) {
        return ['ok' => false, 'error' => 'not_found'];
    }
    $now = time();
    $newVersion = (int)$row['token_version'] + 1;
    $hash = password_hash($norm, PASSWORD_DEFAULT);
    $up = $pdo->prepare('UPDATE learners SET pin_hash = ?, token_version = token_version + 1, updated_at = ? WHERE id = ?');
    $up->execute([$hash, $now, $learnerId]);
    app19_admin_audit($pdo, 'pin_reset', $learnerId, (string)$row['nickname'], 'token_version=' . $newVersion, $ipHash, $now);
    return [
        'ok' => true,
        'nickname' => (string)$row['nickname'],
        'new_pin' => $norm,
        'token_version' => $newVersion,
    ];
}

function app19_admin_revoke_tokens(PDO $pdo, int $learnerId, string $ipHash): array {
    $sel = $pdo->prepare('SELECT id, nickname, token_version FROM learners WHERE id = ?');
    $sel->execute([$learnerId]);
    $row = $sel->fetch();
    if (!$row) {
        return ['ok' => false, 'error' => 'not_found'];
    }
    $newVersion = (int)$row['token_version'] + 1;
    $up = $pdo->prepare('UPDATE learners SET token_version = token_version + 1 WHERE id = ?');
    $up->execute([$learnerId]);
    app19_admin_audit($pdo, 'token_revoke', $learnerId, (string)$row['nickname'], 'token_version=' . $newVersion, $ipHash);
    return ['ok' => true, 'nickname' => (string)$row['nickname'], 'token_version' => $newVersion];
}

function app19_admin_delete_learner(PDO $pdo, int $learnerId, string $confirmNickname, string $ipHash): array {
    $sel = $pdo->prepare('SELECT id, nickname FROM learners WHERE id = ?');
    $sel->execute([$learnerId]);
    $row = $sel->fetch();
    if (!$row) {
        return ['ok' => false, 'error' => 'not_found'];
    }
    if ($confirmNickname !== (string)$row['nickname']) {
        return ['ok' => false, 'error' => 'nickname_mismatch'];
    }
    $wc = $pdo->prepare('SELECT COUNT(*) FROM word_stats WHERE learner_id = ?');
    $wc->execute([$learnerId]);
    $wordCount = (int)$wc->fetchColumn();
    $sc = $pdo->prepare('SELECT COUNT(*) FROM sessions WHERE learner_id = ?');
    $sc->execute([$learnerId]);
    $sessionCount = (int)$sc->fetchColumn();
    try {
        $del = $pdo->prepare('DELETE FROM learners WHERE id = ?');
        $del->execute([$learnerId]);
    } catch (Throwable $e) {
        return ['ok' => false, 'error' => 'delete_failed'];
    }
    app19_admin_audit(
        $pdo,
        'learner_delete',
        $learnerId,
        (string)$row['nickname'],
        'words=' . $wordCount . ',sessions=' . $sessionCount,
        $ipHash
    );
    return [
        'ok' => true,
        'nickname' => (string)$row['nickname'],
        'deleted_words' => $wordCount,
        'deleted_sessions' => $sessionCount,
    ];
}

function app19_admin_list_backups(array $cfg): array {
    $dir = trim((string)($cfg['admin_backup_dir'] ?? ''));
    if ($dir === '' || !is_dir($dir)) return [];
    $entries = @scandir($dir);
    if (!is_array($entries)) return [];
    $items = [];
    foreach ($entries as $name) {
        if (!preg_match('/^app19-admin-.*\.(sqlite|bak)$/', $name)) continue;
        $path = $dir . DIRECTORY_SEPARATOR . $name;
        if (!is_file($path)) continue;
        $items[] = [
            'name' => $name,
            'path' => $path,
            'size' => (int)filesize($path),
            'mtime' => (int)filemtime($path),
        ];
    }
    usort($items, static function (array $a, array $b): int {
        if ($a['mtime'] === $b['mtime']) return strcmp($b['name'], $a['name']);
        return $b['mtime'] <=> $a['mtime'];
    });
    return $items;
}

function app19_admin_create_backup(PDO $pdo, array $cfg, string $ipHash): array {
    $dir = trim((string)($cfg['admin_backup_dir'] ?? ''));
    if ($dir === '') return ['ok' => false, 'error' => 'backup_dir_unset'];
    if (!is_dir($dir)) {
        @mkdir($dir, 0700, true);
    }
    if (!is_dir($dir) || !is_writable($dir)) {
        return ['ok' => false, 'error' => 'backup_dir_unwritable'];
    }
    $base = 'app19-admin-' . date('Ymd-His');
    $name = $base . '.sqlite';
    $dest = $dir . DIRECTORY_SEPARATOR . $name;
    if (file_exists($dest)) {
        $name = $base . '-' . bin2hex(random_bytes(3)) . '.sqlite';
        $dest = $dir . DIRECTORY_SEPARATOR . $name;
    }
    if (file_exists($dest)) {
        return ['ok' => false, 'error' => 'backup_exists'];
    }

    $ok = false;
    try {
        $pdo->exec('VACUUM INTO ' . $pdo->quote($dest));
        clearstatcache(true, $dest);
        $ok = is_file($dest) && filesize($dest) > 0;
    } catch (Throwable $e) {
        $ok = false;
    }
    if (!$ok) {
        try {
            if (is_file($dest)) @unlink($dest);
            // バックアップ用チェックポイント（失敗してもコピー自体は試みる）
            try {
                $pdo->exec('PRAGMA wal_checkpoint(TRUNCATE)');
            } catch (Throwable $e) {
                // 続行してメインファイルをコピーする
            }
            $src = (string)($cfg['db_path'] ?? '');
            if ($src === '' || !is_file($src)) return ['ok' => false, 'error' => 'source_missing'];
            if (!@copy($src, $dest)) return ['ok' => false, 'error' => 'copy_failed'];
            clearstatcache(true, $dest);
            $ok = is_file($dest) && filesize($dest) > 0;
        } catch (Throwable $e) {
            $ok = false;
        }
    }
    if (!$ok) {
        if (is_file($dest)) @unlink($dest);
        return ['ok' => false, 'error' => 'backup_failed'];
    }
    @chmod($dest, 0600);

    // 自動作成バックアップは最新20件を保持
    $realDir = realpath($dir);
    $files = [];
    $entries = @scandir($dir);
    if (is_array($entries)) {
        foreach ($entries as $n) {
            if (!preg_match('/^app19-admin-.*\.sqlite$/', $n)) continue;
            $p = $dir . DIRECTORY_SEPARATOR . $n;
            if (!is_file($p)) continue;
            $files[] = ['path' => $p, 'mtime' => (int)filemtime($p)];
        }
    }
    usort($files, static function (array $a, array $b): int {
        if ($a['mtime'] === $b['mtime']) return strcmp(basename($b['path']), basename($a['path']));
        return $b['mtime'] <=> $a['mtime'];
    });
    if (count($files) > 20) {
        foreach (array_slice($files, 20) as $old) {
            $realOld = realpath($old['path']);
            if ($realDir !== false && $realOld !== false && strpos($realOld, $realDir . DIRECTORY_SEPARATOR) === 0) {
                @unlink($old['path']);
            }
        }
    }

    app19_admin_audit($pdo, 'db_backup', null, '', $name, $ipHash);
    return [
        'ok' => true,
        'file' => $name,
        'path' => $dest,
        'size' => (int)filesize($dest),
    ];
}

function app19_admin_list_audit_logs(PDO $pdo, int $limit = 30): array {
    $limit = max(1, min(200, $limit));
    $stmt = $pdo->query("
        SELECT id, action, target_learner_id, target_nickname, detail, ip_hash, created_at
        FROM admin_audit_logs
        ORDER BY id DESC
        LIMIT {$limit}
    ");
    $rows = [];
    foreach ($stmt->fetchAll() as $r) {
        $rows[] = [
            'id' => (int)$r['id'],
            'action' => (string)$r['action'],
            'target_learner_id' => $r['target_learner_id'] === null ? null : (int)$r['target_learner_id'],
            'target_nickname' => (string)$r['target_nickname'],
            'detail' => (string)$r['detail'],
            'ip_hash' => (string)$r['ip_hash'],
            'created_at' => (int)$r['created_at'],
        ];
    }
    return $rows;
}
