<?php
// app19 共通DB接続・スキーマ初期化・CORS・トークン認証・レートリミット

declare(strict_types=1);

function app19_config(): array {
    static $cfg = null;
    if ($cfg !== null) return $cfg;
    $local = __DIR__ . '/config.php';
    $cfg = file_exists($local) ? require $local : require __DIR__ . '/config.example.php';
    return $cfg;
}

function app19_send_cors(): void {
    if (PHP_SAPI === 'cli') return;
    $cfg = app19_config();
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if ($origin !== '' && in_array($origin, $cfg['allowed_origins'], true)) {
        header('Access-Control-Allow-Origin: ' . $origin);
        header('Vary: Origin');
    }
    header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type');
    header('Content-Type: application/json; charset=utf-8');
    if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
        http_response_code(204);
        exit;
    }
}

function app19_json(array $data, int $status = 200): void {
    if (PHP_SAPI !== 'cli') {
        http_response_code($status);
    }
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    if (PHP_SAPI !== 'cli') {
        exit;
    }
}

function app19_read_json(): array {
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') return [];
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}

function app19_db(): PDO {
    static $pdo = null;
    $cfg = app19_config();
    $path = $cfg['db_path'];
    if ($pdo !== null && ($pdo->getAttribute(PDO::ATTR_DRIVER_NAME) === 'sqlite')) {
        return $pdo;
    }
    $dir = dirname($path);
    if (!is_dir($dir)) {
        mkdir($dir, 0700, true);
    }
    $pdo = new PDO('sqlite:' . $path, null, null, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);
    $pdo->exec('PRAGMA journal_mode = WAL;');
    $pdo->exec('PRAGMA foreign_keys = ON;');
    $pdo->exec('
        CREATE TABLE IF NOT EXISTS learners (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nickname TEXT NOT NULL UNIQUE,
            pin_hash TEXT NOT NULL,
            created_at INTEGER NOT NULL,
            updated_at INTEGER NOT NULL
        );
        CREATE TABLE IF NOT EXISTS word_stats (
            learner_id INTEGER NOT NULL,
            word_id TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT "new",
            correct_streak INTEGER NOT NULL DEFAULT 0,
            weak_clear_streak INTEGER NOT NULL DEFAULT 0,
            attempts INTEGER NOT NULL DEFAULT 0,
            correct INTEGER NOT NULL DEFAULT 0,
            wrong INTEGER NOT NULL DEFAULT 0,
            avg_ms INTEGER NOT NULL DEFAULT 0,
            last_at INTEGER NOT NULL DEFAULT 0,
            PRIMARY KEY (learner_id, word_id),
            FOREIGN KEY (learner_id) REFERENCES learners(id) ON DELETE CASCADE
        );
        CREATE TABLE IF NOT EXISTS sessions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            learner_id INTEGER NOT NULL,
            grade TEXT NOT NULL,
            mode TEXT NOT NULL,
            part INTEGER NOT NULL DEFAULT 0,
            pos TEXT NOT NULL DEFAULT "",
            total_q INTEGER NOT NULL,
            correct_q INTEGER NOT NULL,
            wpm REAL NOT NULL DEFAULT 0,
            duration_ms INTEGER NOT NULL DEFAULT 0,
            played_at INTEGER NOT NULL,
            FOREIGN KEY (learner_id) REFERENCES learners(id) ON DELETE CASCADE
        );
        CREATE TABLE IF NOT EXISTS rate_limits (
            ip_key TEXT PRIMARY KEY,
            window_start INTEGER NOT NULL,
            count INTEGER NOT NULL
        );
    ');
    return $pdo;
}

function app19_check_rate_limit(PDO $pdo): bool {
    if (PHP_SAPI === 'cli') return true;
    $cfg = app19_config();
    $limit = (int)($cfg['rate_limit_per_min'] ?? 120);
    $ip = hash('sha256', (string)($_SERVER['REMOTE_ADDR'] ?? 'unknown'));
    $now = time();
    $stmt = $pdo->prepare('SELECT window_start, count FROM rate_limits WHERE ip_key = ?');
    $stmt->execute([$ip]);
    $row = $stmt->fetch();
    if (!$row || ($now - (int)$row['window_start']) >= 60) {
        $up = $pdo->prepare('REPLACE INTO rate_limits (ip_key, window_start, count) VALUES (?, ?, 1)');
        $up->execute([$ip, $now]);
        return true;
    }
    $cnt = (int)$row['count'] + 1;
    if ($cnt > $limit) return false;
    $up = $pdo->prepare('UPDATE rate_limits SET count = ? WHERE ip_key = ?');
    $up->execute([$cnt, $ip]);
    return true;
}

function app19_issue_token(int $learnerId, string $nickname): string {
    $cfg = app19_config();
    $exp = time() + (int)$cfg['token_ttl_sec'];
    $payload = rtrim(strtr(base64_encode(json_encode([
        'lid' => $learnerId,
        'nick' => $nickname,
        'exp' => $exp,
    ], JSON_UNESCAPED_UNICODE)), '+/', '-_'), '=');
    $sig = hash_hmac('sha256', $payload, $cfg['token_secret']);
    return $payload . '.' . $sig;
}

function app19_verify_token(string $token): ?array {
    $parts = explode('.', $token, 2);
    if (count($parts) !== 2) return null;
    [$payload, $sig] = $parts;
    $cfg = app19_config();
    $expected = hash_hmac('sha256', $payload, $cfg['token_secret']);
    if (!hash_equals($expected, $sig)) return null;
    $raw = base64_decode(strtr($payload, '-_', '+/'), true);
    if ($raw === false) return null;
    $data = json_decode($raw, true);
    if (!is_array($data) || empty($data['lid']) || (int)($data['exp'] ?? 0) < time()) return null;
    return ['learner_id' => (int)$data['lid'], 'nickname' => (string)($data['nick'] ?? '')];
}

function app19_validate_nickname(string $nick): string {
    $n = trim($nick);
    $len = function_exists('mb_strlen') ? mb_strlen($n, 'UTF-8') : strlen($n);
    if ($len < 1 || $len > 16) return '';
    if (preg_match('/[\x00-\x1F\x7F]/', $n)) return '';
    return $n;
}

function app19_validate_word_id(string $wid): bool {
    return (bool)preg_match('/^[a-z0-9:_-]{3,64}$/i', $wid);
}

// 単語ごとの正誤更新ロジック（フロントと同一の確定ルール：誤答→苦手入り、ノーヒント2連続正解→苦手卒業）
function app19_apply_answer_state(array $cur, bool $isCorrect, bool $usedHint, int $responseMs, int $nowMs): array {
    $status = (string)($cur['status'] ?? 'new');
    $streak = (int)($cur['correct_streak'] ?? 0);
    $weakClear = (int)($cur['weak_clear_streak'] ?? 0);
    $attempts = (int)($cur['attempts'] ?? 0) + 1;
    $correct = (int)($cur['correct'] ?? 0);
    $wrong = (int)($cur['wrong'] ?? 0);
    $prevAvg = (int)($cur['avg_ms'] ?? 0);
    $ms = max(100, min(60000, $responseMs));
    $avgMs = $attempts <= 1 ? $ms : (int)round(($prevAvg * ($attempts - 1) + $ms) / $attempts);

    if ($isCorrect) {
        $correct++;
        if ($status === 'weak') {
            if (!$usedHint) {
                $weakClear++;
                if ($weakClear >= 2) {
                    $status = 'learning';
                    $streak = 2;
                    $weakClear = 0;
                }
            }
        } else {
            if (!$usedHint) {
                $streak++;
                $status = $streak >= 3 ? 'mastered' : 'learning';
            } elseif ($status === 'new') {
                $status = 'learning';
            }
        }
    } else {
        $wrong++;
        $status = 'weak';
        $streak = 0;
        $weakClear = 0;
    }

    return [
        'status' => $status,
        'correct_streak' => $streak,
        'weak_clear_streak' => $weakClear,
        'attempts' => $attempts,
        'correct' => $correct,
        'wrong' => $wrong,
        'avg_ms' => $avgMs,
        'last_at' => $nowMs,
    ];
}
