<?php
// app19 さくらレンタルサーバー API 設定ひな型
// 本番配置時は config.php としてコピーし、token_secret を安全なランダム文字列へ変更すること。

return [
    // DBファイルは必ず公開ディレクトリ(www)の外へ配置する
    'db_path' => getenv('APP19_DB_PATH') ?: (dirname(__DIR__, 3) . '/data/app19/app19.sqlite'),
    // CORS 許可 Origin 一覧
    'allowed_origins' => [
        'https://hori366191-ship-it.github.io',
        'http://localhost:8000',
        'http://127.0.0.1:8000',
    ],
    // セッショントークン署名用シークレット（本番では32バイト以上の乱数へ変更）
    'token_secret' => getenv('APP19_TOKEN_SECRET') ?: 'change-this-secret-in-production-app19',
    // トークン有効期間（秒・既定30日）
    'token_ttl_sec' => 60 * 60 * 24 * 30,
    // 簡易レートリミット（同一IP・1分あたりの最大リクエスト数）
    'rate_limit_per_min' => 120,
    // 講師向け管理ページのパスワードハッシュ（password_hash で生成。未設定なら管理画面は無効）
    'admin_password_hash' => getenv('APP19_ADMIN_PASSWORD_HASH') ?: '',
    // 管理画面の無操作タイムアウト（秒・既定30分）
    'admin_session_ttl_sec' => 60 * 30,
    // 管理画面の SQLite バックアップ保存先
    'admin_backup_dir' => getenv('APP19_BACKUP_DIR') ?: dirname(__DIR__, 3) . '/data/app19/backups',
];
