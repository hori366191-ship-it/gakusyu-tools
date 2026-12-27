<?php
// app19 講師向けアカウント管理ページ（さくらレンタルサーバー専用・GitHub Pages 非配置）

declare(strict_types=1);
require_once __DIR__ . '/lib.php';

$cfg = app19_config();
app19_admin_send_security_headers();
if (PHP_SAPI !== 'cli') {
    header('Content-Type: text/html; charset=utf-8');
}

function h(mixed $v): string {
    return htmlspecialchars((string)$v, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function fmt_dt(?int $ts): string {
    if ($ts === null || $ts <= 0) return '—';
    return date('Y-m-d H:i', $ts);
}

function fmt_size(int $bytes): string {
    if ($bytes < 1024) return $bytes . ' B';
    if ($bytes < 1024 * 1024) return number_format($bytes / 1024, 1) . ' KB';
    return number_format($bytes / (1024 * 1024), 1) . ' MB';
}

function app19_admin_action_label(string $action): string {
    $map = [
        'admin_login_ok' => 'ログイン成功',
        'admin_login_fail' => 'ログイン失敗',
        'admin_login_locked' => 'ログインロック',
        'pin_reset' => 'PIN 再設定',
        'token_revoke' => '強制ログアウト',
        'learner_delete' => 'アカウント削除',
        'db_backup' => 'バックアップ作成',
    ];
    return $map[$action] ?? $action;
}

function app19_admin_redirect(string $self, array $params = []): void {
    $url = $self . ($params ? ('?' . http_build_query($params)) : '');
    header('Location: ' . $url, true, 303);
    exit;
}

function app19_admin_css(): string {
    return <<<'CSS'
:root { color-scheme: light; }
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; max-width: 100%; }
body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Hiragino Sans", "Noto Sans JP", "Yu Gothic UI", Meiryo, sans-serif; background: #f3f5f8; color: #1c2733; line-height: 1.5; font-size: 14px; }
.wrap { max-width: 1180px; margin: 0 auto; padding: 18px 16px 40px; }
.top { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-bottom: 14px; }
.top h1 { font-size: 19px; margin: 0; letter-spacing: .01em; }
.inline { display: inline-flex; margin: 0; }
.btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; border: 1px solid #c7d3e0; background: #fff; color: #1c2733; border-radius: 8px; padding: 7px 12px; font: inherit; font-weight: 600; cursor: pointer; text-decoration: none; min-height: 34px; }
.btn:hover { background: #f0f4f8; }
.btn:focus-visible { outline: 2px solid #1d6fa5; outline-offset: 2px; }
.btn:disabled { opacity: .5; cursor: not-allowed; }
.btn-primary { background: #1d6fa5; border-color: #1d6fa5; color: #fff; }
.btn-primary:hover { background: #175c8b; }
.btn-danger { color: #a61b1b; border-color: #e2b4b4; }
.btn-danger:hover { background: #fdf1f1; }
.btn-ghost { background: transparent; }
.btn-sm { padding: 4px 9px; font-size: 12px; min-height: 28px; border-radius: 6px; }
input[type=text], input[type=password], input[type=search], select { width: 100%; min-width: 0; border: 1px solid #c7d3e0; border-radius: 8px; padding: 8px 10px; font: inherit; background: #fff; color: inherit; }
input[type=text]:focus, input[type=password]:focus, input[type=search]:focus, select:focus { outline: 2px solid #1d6fa5; outline-offset: 1px; border-color: #1d6fa5; }
label { font-size: 12px; color: #4b5b6b; font-weight: 600; }
.notice { border-radius: 8px; padding: 9px 12px; margin: 0 0 12px; border: 1px solid; word-break: break-word; }
.notice--ok { background: #eefaf3; border-color: #b7e2cc; color: #10603d; }
.notice--error { background: #fdf1f1; border-color: #e9c0c0; color: #8f1c1c; }
.summary { display: flex; flex-wrap: wrap; gap: 10px; align-items: flex-start; margin-bottom: 14px; }
.summary form { margin: 0; }
.stats { flex: 1 1 520px; display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 8px; }
.stat { background: #fff; border: 1px solid #dbe3ec; border-radius: 10px; padding: 9px 11px; min-width: 0; }
.stat span { display: block; font-size: 11px; color: #5b6b7c; font-weight: 600; }
.stat strong { display: block; font-size: 17px; line-height: 1.3; word-break: break-word; }
.toolbar { display: flex; flex-wrap: wrap; gap: 8px; align-items: flex-end; background: #fff; border: 1px solid #dbe3ec; border-radius: 10px; padding: 10px; margin-bottom: 12px; }
.toolbar .field { flex: 1 1 220px; min-width: 0; display: flex; flex-direction: column; gap: 4px; }
.toolbar .field--sort { flex: 0 1 190px; }
.toolbar .actions { display: flex; gap: 6px; }
.table-wrap { background: #fff; border: 1px solid #dbe3ec; border-radius: 10px; overflow-x: auto; -webkit-overflow-scrolling: touch; max-width: 100%; }
table { border-collapse: collapse; width: 100%; }
.list-table { min-width: 860px; }
th, td { padding: 8px 10px; text-align: left; vertical-align: middle; border-bottom: 1px solid #e8eef4; }
th { font-size: 11px; color: #546577; font-weight: 700; background: #f7f9fb; white-space: nowrap; }
tbody tr:last-child td { border-bottom: 0; }
.num { text-align: right; font-variant-numeric: tabular-nums; }
.nick { font-weight: 600; word-break: break-word; }
.id-tag { color: #7b8b9b; font-size: 11px; font-weight: 400; }
.ops { display: flex; flex-wrap: wrap; gap: 5px; }
.ops form { display: inline-flex; margin: 0; }
.empty { text-align: center; color: #6a7a8a; padding: 18px; }
.panel { background: #fff; border: 1px solid #dbe3ec; border-radius: 10px; margin-top: 12px; overflow: hidden; }
.panel > summary { cursor: pointer; padding: 10px 12px; font-weight: 700; background: #f7f9fb; }
.panel > summary:focus-visible { outline: 2px solid #1d6fa5; outline-offset: -2px; }
.panel-body { padding: 4px 12px 12px; overflow-x: auto; }
.small-table { min-width: 520px; font-size: 12px; }
.pin-card { background: #fff; border: 2px solid #147a4b; border-radius: 12px; padding: 14px 16px; margin-bottom: 14px; }
.pin-card h2 { font-size: 14px; margin: 0 0 8px; color: #0f5e3a; }
.pin-body { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; justify-content: space-between; }
.pin-target { font-size: 13px; color: #33404d; word-break: break-word; }
.pin-target strong { display: block; font-size: 17px; color: #111; }
.pin-value { font-family: ui-monospace, SFMono-Regular, Consolas, monospace; font-size: 30px; font-weight: 700; letter-spacing: .12em; padding: 4px 12px; background: #f2f8f5; border: 1px dashed #8cc7a8; border-radius: 8px; user-select: all; }
.pin-actions { display: flex; gap: 6px; flex-wrap: wrap; }
.pin-note { font-size: 11px; color: #5b6b7c; margin: 6px 0 0; }
dialog { border: 0; border-radius: 12px; padding: 0; width: min(420px, calc(100vw - 24px)); max-width: calc(100vw - 24px); box-shadow: 0 16px 40px rgba(15, 25, 40, .25); }
dialog::backdrop { background: rgba(15, 25, 40, .45); }
.dlg { padding: 16px; }
.dlg h2 { font-size: 16px; margin: 0 0 10px; }
.dlg .row { display: flex; flex-direction: column; gap: 5px; margin-bottom: 10px; }
.dlg .dlg-actions { display: flex; justify-content: flex-end; gap: 8px; flex-wrap: wrap; margin-top: 12px; }
.hint { font-size: 12px; color: #5b6b7c; margin: 0 0 8px; }
.danger-text { color: #a61b1b; font-weight: 600; }
.target-chip { display: inline-block; background: #eef3f8; border-radius: 6px; padding: 2px 8px; font-weight: 700; word-break: break-word; }
.pin-input-row { display: flex; gap: 6px; flex-wrap: wrap; }
.pin-input-row input { flex: 1 1 120px; }
.login-body { min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 20px; }
.login-card { width: min(360px, 100%); background: #fff; border: 1px solid #dbe3ec; border-radius: 12px; padding: 22px; box-shadow: 0 6px 20px rgba(20, 40, 60, .06); }
.login-card h1 { font-size: 18px; margin: 0 0 16px; }
.stack { display: flex; flex-direction: column; gap: 10px; }
@media (max-width: 520px) {
  .wrap { padding: 14px 12px 32px; }
  .toolbar .field--sort { flex: 1 1 160px; }
  .summary form { width: 100%; }
  .summary form .btn { width: 100%; }
}
@media print {
  @page { margin: 16mm; }
  body { background: #fff; font-size: 12pt; }
  .no-print { display: none !important; }
  dialog { display: none !important; }
  .wrap { max-width: none; margin: 0; padding: 0; }
  .pin-card { display: block !important; border: 2px solid #000; border-radius: 0; box-shadow: none; margin: 0 auto; padding: 14mm 10mm; max-width: 140mm; width: 100%; }
  .pin-card h2 { font-size: 14pt; color: #000; }
  .pin-value { font-size: 34pt; border: 1px solid #000; background: #fff; padding: 4mm 8mm; letter-spacing: .2em; }
  .pin-target strong { font-size: 16pt; }
  .pin-note { color: #333; font-size: 9pt; }
  .pin-actions { display: none !important; }
}
CSS;
}

// 未設定なら安全停止（fail-closed）
if (!app19_admin_is_configured($cfg)) {
    if (PHP_SAPI !== 'cli') http_response_code(503);
    ?><!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow, noarchive">
<title>app19 講師管理</title>
<style><?= app19_admin_css() ?></style>
</head>
<body class="login-body">
<main class="login-card">
<h1>app19 講師管理</h1>
<p class="notice notice--error">この画面は現在利用できません。</p>
</main>
</body>
</html>
<?php
    exit;
}

app19_admin_session_start();
$pdo = app19_db();
$ipHash = app19_client_ip_hash();
$self = str_replace(["\r", "\n"], '', (string)($_SERVER['SCRIPT_NAME'] ?? '/index.php'));
if ($self === '') $self = '/index.php';

$allowedSorts = ['updated_desc', 'created_desc', 'nick_asc', 'words_desc'];

$method = strtoupper((string)($_SERVER['REQUEST_METHOD'] ?? 'GET'));
if ($method === 'POST') {
    $action = (string)($_POST['action'] ?? '');
    $csrf = (string)($_POST['csrf'] ?? '');
    if (!app19_admin_csrf_verify($csrf)) {
        $_SESSION['admin_error'] = '画面の有効期限が切れました。再読み込みしてやり直してください。';
        app19_admin_redirect($self);
    }

    if ($action === 'login') {
        $res = app19_admin_verify_login($pdo, $cfg, (string)($_POST['password'] ?? ''), $ipHash);
        if (!empty($res['ok'])) {
            app19_admin_login_success($cfg);
            $_SESSION['admin_notice'] = 'ログインしました。';
            app19_admin_redirect($self);
        }
        $status = (int)($res['status'] ?? 0);
        if ($status === 429) {
            $_SESSION['admin_error'] = 'ログインの失敗が続いたため、一時的にロックされています。しばらく待ってからお試しください。';
        } elseif ($status === 503) {
            $_SESSION['admin_error'] = 'この画面は現在利用できません。';
        } else {
            $_SESSION['admin_error'] = 'パスワードが正しくありません。';
        }
        app19_admin_redirect($self);
    }

    if ($action === 'logout') {
        app19_admin_logout();
        $_SESSION['admin_notice'] = 'ログアウトしました。';
        app19_admin_redirect($self);
    }

    if (!app19_admin_is_logged_in($cfg)) {
        $_SESSION['admin_error'] = 'ログインが必要です。';
        app19_admin_redirect($self);
    }

    $backParams = [];
    $qPost = trim((string)($_POST['q'] ?? ''));
    $sortPost = (string)($_POST['sort'] ?? 'updated_desc');
    if ($qPost !== '') $backParams['q'] = $qPost;
    if (in_array($sortPost, $allowedSorts, true)) $backParams['sort'] = $sortPost;

    if ($action === 'reset_pin') {
        $res = app19_admin_reset_pin($pdo, (int)($_POST['learner_id'] ?? 0), (string)($_POST['new_pin'] ?? ''), $ipHash);
        if (!empty($res['ok'])) {
            $_SESSION['admin_flash_pin'] = [
                'nickname' => (string)$res['nickname'],
                'pin' => (string)$res['new_pin'],
                'token_version' => (int)$res['token_version'],
            ];
            $_SESSION['admin_notice'] = 'PIN を再設定しました。これまでのログインはすべて無効になりました。';
            app19_admin_redirect($self);
        }
        $errMap = [
            'invalid_pin' => 'PIN は4〜6桁の半角英数字で入力してください。',
            'not_found' => '対象の生徒が見つかりません。',
        ];
        $_SESSION['admin_error'] = $errMap[(string)($res['error'] ?? '')] ?? 'PIN の再設定に失敗しました。';
        app19_admin_redirect($self, $backParams);
    }

    if ($action === 'revoke_tokens') {
        $res = app19_admin_revoke_tokens($pdo, (int)($_POST['learner_id'] ?? 0), $ipHash);
        if (!empty($res['ok'])) {
            $_SESSION['admin_notice'] = '「' . (string)$res['nickname'] . '」の既存ログインを失効させました。';
        } else {
            $_SESSION['admin_error'] = (($res['error'] ?? '') === 'not_found')
                ? '対象の生徒が見つかりません。'
                : '強制ログアウトに失敗しました。';
        }
        app19_admin_redirect($self, $backParams);
    }

    if ($action === 'delete_learner') {
        $res = app19_admin_delete_learner(
            $pdo,
            (int)($_POST['learner_id'] ?? 0),
            (string)($_POST['confirm_nickname'] ?? ''),
            $ipHash
        );
        if (!empty($res['ok'])) {
            $_SESSION['admin_notice'] = '「' . (string)$res['nickname'] . '」を削除しました。';
            app19_admin_redirect($self);
        }
        $errKey = (string)($res['error'] ?? '');
        if ($errKey === 'nickname_mismatch') {
            $_SESSION['admin_error'] = 'ニックネームが一致しないため削除を中止しました。';
        } elseif ($errKey === 'not_found') {
            $_SESSION['admin_error'] = '対象の生徒が見つかりません。';
        } else {
            $_SESSION['admin_error'] = 'アカウントの削除に失敗しました。';
        }
        app19_admin_redirect($self, $backParams);
    }

    if ($action === 'create_backup') {
        $res = app19_admin_create_backup($pdo, $cfg, $ipHash);
        if (!empty($res['ok'])) {
            $_SESSION['admin_notice'] = 'バックアップを作成しました: ' . (string)$res['file'];
        } else {
            $backupErrors = [
                'backup_dir_unset' => 'バックアップ保存先が設定されていません。',
                'backup_dir_unwritable' => 'バックアップ保存先に書き込めません。',
                'source_missing' => 'DB ファイルが見つかりません。',
                'copy_failed' => 'バックアップのコピーに失敗しました。',
            ];
            $_SESSION['admin_error'] = $backupErrors[(string)($res['error'] ?? '')] ?? 'バックアップの作成に失敗しました。';
        }
        app19_admin_redirect($self, $backParams);
    }

    $_SESSION['admin_error'] = '不明な操作です。';
    app19_admin_redirect($self, $backParams);
}

$loggedIn = app19_admin_is_logged_in($cfg);
$notice = isset($_SESSION['admin_notice']) ? (string)$_SESSION['admin_notice'] : null;
unset($_SESSION['admin_notice']);
$error = isset($_SESSION['admin_error']) ? (string)$_SESSION['admin_error'] : null;
unset($_SESSION['admin_error']);
$flashPin = null;
if (isset($_SESSION['admin_flash_pin']) && is_array($_SESSION['admin_flash_pin'])) {
    $flashPin = $_SESSION['admin_flash_pin'];
}
unset($_SESSION['admin_flash_pin']);

if (!$loggedIn) {
    $csrfLogin = app19_admin_csrf_token();
    ?><!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow, noarchive">
<title>app19 講師管理</title>
<style><?= app19_admin_css() ?></style>
</head>
<body class="login-body">
<main class="login-card">
<h1>app19 講師管理</h1>
<?php if ($error !== null && $error !== ''): ?><p class="notice notice--error" role="alert"><?= h($error) ?></p><?php endif; ?>
<?php if ($notice !== null && $notice !== ''): ?><p class="notice notice--ok" role="status"><?= h($notice) ?></p><?php endif; ?>
<form method="post" action="" class="stack">
<input type="hidden" name="action" value="login">
<input type="hidden" name="csrf" value="<?= h($csrfLogin) ?>">
<label for="adminPassword">パスワード</label>
<input id="adminPassword" name="password" type="password" autocomplete="current-password" required autofocus>
<button type="submit" class="btn btn-primary">ログイン</button>
</form>
</main>
</body>
</html>
<?php
    exit;
}

$q = trim((string)($_GET['q'] ?? ''));
$sort = (string)($_GET['sort'] ?? 'updated_desc');
if (!in_array($sort, $allowedSorts, true)) $sort = 'updated_desc';

$learners = app19_admin_list_learners($pdo, $q, $sort, 200);
$summary = app19_admin_summary($pdo, $cfg);
$backups = app19_admin_list_backups($cfg);
$auditLogs = app19_admin_list_audit_logs($pdo, 30);
$csrf = app19_admin_csrf_token();
$latestBackupLabel = $summary['latest_backup'] !== null
    ? date('Y-m-d H:i', (int)$summary['latest_backup']['mtime'])
    : 'なし';
?><!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow, noarchive">
<title>app19 講師管理</title>
<style><?= app19_admin_css() ?></style>
</head>
<body>
<div class="wrap">
<header class="top no-print">
<h1>app19 講師管理</h1>
<form method="post" action="" class="inline">
<input type="hidden" name="action" value="logout">
<input type="hidden" name="csrf" value="<?= h($csrf) ?>">
<button type="submit" class="btn btn-ghost">ログアウト</button>
</form>
</header>

<?php if ($notice !== null && $notice !== ''): ?>
<p class="notice notice--ok no-print" role="status"><?= h($notice) ?></p>
<?php endif; ?>
<?php if ($error !== null && $error !== ''): ?>
<p class="notice notice--error no-print" role="alert"><?= h($error) ?></p>
<?php endif; ?>

<?php if ($flashPin !== null): ?>
<section class="pin-card" id="pinCard" aria-label="新しい PIN">
<h2>新しい PIN</h2>
<div class="pin-body">
<div class="pin-target">対象<strong><?= h((string)($flashPin['nickname'] ?? '')) ?></strong></div>
<div class="pin-value" id="flashPinValue"><?= h((string)($flashPin['pin'] ?? '')) ?></div>
<div class="pin-actions">
<button type="button" class="btn btn-primary" id="copyPin">コピー</button>
<button type="button" class="btn" id="printPin">控えを印刷</button>
</div>
</div>
<p class="pin-note">この画面を閉じると再表示できません。生徒へ渡してから画面を閉じてください。</p>
</section>
<?php endif; ?>

<section class="summary no-print" aria-label="概況">
<div class="stats">
<div class="stat"><span>生徒</span><strong><?= h((string)$summary['learner_count']) ?></strong></div>
<div class="stat"><span>学習記録</span><strong><?= h((string)$summary['word_record_count']) ?></strong></div>
<div class="stat"><span>セッション</span><strong><?= h((string)$summary['session_count']) ?></strong></div>
<div class="stat"><span>DB</span><strong><?= h(fmt_size((int)$summary['db_size'] + (int)$summary['wal_size'])) ?></strong></div>
<div class="stat"><span>最新バックアップ</span><strong><?= h($latestBackupLabel) ?></strong></div>
</div>
<form method="post" action="">
<input type="hidden" name="action" value="create_backup">
<input type="hidden" name="csrf" value="<?= h($csrf) ?>">
<input type="hidden" name="q" value="<?= h($q) ?>">
<input type="hidden" name="sort" value="<?= h($sort) ?>">
<button type="submit" class="btn">バックアップ作成</button>
</form>
</section>

<form class="toolbar no-print" method="get" action="">
<div class="field">
<label for="q">ニックネーム検索</label>
<input id="q" name="q" type="search" value="<?= h($q) ?>" placeholder="生徒名の一部" autocomplete="off">
</div>
<div class="field field--sort">
<label for="sort">並び順</label>
<select id="sort" name="sort">
<option value="updated_desc"<?= $sort === 'updated_desc' ? ' selected' : '' ?>>更新が新しい順</option>
<option value="created_desc"<?= $sort === 'created_desc' ? ' selected' : '' ?>>作成が新しい順</option>
<option value="nick_asc"<?= $sort === 'nick_asc' ? ' selected' : '' ?>>ニックネーム順</option>
<option value="words_desc"<?= $sort === 'words_desc' ? ' selected' : '' ?>>学習語数が多い順</option>
</select>
</div>
<div class="actions">
<button type="submit" class="btn btn-primary">検索</button>
<?php if ($q !== ''): ?><a class="btn btn-ghost" href="<?= h($self) ?>">条件を消す</a><?php endif; ?>
</div>
</form>

<div class="table-wrap no-print">
<table class="list-table">
<thead>
<tr>
<th>ニックネーム</th>
<th class="num">学習語数</th>
<th class="num">習得</th>
<th class="num">苦手</th>
<th class="num">セッション</th>
<th>最終利用</th>
<th>作成日</th>
<th>操作</th>
</tr>
</thead>
<tbody>
<?php if (!$learners): ?>
<tr><td colspan="8" class="empty">該当する生徒がいません。</td></tr>
<?php else: foreach ($learners as $l): ?>
<tr>
<td><span class="nick"><?= h($l['nickname']) ?></span> <span class="id-tag">#<?= h((string)$l['id']) ?></span></td>
<td class="num"><?= h((string)$l['word_count']) ?></td>
<td class="num"><?= h((string)$l['mastered_count']) ?></td>
<td class="num"><?= h((string)$l['weak_count']) ?></td>
<td class="num"><?= h((string)$l['session_count']) ?></td>
<td><?= h(fmt_dt((int)$l['last_active_at'])) ?></td>
<td><?= h(date('Y-m-d', (int)$l['created_at'])) ?></td>
<td>
<div class="ops">
<button type="button" class="btn btn-sm js-pin-open" data-id="<?= h((string)$l['id']) ?>" data-nickname="<?= h($l['nickname']) ?>">PIN再設定</button>
<form method="post" action="" class="js-revoke-form" data-nickname="<?= h($l['nickname']) ?>">
<input type="hidden" name="action" value="revoke_tokens">
<input type="hidden" name="csrf" value="<?= h($csrf) ?>">
<input type="hidden" name="learner_id" value="<?= h((string)$l['id']) ?>">
<input type="hidden" name="q" value="<?= h($q) ?>">
<input type="hidden" name="sort" value="<?= h($sort) ?>">
<button type="submit" class="btn btn-sm">強制ログアウト</button>
</form>
<button type="button" class="btn btn-sm btn-danger js-del-open" data-id="<?= h((string)$l['id']) ?>" data-nickname="<?= h($l['nickname']) ?>">削除</button>
</div>
</td>
</tr>
<?php endforeach; endif; ?>
</tbody>
</table>
</div>

<details class="panel no-print">
<summary>バックアップ一覧（<?= h((string)count($backups)) ?> 件）</summary>
<div class="panel-body">
<?php if (!$backups): ?>
<p class="hint">バックアップはまだありません。</p>
<?php else: ?>
<table class="small-table">
<thead><tr><th>ファイル</th><th class="num">サイズ</th><th>日時</th></tr></thead>
<tbody>
<?php foreach ($backups as $b): ?>
<tr>
<td><?= h($b['name']) ?></td>
<td class="num"><?= h(fmt_size((int)$b['size'])) ?></td>
<td><?= h(date('Y-m-d H:i:s', (int)$b['mtime'])) ?></td>
</tr>
<?php endforeach; ?>
</tbody>
</table>
<?php endif; ?>
</div>
</details>

<details class="panel no-print">
<summary>最近の操作ログ（<?= h((string)count($auditLogs)) ?> 件）</summary>
<div class="panel-body">
<?php if (!$auditLogs): ?>
<p class="hint">操作ログはまだありません。</p>
<?php else: ?>
<table class="small-table">
<thead><tr><th>日時</th><th>操作</th><th>対象</th><th>内容</th><th>IP</th></tr></thead>
<tbody>
<?php foreach ($auditLogs as $log): ?>
<tr>
<td><?= h(date('Y-m-d H:i:s', (int)$log['created_at'])) ?></td>
<td><?= h(app19_admin_action_label($log['action'])) ?></td>
<td><?= h($log['target_nickname'] !== '' ? $log['target_nickname'] . ($log['target_learner_id'] !== null ? ' #' . $log['target_learner_id'] : '') : '—') ?></td>
<td><?= h($log['detail'] !== '' ? $log['detail'] : '—') ?></td>
<td><?= h($log['ip_hash'] !== '' ? substr($log['ip_hash'], 0, 12) : '—') ?></td>
</tr>
<?php endforeach; ?>
</tbody>
</table>
<?php endif; ?>
</div>
</details>
</div>

<dialog id="pinModal" aria-labelledby="pinModalTitle">
<form method="post" action="" id="pinForm" class="dlg">
<h2 id="pinModalTitle">PIN 再設定</h2>
<input type="hidden" name="action" value="reset_pin">
<input type="hidden" name="csrf" value="<?= h($csrf) ?>">
<input type="hidden" name="learner_id" value="">
<input type="hidden" name="q" value="<?= h($q) ?>">
<input type="hidden" name="sort" value="<?= h($sort) ?>">
<div class="row">
<span class="hint">対象</span>
<span class="target-chip" id="pinTarget">—</span>
</div>
<div class="row">
<label for="newPinInput">新しい PIN（4〜6桁の半角英数字）</label>
<div class="pin-input-row">
<input id="newPinInput" name="new_pin" type="text" inputmode="text" maxlength="6" pattern="[A-Za-z0-9]{4,6}" autocomplete="off" required>
<button type="button" class="btn" id="genPinBtn">4桁自動生成</button>
</div>
</div>
<p class="hint">実行すると、この生徒の既存ログインはすべて失効します。</p>
<div class="dlg-actions">
<button type="button" class="btn btn-ghost js-close">キャンセル</button>
<button type="submit" class="btn btn-primary">再設定を実行</button>
</div>
</form>
</dialog>

<dialog id="deleteModal" aria-labelledby="deleteModalTitle">
<form method="post" action="" id="deleteForm" class="dlg">
<h2 id="deleteModalTitle">アカウント削除</h2>
<input type="hidden" name="action" value="delete_learner">
<input type="hidden" name="csrf" value="<?= h($csrf) ?>">
<input type="hidden" name="learner_id" value="">
<input type="hidden" name="q" value="<?= h($q) ?>">
<input type="hidden" name="sort" value="<?= h($sort) ?>">
<div class="row">
<span class="hint">削除する生徒</span>
<span class="target-chip" id="deleteTarget">—</span>
</div>
<p class="hint danger-text">学習記録とセッション履歴もすべて削除され、元に戻せません。</p>
<div class="row">
<label for="deleteConfirm">確認のためニックネームを入力してください</label>
<input id="deleteConfirm" name="confirm_nickname" type="text" autocomplete="off" required>
</div>
<div class="dlg-actions">
<button type="button" class="btn btn-ghost js-close">キャンセル</button>
<button type="submit" class="btn btn-danger" id="deleteSubmit" disabled>削除する</button>
</div>
</form>
</dialog>

<script>
(function () {
  'use strict';
  var pinModal = document.getElementById('pinModal');
  var deleteModal = document.getElementById('deleteModal');

  function openEl(d) {
    if (!d) return;
    if (typeof d.showModal === 'function') { if (!d.open) d.showModal(); }
    else d.setAttribute('open', 'open');
  }
  function closeEl(d) {
    if (!d) return;
    if (typeof d.close === 'function') { if (d.open) d.close(); }
    else d.removeAttribute('open');
  }

  Array.prototype.forEach.call(document.querySelectorAll('.js-pin-open'), function (btn) {
    btn.addEventListener('click', function () {
      var form = document.getElementById('pinForm');
      form.querySelector('input[name="learner_id"]').value = btn.getAttribute('data-id') || '';
      document.getElementById('pinTarget').textContent = btn.getAttribute('data-nickname') || '';
      var input = document.getElementById('newPinInput');
      input.value = '';
      openEl(pinModal);
      input.focus();
    });
  });

  document.getElementById('genPinBtn').addEventListener('click', function () {
    var n = 0;
    if (window.crypto && window.crypto.getRandomValues) {
      var buf = new Uint32Array(1);
      window.crypto.getRandomValues(buf);
      n = buf[0] % 10000;
    } else {
      n = Math.floor(Math.random() * 10000);
    }
    var input = document.getElementById('newPinInput');
    input.value = ('0000' + n).slice(-4);
    input.focus();
  });

  Array.prototype.forEach.call(document.querySelectorAll('.js-del-open'), function (btn) {
    btn.addEventListener('click', function () {
      var nick = btn.getAttribute('data-nickname') || '';
      var form = document.getElementById('deleteForm');
      form.querySelector('input[name="learner_id"]').value = btn.getAttribute('data-id') || '';
      document.getElementById('deleteTarget').textContent = nick;
      var confirmInput = document.getElementById('deleteConfirm');
      confirmInput.value = '';
      confirmInput.setAttribute('data-expected', nick);
      document.getElementById('deleteSubmit').disabled = true;
      openEl(deleteModal);
      confirmInput.focus();
    });
  });

  var deleteConfirm = document.getElementById('deleteConfirm');
  if (deleteConfirm) {
    deleteConfirm.addEventListener('input', function () {
      var expected = deleteConfirm.getAttribute('data-expected') || '';
      document.getElementById('deleteSubmit').disabled = (deleteConfirm.value !== expected);
    });
  }

  Array.prototype.forEach.call(document.querySelectorAll('.js-revoke-form'), function (form) {
    form.addEventListener('submit', function (ev) {
      var nick = form.getAttribute('data-nickname') || '';
      if (!window.confirm('「' + nick + '」の既存ログインを強制ログアウトさせます。よろしいですか？')) {
        ev.preventDefault();
      }
    });
  });

  Array.prototype.forEach.call(document.querySelectorAll('.js-close'), function (btn) {
    btn.addEventListener('click', function () {
      closeEl(btn.closest('dialog'));
    });
  });

  var copyBtn = document.getElementById('copyPin');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var el = document.getElementById('flashPinValue');
      var text = el ? el.textContent : '';
      function done() {
        copyBtn.textContent = 'コピーしました';
        window.setTimeout(function () { copyBtn.textContent = 'コピー'; }, 1800);
      }
      function fallback() {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); done(); } catch (e) {}
        document.body.removeChild(ta);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, fallback);
      } else {
        fallback();
      }
    });
  }

  var printBtn = document.getElementById('printPin');
  if (printBtn) {
    printBtn.addEventListener('click', function () { window.print(); });
  }
})();
</script>
</body>
</html>
