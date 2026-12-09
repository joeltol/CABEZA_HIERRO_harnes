<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';

/**
 * Conexión PDO única por petición. Errores en excepción: el front controller los
 * convierte en JSON 503 sin filtrar credenciales.
 */
function db(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $config = app_config()['db'];
    $dsn = sprintf(
        'mysql:host=%s;port=%d;dbname=%s;charset=%s',
        $config['host'],
        (int) $config['port'],
        $config['name'],
        $config['charset']
    );

    try {
        $pdo = new PDO($dsn, (string) $config['user'], (string) $config['password'], [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
            PDO::ATTR_STRINGIFY_FETCHES => false,
        ]);
    } catch (PDOException $error) {
        throw new RuntimeException('db_unavailable: ' . $error->getMessage(), 0, $error);
    }

    return $pdo;
}

/** @return array<int, array<string, mixed>> */
function db_all(string $sql, array $params = []): array
{
    $stmt = db()->prepare($sql);
    $stmt->execute($params);
    return $stmt->fetchAll();
}

/** @return array<string, mixed>|null */
function db_one(string $sql, array $params = []): ?array
{
    $stmt = db()->prepare($sql);
    $stmt->execute($params);
    $row = $stmt->fetch();
    return $row === false ? null : $row;
}

/** Ejecuta y devuelve filas afectadas. */
function db_exec(string $sql, array $params = []): int
{
    $stmt = db()->prepare($sql);
    $stmt->execute($params);
    return $stmt->rowCount();
}

/** Último id insertado. */
function db_last_id(): int
{
    return (int) db()->lastInsertId();
}

/** Versión del servidor MySQL/MariaDB. */
function db_version(): string
{
    $row = db_one('SELECT VERSION() AS version');
    return (string) ($row['version'] ?? '');
}
