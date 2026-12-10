<?php
declare(strict_types=1);

/**
 * Seed idempotente del panel y del rol helper:
 *   - admin  : control total del archivo maestro.
 *   - artist : Christian; correcciones, moderación y publicación.
 *   - helper : entusiasta del piloto; SOLO puede enviar propuestas (never
 *              publica, edita ni borra: esas rutas responden 403).
 *
 *   php api/migrations/seed_admin.php
 *
 * El rol vive en `users.role`. Si la cuenta ya existe se re-sincronizan rol y
 * nombre visible, nunca la contraseña. En producción estas cuentas se crean o
 * renombran desde el hosting.
 */

if (PHP_SAPI !== 'cli') {
    fwrite(STDERR, "Este script solo se ejecuta por CLI.\n");
    exit(1);
}

require_once __DIR__ . '/../lib/config.php';
require_once __DIR__ . '/../lib/db.php';

// Credenciales locales de prueba (documentadas en docs/F0-local.md).
$accounts = [
    ['email' => 'admin@jernhoder.local', 'password' => 'jernhoder-admin', 'name' => 'Christian Sunde', 'role' => 'admin'],
    ['email' => 'artist@jernhoder.local', 'password' => 'jernhoder-artist', 'name' => 'Christian Sunde · artist', 'role' => 'artist'],
    ['email' => 'helper@jernhoder.local', 'password' => 'jernhoder-helper', 'name' => 'Felthelper · pilot', 'role' => 'helper'],
];

try {
    $created = 0;
    $updated = 0;
    foreach ($accounts as $account) {
        $existing = db_one('SELECT id FROM users WHERE email = :email', ['email' => $account['email']]);
        if ($existing !== null) {
            db_exec(
                'UPDATE users SET role = :role, display_name = :name, deleted_at = NULL WHERE id = :id',
                ['role' => $account['role'], 'name' => $account['name'], 'id' => (int) $existing['id']]
            );
            $updated++;
            continue;
        }
        db_exec(
            'INSERT INTO users (email, password_hash, display_name, role, locale)
             VALUES (:email, :hash, :name, :role, :locale)',
            [
                'email' => $account['email'],
                'hash' => password_hash($account['password'], PASSWORD_DEFAULT),
                'name' => $account['name'],
                'role' => $account['role'],
                'locale' => 'nb',
            ]
        );
        $created++;
    }

    fwrite(STDOUT, sprintf(
        "Seed admin OK · creadas: %d · actualizadas: %d\n  admin : admin@jernhoder.local / jernhoder-admin\n  artist: artist@jernhoder.local / jernhoder-artist\n  helper: helper@jernhoder.local / jernhoder-helper\n",
        $created,
        $updated
    ));
} catch (Throwable $error) {
    fwrite(STDERR, 'Seed admin falló: ' . $error->getMessage() . "\n");
    exit(1);
}
