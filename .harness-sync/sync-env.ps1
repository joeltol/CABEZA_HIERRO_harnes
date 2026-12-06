#requires -Version 5.1
<#
.SYNOPSIS
  Replica el entorno global de Harness (Casa <-> Oficina) en este PC.

.DESCRIPTION
  Lee .harness-sync/plugins.json y genera .harness-sync/mcp-bundle/cordis.patch.yml
  con una fila MCP por cada servidor cuyos requisitos se cumplen aqui. Con -Apply
  escribe el patch y, si el bundle no esta instalado en el perfil, lo instala con
  el CLI de Harness.

  Sin -Apply solo informa (plan). Nunca escribe credenciales: los tokens se leen
  del entorno del proceso en tiempo de arranque.

.PARAMETER Apply
  Escribe cordis.patch.yml y, si falta, instala el bundle en el perfil.

.PARAMETER SkipInstall
  Con -Apply, solo regenera el patch; no intenta instalar el bundle.

.PARAMETER Profile
  Perfil de Harness. Por defecto $env:DSH_PROFILE y, si no existe, 'desktop'.

.EXAMPLE
  pwsh -File .harness-sync/sync-env.ps1
  pwsh -File .harness-sync/sync-env.ps1 -Apply
#>
[CmdletBinding()]
param(
  [switch]$Apply,
  [switch]$SkipInstall,
  [string]$Profile = $(if ($env:DSH_PROFILE) { $env:DSH_PROFILE } else { 'desktop' })
)

$ErrorActionPreference = 'Stop'
$syncDir = $PSScriptRoot
$repoRoot = Split-Path -Parent $syncDir
$bundleDir = Join-Path $syncDir 'mcp-bundle'
$manifestPath = Join-Path $syncDir 'plugins.json'
$patchPath = Join-Path $bundleDir 'cordis.patch.yml'
$bundleName = '@local/jernhoder-mcp'

function Get-NodeVersion {
  $cmd = Get-Command node -ErrorAction SilentlyContinue
  if (-not $cmd) { return $null }
  try {
    $raw = (& $cmd.Source -v) 2>$null
    if ($raw -match 'v?(\d+)\.(\d+)\.(\d+)') { return [version]"$($Matches[1]).$($Matches[2]).$($Matches[3])" }
  } catch { }
  return $null
}

function Get-DshCli {
  $cmd = Get-Command dsh -ErrorAction SilentlyContinue
  if ($cmd) { return $cmd.Source }
  if ($env:DSH_INSTALL_DIR) {
    $dir = $env:DSH_INSTALL_DIR
    while ($dir -and (Test-Path $dir)) {
      $candidate = Join-Path $dir 'resources\runtime\cli\bin\dsh.cmd'
      if (Test-Path $candidate) { return $candidate }
      $dir = Split-Path -Parent $dir
    }
  }
  return $null
}

function Get-ProfileDir {
  if ($env:DSH_PROFILE_DIR -and (Split-Path -Leaf $env:DSH_PROFILE_DIR) -eq $Profile) { return $env:DSH_PROFILE_DIR }
  if ($env:DSH_HOME) { return (Join-Path $env:DSH_HOME "profiles\$Profile") }
  return $null
}

function Test-Requirement {
  param([string]$Requirement, [version]$NodeVersion)
  if ($Requirement -like 'node>=*') {
    $raw = $Requirement -replace '^node>=', ''
    if ($raw -notmatch '\.') { $raw = "$raw.0" }
    $min = [version]$raw
    return ($null -ne $NodeVersion -and $NodeVersion -ge $min)
  }
  if ($Requirement -match '^[A-Z][A-Z0-9_]+$') {
    return [bool](Test-Path "env:$Requirement")
  }
  return $false
}

function Format-YamlString {
  param([string]$Value)
  return "'" + ($Value -replace "'", "''") + "'"
}

$manifest = Get-Content $manifestPath -Raw | ConvertFrom-Json
$nodeVersion = Get-NodeVersion
$profileDir = Get-ProfileDir

Write-Host ''
Write-Host "Harness sync  perfil=$Profile  node=$(if ($nodeVersion) { $nodeVersion } else { 'no encontrado' })" -ForegroundColor Cyan
Write-Host "workspace: $repoRoot"
Write-Host ''

$rows = New-Object System.Collections.Generic.List[string]
$plan = New-Object System.Collections.Generic.List[object]

foreach ($plugin in $manifest.plugins) {
  $missing = @()
  foreach ($req in @($plugin.requires)) {
    if (-not (Test-Requirement -Requirement $req -NodeVersion $nodeVersion)) { $missing += $req }
  }

  if ($plugin.kind -eq 'skill') {
    $skillPath = $plugin.path
    if ($skillPath.StartsWith('~')) { $skillPath = Join-Path $HOME ($skillPath.Substring(1).TrimStart('\', '/')) }
    elseif (-not [System.IO.Path]::IsPathRooted($skillPath)) { $skillPath = Join-Path $repoRoot $skillPath }
    $present = Test-Path (Join-Path $skillPath 'SKILL.md')
    $plan.Add([pscustomobject]@{ Plugin = $plugin.id; Kind = 'skill'; State = $(if ($present) { 'ok' } else { 'falta' }); Reason = $plugin.path })
    continue
  }

  if ($missing.Count -gt 0) {
    $plan.Add([pscustomobject]@{ Plugin = $plugin.id; Kind = $plugin.kind; State = 'bloqueado'; Reason = ($missing -join ', ') })
    continue
  }

  $lines = @()
  $lines += "    - id: mcp-$($plugin.id)"
  $lines += "      name: '@deepseek-ai/dsh-mcp-client'"
  $lines += "      config:"
  $lines += "        serverName: $($plugin.serverName)"
  $lines += "        transport: $($plugin.transport)"
  if ($plugin.transport -eq 'streamable-http') {
    $lines += "        url: $(Format-YamlString $plugin.url)"
    $requiredEnv = @($plugin.env | Where-Object { $_ })
    if ($requiredEnv.Count -gt 0) {
      $lines += "        headers:"
      foreach ($name in $requiredEnv) {
        $expr = '`Bearer ${process.env.' + $name + '}`'
        $lines += "          Authorization: !!js '" + $expr + "'"
      }
    }
  } else {
    $lines += "        command: $(Format-YamlString $plugin.command)"
    $lines += "        args:"
    foreach ($arg in $plugin.args) { $lines += "          - $(Format-YamlString $arg)" }
    $requiredEnv = @($plugin.env | Where-Object { $_ })
    if ($requiredEnv.Count -gt 0) {
      $lines += "        env:"
      foreach ($name in $requiredEnv) { $lines += "          ${name}: !!js process.env.$name" }
    }
  }
  $lines += "        startupTimeoutMs: 30000"
  $lines += "        failOnStartupError: false"

  if ($rows.Count -gt 0) { $rows.Add('') }
  $rows.AddRange([string[]]$lines)
  $plan.Add([pscustomobject]@{ Plugin = $plugin.id; Kind = $plugin.kind; State = 'listo'; Reason = $plugin.transport })
}

$plan | Format-Table -AutoSize

$yaml = @()
$yaml += '# GENERADO por .harness-sync/sync-env.ps1 desde plugins.json. No editar a mano.'
$yaml += "# Perfil: $Profile"
$yaml += '- insert:'
$yaml += $rows.ToArray()
$content = ($yaml -join "`n") + "`n"

Write-Host '--- cordis.patch.yml (previsualizacion) ---' -ForegroundColor DarkCyan
Write-Host $content

if (-not $Apply) {
  Write-Host 'Plan solamente. Aplica con: pwsh -File .harness-sync/sync-env.ps1 -Apply' -ForegroundColor Yellow
  exit 0
}

function Write-Utf8NoBom {
  param([string]$Path, [string]$Text)
  $encoding = New-Object System.Text.UTF8Encoding($false)
  [System.IO.File]::WriteAllText($Path, $Text, $encoding)
}

$current = if (Test-Path $patchPath) { Get-Content $patchPath -Raw } else { '' }
if ($current -ne $content) {
  Write-Utf8NoBom -Path $patchPath -Text $content
  Write-Host "patch escrito: $patchPath" -ForegroundColor Green
} else {
  Write-Host 'patch sin cambios' -ForegroundColor DarkGray
}

if ($SkipInstall) {
  Write-Host 'Instalacion omitida (-SkipInstall).' -ForegroundColor Yellow
  exit 0
}

if (-not $profileDir) {
  Write-Warning 'No se encontro DSH_HOME ni DSH_PROFILE_DIR; no se puede comprobar el perfil.'
  exit 1
}

$profilePkgPath = Join-Path $profileDir 'package.json'
if (-not (Test-Path $profilePkgPath)) {
  Write-Warning "El perfil '$Profile' no existe en $profileDir"
  exit 1
}

$profilePkg = Get-Content $profilePkgPath -Raw | ConvertFrom-Json
$bundles = @($profilePkg.dsh.profile.bundles)
if ($bundles -contains $bundleName) {
  Write-Host "bundle ya instalado en '$Profile'" -ForegroundColor Green
} else {
  $dsh = Get-DshCli
  if (-not $dsh) {
    Write-Warning "Bundle no instalado y no se encontro el CLI 'dsh'. Instalalo desde Plugins > Add plugin con la carpeta $bundleDir"
    exit 1
  }
  Write-Host "instalando bundle con el CLI: $dsh" -ForegroundColor Cyan
  & $dsh plugin --profile $Profile add $bundleDir
  if ($LASTEXITCODE -ne 0) { Write-Warning "dsh plugin add fallo (exit $LASTEXITCODE)"; exit 1 }

  $profilePkg = Get-Content $profilePkgPath -Raw | ConvertFrom-Json
  $bundles = @($profilePkg.dsh.profile.bundles)
  if ($bundles -notcontains $bundleName) {
    $profilePkg.dsh.profile.bundles = @($bundles + $bundleName)
    Write-Utf8NoBom -Path $profilePkgPath -Text ($profilePkg | ConvertTo-Json -Depth 10)
    Write-Host "bundle '$bundleName' registrado en $profilePkgPath" -ForegroundColor Green
  }
  Write-Host 'Reinicia Harness para que el bundle nuevo se cargue.' -ForegroundColor Yellow
}

exit 0
