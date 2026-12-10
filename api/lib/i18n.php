<?php
declare(strict_types=1);

/**
 * F7 · Lectura bilingüe NO / EN con fallback limpio al noruego.
 *
 * `GET /api/heads` y `GET /api/heads/{slug}` aceptan `?lang=en`. Si existe la
 * traducción (`hint_en` / `story_en`) se devuelve en `hint` / `story` /
 * `description`; si está vacía se sirve el texto original en noruego.
 */

/** Idioma de lectura pedido por query string (no | en). */
function i18n_lang(): string
{
    $lang = strtolower(trim((string) ($_GET['lang'] ?? '')));
    return in_array($lang, ['no', 'en'], true) ? $lang : 'no';
}

/**
 * Aplica la traducción a una fila pública de `heads`, con fallback automático.
 * No expone las columnas `_en` en el contrato público (siguen en /api/admin/heads).
 */
function head_public_i18n(array $row, string $lang): array
{
    $hint = $row['hint'] ?? null;
    $story = $row['description'] ?? null;
    if ($lang === 'en') {
        $hintEn = $row['hint_en'] ?? null;
        $storyEn = $row['story_en'] ?? null;
        if (is_string($hintEn) && trim($hintEn) !== '') {
            $hint = $hintEn;
        }
        if (is_string($storyEn) && trim($storyEn) !== '') {
            $story = $storyEn;
        }
    }
    unset($row['hint_en'], $row['story_en']);
    $row['hint'] = $hint;
    $row['description'] = $story;
    $row['story'] = $story;
    return $row;
}
