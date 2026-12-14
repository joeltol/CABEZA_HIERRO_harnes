<?php
declare(strict_types=1);

/**
 * F19 · Jerarquía estricta de 5 roles del proyecto.
 *
 *   superadmin  Admin total: usuarios, roles, borrado/creación, pilot_gate,
 *               features/etapas, estadísticas y catálogo.
 *   artist      Catálogo directo (esculturas, GPS, textos, fotos oficiales) y
 *               bypass automático de pilot_gate. Sin usuarios ni sistema.
 *   helper      Modo Campo: propuestas pendientes de revisión + bypass de
 *               pilot_gate. Sin edición directa ni borrado.
 *   pilot       App completa durante «Lukket pilot» (bypass de pilot_gate).
 *   user        Público general (bloqueado por pilot_gate salvo clave).
 *
 * Los permisos finos se aplican en las rutas (require_role) y estas
 * capacidades se exponen en /auth/me para que la PWA adapte su interfaz.
 */

const APP_ROLES = ['superadmin', 'artist', 'helper', 'pilot', 'user'];
const ROLE_SUPERADMIN = 'superadmin';
const ROLE_ARTIST = 'artist';
const ROLE_HELPER = 'helper';
const ROLE_PILOT = 'pilot';
const ROLE_USER = 'user';

function role_is_valid(mixed $role): bool
{
    return is_string($role) && in_array($role, APP_ROLES, true);
}

/** Normaliza un rol entrante (minúsculas, sin espacios); null si no vale. */
function role_normalize(mixed $role): ?string
{
    if (!is_string($role)) {
        return null;
    }
    $clean = strtolower(trim($role));
    return in_array($clean, APP_ROLES, true) ? $clean : null;
}

/**
 * Capacidades de un rol, para la PWA y para documentar la matriz.
 *
 * @return array<string, bool>
 */
function role_capabilities(string $role): array
{
    $role = in_array($role, APP_ROLES, true) ? $role : ROLE_USER;
    $field = in_array($role, [ROLE_SUPERADMIN, ROLE_ARTIST, ROLE_HELPER], true);
    return [
        'admin' => $role === ROLE_SUPERADMIN,
        'users' => $role === ROLE_SUPERADMIN,
        'settings' => $role === ROLE_SUPERADMIN,
        'stats' => $role === ROLE_SUPERADMIN,
        'field_mode' => $field,
        'catalog_edit' => in_array($role, [ROLE_SUPERADMIN, ROLE_ARTIST], true),
        'catalog_delete' => in_array($role, [ROLE_SUPERADMIN, ROLE_ARTIST], true),
        'proposals' => $field,
        'bypass_pilot' => in_array($role, [ROLE_SUPERADMIN, ROLE_ARTIST, ROLE_HELPER, ROLE_PILOT], true),
    ];
}

/** Roles que entran al panel de estudio (admin.html) y en qué capacidad. */
function role_has_studio_access(string $role): bool
{
    return in_array($role, [ROLE_SUPERADMIN, ROLE_ARTIST, ROLE_HELPER], true);
}

/**
 * ¿Puede este rol saltarse pilot_gate? (pilot/artist/helper/superadmin).
 * El rol `user` sigue necesitando cookie de código o puerta abierta.
 */
function role_bypasses_pilot(string $role): bool
{
    return role_capabilities($role)['bypass_pilot'];
}
