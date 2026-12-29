<?php
// app19 1単語の回答記録（確定ルールに基づく苦手登録・ノーヒント2連続卒業の原子的更新）

declare(strict_types=1);
require_once __DIR__ . '/db.php';

function app19_handle_record(array $in, PDO $pdo): array {
    $auth = app19_verify_token((string)($in['token'] ?? ''), $pdo);
    if (!$auth) {
        return ['status' => 401, 'body' => ['ok' => false, 'error' => 'unauthorized']];
    }
    $wordId = trim((string)($in['word_id'] ?? ''));
    if (!app19_validate_word_id($wordId)) {
        return ['status' => 400, 'body' => ['ok' => false, 'error' => 'invalid_word_id']];
    }
    // フェーズ13：旧 word_id は新 word_id へ正規化してから保存する
    $wordId = app19_canonical_word_id($wordId);
    $isCorrect = !empty($in['correct']);
    $usedHint = !empty($in['used_hint']);
    $responseMs = (int)($in['response_ms'] ?? 1500);
    $lid = $auth['learner_id'];
    $nowMs = (int)round(microtime(true) * 1000);

    $pdo->beginTransaction();
    try {
        $sel = $pdo->prepare('SELECT status, correct_streak, weak_clear_streak, attempts, correct, wrong, avg_ms, last_at FROM word_stats WHERE learner_id = ? AND word_id = ?');
        $sel->execute([$lid, $wordId]);
        $cur = $sel->fetch() ?: [];
        $next = app19_apply_answer_state($cur, $isCorrect, $usedHint, $responseMs, $nowMs);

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
        $up->execute([
            $lid, $wordId,
            $next['status'], $next['correct_streak'], $next['weak_clear_streak'],
            $next['attempts'], $next['correct'], $next['wrong'],
            $next['avg_ms'], $next['last_at'],
        ]);
        $pdo->commit();
    } catch (Throwable $e) {
        $pdo->rollBack();
        return ['status' => 500, 'body' => ['ok' => false, 'error' => 'db_error']];
    }

    return [
        'status' => 200,
        'body' => [
            'ok' => true,
            'word_id' => $wordId,
            'stat' => [
                'status' => $next['status'],
                'streak' => $next['correct_streak'],
                'weakClear' => $next['weak_clear_streak'],
                'attempts' => $next['attempts'],
                'correct' => $next['correct'],
                'wrong' => $next['wrong'],
                'avgMs' => $next['avg_ms'],
                'lastAt' => $next['last_at'],
            ],
        ],
    ];
}

if (PHP_SAPI !== 'cli' && realpath($_SERVER['SCRIPT_FILENAME'] ?? '') === __FILE__) {
    app19_send_cors();
    $pdo = app19_db();
    if (!app19_check_rate_limit($pdo)) app19_json(['ok' => false, 'error' => 'rate_limited'], 429);
    $res = app19_handle_record(app19_read_json(), $pdo);
    app19_json($res['body'], $res['status']);
}
