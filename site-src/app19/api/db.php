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
    // チャンク連続送信・record.php 同時実行時の SQLITE_BUSY 対策
    $pdo->exec('PRAGMA busy_timeout = 5000;');
    $pdo->exec('
        CREATE TABLE IF NOT EXISTS learners (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nickname TEXT NOT NULL UNIQUE,
            pin_hash TEXT NOT NULL,
            token_version INTEGER NOT NULL DEFAULT 0,
            -- フェーズ11：コース選択（prefs）のクラウド保存（JSON 文字列と最終選択時刻の UNIX ミリ秒）
            prefs_json TEXT NOT NULL DEFAULT "",
            prefs_updated_at INTEGER NOT NULL DEFAULT 0,
            -- おまかせモード 1 周期 20 問の進行状態（級ごとの JSON 文字列と最終更新時刻の UNIX ミリ秒）
            omakase_cycles_json TEXT NOT NULL DEFAULT "{}",
            omakase_cycles_updated_at INTEGER NOT NULL DEFAULT 0,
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
    app19_migrate_schema($pdo);
    return $pdo;
}

// フェーズ13：旧 word_id → 新 word_id 移行マップ（word_id_migration.json の "map"）
// ファイル不在・不正 JSON 時も例外を投げず安全に空配列を返す
function app19_word_id_migration_map(): array {
    static $map = null;
    if ($map !== null) return $map;
    $map = [];
    $path = __DIR__ . '/word_id_migration.json';
    if (!is_file($path)) return $map;
    $raw = @file_get_contents($path);
    if ($raw === false || $raw === '') return $map;
    $decoded = json_decode($raw, true);
    if (!is_array($decoded) || !isset($decoded['map']) || !is_array($decoded['map'])) return $map;
    foreach ($decoded['map'] as $old => $new) {
        if (is_string($old) && is_string($new) && $old !== '' && $new !== '' && $old !== $new) {
            $map[$old] = $new;
        }
    }
    return $map;
}

// 受信 word_id を新 word_id へ正規化する（移行対象外はそのまま返す）
function app19_canonical_word_id(string $wid): string {
    $map = app19_word_id_migration_map();
    return $map[$wid] ?? $wid;
}

// 既存 word_stats の旧 ID 行を新 ID 行へ移行する（同一 learner に新 ID 行があれば 1 行へ統合）
function app19_migrate_word_ids(PDO $pdo, array $map): void {
    if (!$map) return;
    $cols = array_column($pdo->query('PRAGMA table_info(word_stats)')->fetchAll(), 'name');
    $hasNextReview = in_array('next_review_at', $cols, true);
    $carryCols = ['status', 'correct_streak', 'weak_clear_streak', 'avg_ms'];
    if ($hasNextReview) $carryCols[] = 'next_review_at';
    $carryCols[] = 'last_at';

    $ownTx = !$pdo->inTransaction();
    if ($ownTx) $pdo->beginTransaction();
    try {
        $existing = $pdo->query('SELECT DISTINCT word_id FROM word_stats')->fetchAll(PDO::FETCH_COLUMN);
        $targets = [];
        foreach ($existing as $wid) {
            $oid = (string)$wid;
            if (isset($map[$oid])) $targets[] = $oid;
        }
        if ($targets) {
            $selOld = $pdo->prepare('SELECT * FROM word_stats WHERE word_id = ?');
            $selNew = $pdo->prepare('SELECT * FROM word_stats WHERE learner_id = ? AND word_id = ?');
            $updRename = $pdo->prepare('UPDATE word_stats SET word_id = ? WHERE learner_id = ? AND word_id = ?');
            $delOld = $pdo->prepare('DELETE FROM word_stats WHERE learner_id = ? AND word_id = ?');
            $setParts = [];
            foreach ($carryCols as $c) $setParts[] = "$c = :$c";
            $setParts[] = 'attempts = :attempts';
            $setParts[] = 'correct = :correct';
            $setParts[] = 'wrong = :wrong';
            $updMerge = $pdo->prepare(
                'UPDATE word_stats SET ' . implode(', ', $setParts)
                . ' WHERE learner_id = :learner_id AND word_id = :word_id'
            );

            foreach ($targets as $oldId) {
                $newId = $map[$oldId];
                $selOld->execute([$oldId]);
                $oldRows = $selOld->fetchAll();
                foreach ($oldRows as $orow) {
                    $lid = (int)$orow['learner_id'];
                    $selNew->execute([$lid, $newId]);
                    $nrow = $selNew->fetch();
                    if (!$nrow) {
                        // 衝突なし：そのまま新 ID へ付け替え
                        $updRename->execute([$newId, $lid, $oldId]);
                        continue;
                    }
                    // 衝突あり：last_at が大きい方（同値なら attempts が大きい方）を採用し、件数は max で統合
                    $oldAt = (int)$orow['last_at'];
                    $newAt = (int)$nrow['last_at'];
                    $oldAtt = (int)$orow['attempts'];
                    $newAtt = (int)$nrow['attempts'];
                    $oldWins = ($oldAt > $newAt) || ($oldAt === $newAt && $oldAtt > $newAtt);
                    $win = $oldWins ? $orow : $nrow;
                    $params = [
                        ':learner_id' => $lid,
                        ':word_id' => $newId,
                        ':status' => (string)$win['status'],
                        ':correct_streak' => (int)$win['correct_streak'],
                        ':weak_clear_streak' => (int)$win['weak_clear_streak'],
                        ':avg_ms' => (int)$win['avg_ms'],
                        ':attempts' => max($oldAtt, $newAtt),
                        ':correct' => max((int)$orow['correct'], (int)$nrow['correct']),
                        ':wrong' => max((int)$orow['wrong'], (int)$nrow['wrong']),
                        ':last_at' => (int)$win['last_at'],
                    ];
                    if ($hasNextReview) $params[':next_review_at'] = (int)$win['next_review_at'];
                    $updMerge->execute($params);
                    $delOld->execute([$lid, $oldId]);
                }
            }
        }
        if ($ownTx) $pdo->commit();
    } catch (Throwable $e) {
        if ($ownTx && $pdo->inTransaction()) $pdo->rollBack();
        throw $e;
    }
}

// 既存DB向け冪等マイグレーション
// （token_version / prefs_json / prefs_updated_at 列の追加・監査ログテーブルの作成・word_id 移行）
function app19_migrate_schema(PDO $pdo): void {
    $existingCols = array_column($pdo->query('PRAGMA table_info(learners)')->fetchAll(), 'name');
    if (!in_array('token_version', $existingCols, true)) {
        $pdo->exec('ALTER TABLE learners ADD COLUMN token_version INTEGER NOT NULL DEFAULT 0');
    }
    // フェーズ11：既存 learners テーブルにも prefs 保存列を安全に追加する
    if (!in_array('prefs_json', $existingCols, true)) {
        $pdo->exec("ALTER TABLE learners ADD COLUMN prefs_json TEXT NOT NULL DEFAULT ''");
    }
    if (!in_array('prefs_updated_at', $existingCols, true)) {
        $pdo->exec('ALTER TABLE learners ADD COLUMN prefs_updated_at INTEGER NOT NULL DEFAULT 0');
    }
    // おまかせモード 1 周期 20 問の進行状態保存列を安全に冪等追加する
    if (!in_array('omakase_cycles_json', $existingCols, true)) {
        $pdo->exec("ALTER TABLE learners ADD COLUMN omakase_cycles_json TEXT NOT NULL DEFAULT '{}'");
    }
    if (!in_array('omakase_cycles_updated_at', $existingCols, true)) {
        $pdo->exec('ALTER TABLE learners ADD COLUMN omakase_cycles_updated_at INTEGER NOT NULL DEFAULT 0');
    }
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS admin_audit_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            action TEXT NOT NULL,
            target_learner_id INTEGER,
            target_nickname TEXT NOT NULL DEFAULT '',
            detail TEXT NOT NULL DEFAULT '',
            ip_hash TEXT NOT NULL DEFAULT '',
            created_at INTEGER NOT NULL
        )
    ");

    // フェーズ13：旧 word_id → 新 word_id 移行を marker 付きで冪等に 1 回だけ実行する
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS schema_meta (
            k TEXT PRIMARY KEY,
            v TEXT NOT NULL,
            updated_at INTEGER NOT NULL
        )
    ");
    $widMap = app19_word_id_migration_map();
    if ($widMap) {
        $done = $pdo->query("SELECT v FROM schema_meta WHERE k = 'word_id_migration_v1'")->fetchColumn();
        if ($done === false) {
            $hasWordStats = (int)$pdo->query("SELECT COUNT(*) FROM sqlite_master WHERE type = 'table' AND name = 'word_stats'")->fetchColumn();
            if ($hasWordStats > 0) {
                app19_migrate_word_ids($pdo, $widMap);
                $insMeta = $pdo->prepare("INSERT OR REPLACE INTO schema_meta (k, v, updated_at) VALUES ('word_id_migration_v1', '1', :now)");
                $insMeta->execute([':now' => (int)round(microtime(true) * 1000)]);
            }
        }
    }
}

// PIN 正規化（前後空白除去・4〜6桁半角英数字・大文字化。不正は null）
function app19_normalize_pin(string $raw): ?string {
    $pin = trim($raw);
    if (!preg_match('/^[A-Za-z0-9]{4,6}$/', $pin)) return null;
    return strtoupper($pin);
}

// クライアントIPのハッシュ化（生IPは保存しない）
function app19_client_ip_hash(?string $ip = null): string {
    $addr = $ip ?? (string)($_SERVER['REMOTE_ADDR'] ?? 'unknown');
    return hash('sha256', $addr);
}

function app19_check_rate_limit(PDO $pdo): bool {
    if (PHP_SAPI === 'cli') return true;
    $cfg = app19_config();
    $limit = (int)($cfg['rate_limit_per_min'] ?? 120);
    $ip = app19_client_ip_hash();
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

function app19_issue_token(int $learnerId, string $nickname, int $tokenVersion = 0): string {
    $cfg = app19_config();
    $exp = time() + (int)$cfg['token_ttl_sec'];
    $payload = rtrim(strtr(base64_encode(json_encode([
        'lid' => $learnerId,
        'nick' => $nickname,
        'exp' => $exp,
        'tv' => $tokenVersion,
    ], JSON_UNESCAPED_UNICODE)), '+/', '-_'), '=');
    $sig = hash_hmac('sha256', $payload, $cfg['token_secret']);
    return $payload . '.' . $sig;
}

function app19_verify_token(string $token, ?PDO $pdo = null): ?array {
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
    $lid = (int)$data['lid'];
    $tv = (int)($data['tv'] ?? 0);
    if ($pdo !== null) {
        $stmt = $pdo->prepare('SELECT id, nickname, token_version FROM learners WHERE id = :id');
        $stmt->execute([':id' => $lid]);
        $row = $stmt->fetch();
        if (!$row) return null;
        if ((int)$row['token_version'] !== $tv) return null;
        return ['learner_id' => (int)$row['id'], 'nickname' => (string)$row['nickname']];
    }
    return ['learner_id' => $lid, 'nickname' => (string)($data['nick'] ?? '')];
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

// おまかせモード周期保存で許可する級キー一覧（manifest.json / PREF_GRADES と同一）
function app19_valid_omakase_grades(): array {
    return ['5', '4', '3', 'pre2', '2', 'pre1'];
}

// 単一級のおまかせ周期エントリ（{ wordIds, cursor, updatedAt }）をサニタイズする
// wordIds は最大 20 件・旧 word_id 正規化・重複/不正除去、cursor は 0..count クランプ（手前の除外分を連動調整）
function app19_sanitize_omakase_cycle_entry($raw): ?array {
    if (!is_array($raw)) return null;
    $rawIds = $raw['wordIds'] ?? null;
    if (!is_array($rawIds)) return null;
    $origCursor = max(0, (int)($raw['cursor'] ?? 0));
    $wordIds = [];
    $seen = [];
    $nextCursor = 0;
    $idx = 0;
    foreach ($rawIds as $item) {
        if (count($wordIds) >= 20) break;
        $curIdx = $idx++;
        if (!is_string($item)) continue;
        $wid = trim($item);
        if ($wid === '' || !app19_validate_word_id($wid)) continue;
        $cid = app19_canonical_word_id($wid);
        if ($cid === '' || !app19_validate_word_id($cid) || isset($seen[$cid])) continue;
        $seen[$cid] = true;
        if ($curIdx < $origCursor) $nextCursor++;
        $wordIds[] = $cid;
    }
    if (!$wordIds) return null;
    $cursor = max(0, min(count($wordIds), $nextCursor));
    $updatedAt = max(0, (int)($raw['updatedAt'] ?? 0));
    return [
        'wordIds' => $wordIds,
        'cursor' => $cursor,
        'updatedAt' => $updatedAt,
    ];
}

// 全級のおまかせ周期マップをホワイトリスト正規化する
function app19_sanitize_omakase_cycles($raw): array {
    if (!is_array($raw)) return [];
    $out = [];
    foreach (app19_valid_omakase_grades() as $g) {
        if (!array_key_exists($g, $raw)) continue;
        $entry = app19_sanitize_omakase_cycle_entry($raw[$g]);
        if ($entry !== null) {
            $out[$g] = $entry;
        }
    }
    return $out;
}

// 保存済み JSON 文字列から安全におまかせ周期マップを復元する
function app19_decode_omakase_cycles(string $rawJson): array {
    if (trim($rawJson) === '') return [];
    $decoded = json_decode($rawJson, true);
    return is_array($decoded) ? app19_sanitize_omakase_cycles($decoded) : [];
}

// おまかせ周期マップを JSON 文字列へエンコードする（空時は必ず '{}' とする）
function app19_encode_omakase_cycles(array $cycles): string {
    $san = app19_sanitize_omakase_cycles($cycles);
    if (!$san) return '{}';
    return (string)json_encode($san, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
}

// おまかせ周期マップを級単位でマージする（updatedAt が新しい方を採用、同値なら cursor が大きい方）
function app19_merge_omakase_cycles(array $server, array $incoming): array {
    $sv = app19_sanitize_omakase_cycles($server);
    $in = app19_sanitize_omakase_cycles($incoming);
    $out = [];
    foreach (app19_valid_omakase_grades() as $g) {
        $a = $sv[$g] ?? null;
        $b = $in[$g] ?? null;
        if ($a !== null && $b === null) {
            $out[$g] = $a;
        } elseif ($a === null && $b !== null) {
            $out[$g] = $b;
        } elseif ($a !== null && $b !== null) {
            $inWins = ($b['updatedAt'] > $a['updatedAt'])
                || ($b['updatedAt'] === $a['updatedAt'] && $b['cursor'] > $a['cursor']);
            $out[$g] = $inWins ? $b : $a;
        }
    }
    return $out;
}

// おまかせ周期マップ内の最大 updatedAt を返す（空なら 0）
function app19_omakase_cycles_max_updated_at(array $cycles): int {
    $max = 0;
    foreach ($cycles as $entry) {
        if (!is_array($entry)) continue;
        $u = max(0, (int)($entry['updatedAt'] ?? 0));
        if ($u > $max) $max = $u;
    }
    return $max;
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
