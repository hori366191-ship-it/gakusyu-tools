<?php
// app19 ローカル保存データとサーバーDBの双方向マージ同期

declare(strict_types=1);
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/stats.php';

// フェーズ11：コース選択（prefs）のホワイトリスト正規化
// 安全な既知キーのみ取り込み、範囲外・未知の値は既定値（★1 おまかせ相当）へ落とす。配列以外は null
function app19_sanitize_prefs($raw): ?array {
    if (!is_array($raw)) return null;
    $grade = (string)($raw['grade'] ?? '');
    $mode = (string)($raw['mode'] ?? '');
    $weakScope = (string)($raw['weakScope'] ?? '');
    $lastGradeMode = (string)($raw['lastGradeMode'] ?? '');
    $pos = (string)($raw['pos'] ?? '');
    $part = (int)($raw['part'] ?? 0);
    $count = (int)($raw['count'] ?? 10);
    $hintEnabled = array_key_exists('hintEnabled', $raw) ? (bool)$raw['hintEnabled'] : true;

    $grades = ['5', '4', '3', 'pre2', '2', 'pre1'];
    $modes = ['normal', 'weak', 'pos', 'test'];
    $lastModes = ['normal', 'pos', 'test'];
    $weakScopes = ['all', '5', '4', '3', 'pre2', '2', 'pre1'];
    $poses = ['noun', 'verb', 'adj', 'adv', 'other'];

    return [
        'grade' => in_array($grade, $grades, true) ? $grade : '5',
        'mode' => in_array($mode, $modes, true) ? $mode : 'normal',
        'weakScope' => in_array($weakScope, $weakScopes, true) ? $weakScope : 'all',
        'lastGradeMode' => in_array($lastGradeMode, $lastModes, true)
            ? $lastGradeMode
            : (in_array($mode, $lastModes, true) ? $mode : 'normal'),
        'part' => max(0, min(500, $part)),
        'pos' => in_array($pos, $poses, true) ? $pos : 'noun',
        'count' => ($count === 20) ? 20 : 10,
        'hintEnabled' => $hintEnabled,
    ];
}

function app19_handle_sync(array $in, PDO $pdo): array {
    $auth = app19_verify_token((string)($in['token'] ?? ''), $pdo);
    if (!$auth) {
        return ['status' => 401, 'body' => ['ok' => false, 'error' => 'unauthorized']];
    }
    $lid = $auth['learner_id'];
    $clientStats = is_array($in['stats'] ?? null) ? $in['stats'] : [];
    $clientSessions = is_array($in['sessions'] ?? null) ? $in['sessions'] : [];
    $clientPrefs = app19_sanitize_prefs($in['prefs'] ?? null);
    $clientPrefsAt = (int)($in['prefsUpdatedAt'] ?? 0);
    $validStatus = ['new', 'weak', 'learning', 'mastered'];

    $pdo->beginTransaction();
    try {
        $sel = $pdo->prepare('SELECT word_id, status, correct_streak, weak_clear_streak, attempts, correct, wrong, avg_ms, last_at FROM word_stats WHERE learner_id = ?');
        $sel->execute([$lid]);
        $serverMap = [];
        foreach ($sel->fetchAll() as $r) {
            $serverMap[$r['word_id']] = $r;
        }

        $up = $pdo->prepare('
            INSERT INTO word_stats (learner_id, word_id, status, correct_streak, weak_clear_streak, attempts, correct, wrong, avg_ms, last_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(learner_id, word_id) DO UPDATE SET
                status = excluded.status,
                correct_streak = excluded.correct_streak,
                weak_clear_streak = excluded.weak_clear_streak,
                attempts = excluded.attempts,
                correct = excluded.correct,
                wrong = excluded.wrong,
                avg_ms = excluded.avg_ms,
                last_at = excluded.last_at
        ');

        $count = 0;
        foreach ($clientStats as $wid => $cs) {
            if (++$count > 10000) break;
            if (!is_string($wid) || !app19_validate_word_id($wid) || !is_array($cs)) continue;
            // フェーズ13：旧 word_id は新 word_id へ正規化してから保存・返却する
            $wid = app19_canonical_word_id($wid);
            $cStatus = in_array((string)($cs['status'] ?? 'new'), $validStatus, true) ? (string)$cs['status'] : 'new';
            $cLast = (int)($cs['lastAt'] ?? 0);
            $cAttempts = max(0, (int)($cs['attempts'] ?? 0));
            $sv = $serverMap[$wid] ?? null;

            // クライアントの方が新しい、または試行回数が多い場合のみマージ反映
            if (!$sv || $cLast > (int)$sv['last_at'] || ($cLast === (int)$sv['last_at'] && $cAttempts > (int)$sv['attempts'])) {
                $mStreak = max(0, (int)($cs['streak'] ?? 0));
                $mWeakClear = max(0, (int)($cs['weakClear'] ?? 0));
                $mAttempts = max($cAttempts, (int)($sv['attempts'] ?? 0));
                $mCorrect = max(0, (int)($cs['correct'] ?? 0));
                $mWrong = max(0, (int)($cs['wrong'] ?? 0));
                $mAvgMs = max(0, (int)($cs['avgMs'] ?? 0));
                $up->execute([
                    $lid, $wid, $cStatus,
                    $mStreak,
                    $mWeakClear,
                    $mAttempts,
                    $mCorrect,
                    $mWrong,
                    $mAvgMs,
                    $cLast,
                ]);
                // 同一リクエスト内に旧 ID と新 ID が混在しても最新の状態で比較できるよう保つ
                $serverMap[$wid] = [
                    'word_id' => $wid,
                    'status' => $cStatus,
                    'correct_streak' => $mStreak,
                    'weak_clear_streak' => $mWeakClear,
                    'attempts' => $mAttempts,
                    'correct' => $mCorrect,
                    'wrong' => $mWrong,
                    'avg_ms' => $mAvgMs,
                    'last_at' => $cLast,
                ];
            }
        }

        $chkSess = $pdo->prepare('SELECT 1 FROM sessions WHERE learner_id = ? AND played_at = ? LIMIT 1');
        $insSess = $pdo->prepare('
            INSERT INTO sessions (learner_id, grade, mode, part, pos, total_q, correct_q, wpm, duration_ms, played_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ');
        $sCount = 0;
        foreach ($clientSessions as $s) {
            if (++$sCount > 40 || !is_array($s)) continue;
            $playedAt = (int)($s['at'] ?? 0);
            if ($playedAt <= 0) continue;
            $chkSess->execute([$lid, $playedAt]);
            if ($chkSess->fetch()) continue;
            $insSess->execute([
                $lid,
                substr((string)($s['grade'] ?? '5'), 0, 12),
                substr((string)($s['mode'] ?? 'normal'), 0, 16),
                max(0, (int)($s['part'] ?? 0)),
                substr((string)($s['pos'] ?? ''), 0, 16),
                max(1, (int)($s['total'] ?? 1)),
                max(0, (int)($s['correct'] ?? 0)),
                max(0.0, (float)($s['wpm'] ?? 0.0)),
                max(0, (int)($s['durationMs'] ?? 0)),
                $playedAt,
            ]);
        }

        // フェーズ11：コース選択（prefs）は Last-Write-Wins
        // クライアントの prefsUpdatedAt がサーバー保持値より新しい場合のみ保存する
        if ($clientPrefs !== null && $clientPrefsAt > 0) {
            $curPrefs = $pdo->prepare('SELECT prefs_updated_at FROM learners WHERE id = ?');
            $curPrefs->execute([$lid]);
            $curPrefsAt = (int)$curPrefs->fetchColumn();
            if ($clientPrefsAt > $curPrefsAt) {
                $upPrefs = $pdo->prepare('UPDATE learners SET prefs_json = ?, prefs_updated_at = ? WHERE id = ?');
                $upPrefs->execute([
                    json_encode($clientPrefs, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
                    $clientPrefsAt,
                    $lid,
                ]);
            }
        }
        $pdo->commit();
    } catch (Throwable $e) {
        $pdo->rollBack();
        return ['status' => 500, 'body' => ['ok' => false, 'error' => 'sync_failed']];
    }

    return app19_handle_stats(['token' => (string)$in['token']], $pdo);
}

if (PHP_SAPI !== 'cli' && realpath($_SERVER['SCRIPT_FILENAME'] ?? '') === __FILE__) {
    app19_send_cors();
    $pdo = app19_db();
    if (!app19_check_rate_limit($pdo)) app19_json(['ok' => false, 'error' => 'rate_limited'], 429);
    $res = app19_handle_sync(app19_read_json(), $pdo);
    app19_json($res['body'], $res['status']);
}
