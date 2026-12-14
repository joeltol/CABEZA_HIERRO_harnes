<?php
declare(strict_types=1);

/**
 * Seed idempotente del panel y de la jerarquía de 5 roles (F19):
 *   - superadmin : Admin total (usuarios, roles, pilot_gate, features, stats,
 *                  catálogo). Sustituye al antiguo rol `admin`.
 *   - artist     : Christian; catálogo directo, fotos oficiales y bypass de
 *                  pilot_gate. Sin usuarios ni configuración del sistema.
 *   - helper     : entusiasta del piloto; SOLO propuestas de campo (nunca
 *                  publica, edita ni borra) y bypass de pilot_gate.
 *   - pilot      : app completa durante «Lukket pilot» (bypass de pilot_gate).
 *   - user       : público general (bloqueado por pilot_gate salvo clave).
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
    ['email' => 'admin@jernhoder.local', 'password' => 'jernhoder-admin', 'name' => 'Christian Sunde', 'role' => 'superadmin'],
    ['email' => 'artist@jernhoder.local', 'password' => 'jernhoder-artist', 'name' => 'Christian Sunde · artist', 'role' => 'artist'],
    ['email' => 'helper@jernhoder.local', 'password' => 'jernhoder-helper', 'name' => 'Felthelper · helper', 'role' => 'helper'],
    ['email' => 'pilot@jernhoder.local', 'password' => 'jernhoder-pilot', 'name' => 'Pilot · Jernhoder', 'role' => 'pilot'],
    ['email' => 'user@jernhoder.local', 'password' => 'jernhoder-user', 'name' => 'Utforsker', 'role' => 'user'],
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
        "Seed admin OK · creadas: %d · actualizadas: %d\n"
        . "  superadmin: admin@jernhoder.local / jernhoder-admin\n"
        . "  artist    : artist@jernhoder.local / jernhoder-artist\n"
        . "  helper    : helper@jernhoder.local / jernhoder-helper\n"
        . "  pilot     : pilot@jernhoder.local / jernhoder-pilot\n"
        . "  user      : user@jernhoder.local / jernhoder-user\n",
        $created,
        $updated
    ));
} catch (Throwable $error) {
    fwrite(STDERR, 'Seed admin falló: ' . $error->getMessage() . "\n");
    exit(1);
}
