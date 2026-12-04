# .harness-sync

Entorno global de **DeepSeek Harness** que viaja con el repo, para que Casa y Oficina
tengan los mismos plugins sin configurarlos a mano.

## Qué hay aquí

| Archivo | Para qué |
|---|---|
| `plugins.json` | Única fuente de verdad: los 6 plugins, su tipo, su transporte y sus requisitos. |
| `mcp-bundle/` | Bundle `@local/jernhoder-mcp` que DSH instala en el perfil. El `cordis.patch.yml` es **generado**. |
| `sync-env.ps1` | Revisa requisitos, regenera el patch e instala el bundle si falta. |

## Cómo se usa al llegar a otro PC

```powershell
git pull
powershell -ExecutionPolicy Bypass -File .harness-sync/sync-env.ps1          # plan, no escribe nada
powershell -ExecutionPolicy Bypass -File .harness-sync/sync-env.ps1 -Apply   # escribe el patch e instala
```

Después, reinicia Harness. La primera sesión del perfil es la que estrena las herramientas
`mcp__<server>__<tool>`.

## Estado de los 6

`sync-env.ps1` decide en cada máquina qué se puede activar. Hoy, en este PC:

| Plugin | Tipo | Estado | Por qué |
|---|---|---|---|
| `context7` | MCP (HTTP) | activo | No necesita nada. |
| `frontend-design` | skill | activo | Vive en `.agents/skills/frontend-design`. |
| `repomix` | MCP (stdio) | bloqueado | `npx repomix --mcp` exige **Node ≥ 18**; aquí hay 12.18. |
| `playwright` | MCP (stdio) | bloqueado | `npx @playwright/mcp` exige **Node ≥ 18**. |
| `supabase` | MCP (HTTP) | bloqueado | Falta `SUPABASE_ACCESS_TOKEN`. |
| `github` | MCP (HTTP) | bloqueado | Falta `GITHUB_TOKEN`. |

En cuanto actualices Node o exportes el token, vuelve a ejecutar `sync-env.ps1 -Apply`:
el servidor correspondiente entra solo en el patch y en el perfil.

## Qué NO viaja por git

- **Tokens y credenciales**: los lee del entorno del proceso (`process.env`) en tiempo de
  arranque. Nunca se escriben en `plugins.json` ni en el patch.
- **Paquetes de los servidores stdio**: `npx` los descarga la primera vez que arranca cada
  servidor; por eso el primer arranque puede tardar.
- **`node_modules` y locks del perfil**: los gestiona DSH (`plugin_manager` / `dsh plugin`).

## Añadir un plugin

1. Añade la entrada a `plugins.json` (MCP: `serverName`, `transport`, `url` o `command`+`args`,
   `requires`). Para una skill, `kind: "skill"` y su carpeta bajo `.agents/skills/`.
2. `sync-env.ps1` (plan) para ver qué haría.
3. `-Apply` para escribir el patch y, si hace falta, instalar.

## Nota sobre el bundle

La instalación local **enlaza** la carpeta `.harness-sync/mcp-bundle` al perfil. Si mueves
el repo, desinstala el bundle o vuelve a ejecutar `sync-env.ps1 -Apply` en la ruta nueva.
