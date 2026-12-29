<?php
// app19 学習記録・苦手単語・セッション履歴取得

declare(strict_types=1);
require_once __DIR__ . '/db.php';

function app19_handle_stats(array $in, PDO $pdo): array {
    $auth = app19_verify_token((string)($in['token'] ?? ''), $pdo);
    if (!$auth) {
        return ['status' => 401, 'body' => ['ok' => false, 'error' => 'unauthorized']];
    }
    $lid = $auth['learner_id'];

    // フェーズ11：保存済みコース選択（prefs）およびおまかせ周期進行状態を返却
    $prefs = null;
    $prefsUpdatedAt = 0;
    $omakaseCycles = [];
    $omakaseCyclesUpdatedAt = 0;
    $pr = $pdo->prepare('SELECT prefs_json, prefs_updated_at, omakase_cycles_json, omakase_cycles_updated_at FROM learners WHERE id = ?');
    $pr->execute([$lid]);
    $prow = $pr->fetch();
    if ($prow) {
        $prefsUpdatedAt = (int)($prow['prefs_updated_at'] ?? 0);
        $rawPrefs = (string)($prow['prefs_json'] ?? '');
        if ($rawPrefs !== '') {
            $decoded = json_decode($rawPrefs, true);
            if (is_array($decoded)) $prefs = $decoded;
        }
        $omakaseCycles = app19_decode_omakase_cycles((string)($prow['omakase_cycles_json'] ?? ''));
        $omakaseCyclesUpdatedAt = max(
            (int)($prow['omakase_cycles_updated_at'] ?? 0),
            app19_omakase_cycles_max_updated_at($omakaseCycles)
        );
    }

    $st = $pdo->prepare('SELECT word_id, status, correct_streak, weak_clear_streak, attempts, correct, wrong, avg_ms, last_at FROM word_stats WHERE learner_id = ?');
    $st->execute([$lid]);
    $stats = [];
    foreach ($st->fetchAll() as $r) {
        $stats[$r['word_id']] = [
            'status' => $r['status'],
            'streak' => (int)$r['correct_streak'],
            'weakClear' => (int)$r['weak_clear_streak'],
            'attempts' => (int)$r['attempts'],
            'correct' => (int)$r['correct'],
            'wrong' => (int)$r['wrong'],
            'avgMs' => (int)$r['avg_ms'],
            'lastAt' => (int)$r['last_at'],
        ];
    }

    $ss = $pdo->prepare('SELECT grade, mode, part, pos, total_q, correct_q, wpm, duration_ms, played_at FROM sessions WHERE learner_id = ? ORDER BY played_at DESC LIMIT 40');
    $ss->execute([$lid]);
    $sessions = [];
    foreach ($ss->fetchAll() as $r) {
        $sessions[] = [
            'grade' => $r['grade'],
            'mode' => $r['mode'],
            'part' => (int)$r['part'],
            'pos' => $r['pos'],
            'total' => (int)$r['total_q'],
            'correct' => (int)$r['correct_q'],
            'wpm' => (float)$r['wpm'],
            'durationMs' => (int)$r['duration_ms'],
            'at' => (int)$r['played_at'],
        ];
    }

    return [
        'status' => 200,
        'body' => [
            'ok' => true,
            'nickname' => $auth['nickname'],
            'stats' => $stats,
            'sessions' => $sessions,
            'prefs' => $prefs,
            'prefsUpdatedAt' => $prefsUpdatedAt,
            'omakaseCycles' => $omakaseCycles,
            'omakaseCyclesUpdatedAt' => $omakaseCyclesUpdatedAt,
        ],
    ];
}

if (PHP_SAPI !== 'cli' && realpath($_SERVER['SCRIPT_FILENAME'] ?? '') === __FILE__) {
    app19_send_cors();
    $pdo = app19_db();
    if (!app19_check_rate_limit($pdo)) app19_json(['ok' => false, 'error' => 'rate_limited'], 429);
    $in = ($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST' ? app19_read_json() : $_GET;
    $res = app19_handle_stats($in, $pdo);
    app19_json($res['body'], $res['status']);
}
