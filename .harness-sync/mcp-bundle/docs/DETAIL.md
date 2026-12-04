# Jernhoder MCP servers

Bundle de configuración generado por `../sync-env.ps1` a partir de `../plugins.json`.

## Qué hace

Inserta una fila `@deepseek-ai/dsh-mcp-client` por cada servidor MCP cuyos requisitos se cumplen en esta máquina. Los servidores aparecen como herramientas `mcp__<serverName>__<tool>` en la siguiente sesión.

| Servidor | Transporte | Requisito |
|---|---|---|
| `context7` | streamable-http | ninguno |
| `repomix` | stdio (`npx -y repomix --mcp`) | Node ≥ 18 en el PATH |
| `playwright` | stdio (`npx -y @playwright/mcp@latest`) | Node ≥ 18 en el PATH |
| `supabase` | streamable-http | `SUPABASE_ACCESS_TOKEN` en el entorno |
| `github` | streamable-http | `GITHUB_TOKEN` en el entorno |

## Qué no hace

- No guarda credenciales: los tokens se leen del entorno del proceso (`!!js process.env.*`) y nunca viven en este repositorio.
- No instala los paquetes que ejecuta `npx`: se resuelven la primera vez que arranca el servidor.
- No activa un servidor cuyos requisitos falten; simplemente no genera su fila.

## Regenerar

```powershell
pwsh -File .harness-sync/sync-env.ps1 -Apply
```

Con `-Apply` reescribe `cordis.patch.yml` y, si el bundle no está instalado en el perfil, lo instala con el CLI de Harness.
