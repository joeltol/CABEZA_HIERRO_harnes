<#
.SYNOPSIS
    Entorno local portable de Jernhoder: PHP 8.4 + MariaDB 11.4 + API F0.

.DESCRIPTION
    Descarga binarios portables SOLO la primera vez (sin instalador ni permisos de
    administrador) dentro de tools/ (ignorado por git), inicializa la base de datos,
    arranca MariaDB y el servidor embebido de PHP, aplica la migracion y el seed, y
    deja el mismo backend que se subira a Domeneshop servido en:

        http://127.0.0.1:8081/            (sitio publico, public/)
        http://127.0.0.1:8081/api/health (API PHP + MySQL real)

    Node.js solo se usa si hay que regenerar public/; en runtime no hace falta.

.PARAMETER Action
    all     = setup + start + migrate + seed + status (por defecto)
    setup   = descarga binarios, crea config.local.php e inicializa el datadir
    start   = arranca MariaDB + PHP (y migra/siembra si hace falta)
    stop    = para ambos procesos
    status  = muestra puertos, PIDs y salud de la API
    migrate = aplica api/migrations/001_init.sql
    seed    = carga las cabezas reales del catalogo en MySQL

.EXAMPLE
    powershell -ExecutionPolicy Bypass -File .\scripts\local-env.ps1 all

.EXAMPLE
    powershell -ExecutionPolicy Bypass -File .\scripts\local-env.ps1 stop
#>
[CmdletBinding()]
param(
    [ValidateSet('all', 'setup', 'start', 'stop', 'status', 'migrate', 'seed')]
    [string]$Action = 'all'
)

$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'

$Root = Split-Path -Parent $PSScriptRoot
$Tools = Join-Path $Root 'tools'
$PhpDir = Join-Path $Tools 'php'
$MariaRoot = Join-Path $Tools 'mariadb'
$DataDir = Join-Path $Tools 'data'
$RunDir = Join-Path $Tools 'run'
$PhpExe = Join-Path $PhpDir 'php.exe'
$PhpIni = Join-Path $PhpDir 'php.ini'
$script:MariaBin = $null
$PHP_PORT = 8081
$MYSQL_PORT = 3307
$DB_NAME = 'jernhoder'
$DB_USER = 'jernhoder'
$DB_PASS = 'jernhoder-local'
$PHP_URL = 'https://windows.php.net/downloads/releases/php-8.4.28-nts-Win32-vs17-x64.zip'
$MARIADB_URL = 'https://archive.mariadb.org/mariadb-11.4.5/winx64-packages/mariadb-11.4.5-winx64.zip'

function Write-Step([string]$Text) { Write-Host "== $Text" -ForegroundColor Cyan }
function Write-Ok([string]$Text) { Write-Host "   $Text" -ForegroundColor Green }
function Write-Warn([string]$Text) { Write-Host "   $Text" -ForegroundColor Yellow }

function Ensure-Dirs {
    foreach ($dir in @($Tools, $DataDir, $RunDir)) {
        if (-not (Test-Path -LiteralPath $dir)) { New-Item -ItemType Directory -Path $dir -Force | Out-Null }
    }
}

function Download-File([string]$Url, [string]$OutFile) {
    if (Test-Path -LiteralPath $OutFile) { return }
    Write-Step ("Descargando " + (Split-Path -Leaf $OutFile))
    Invoke-WebRequest -UseBasicParsing -TimeoutSec 900 -Uri $Url -OutFile $OutFile
    Write-Ok (("{0:N1} MB" -f ((Get-Item -LiteralPath $OutFile).Length / 1MB)))
}

function Expand-Zip([string]$Zip, [string]$Dest) {
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    if (Test-Path -LiteralPath $Dest) { Remove-Item -LiteralPath $Dest -Recurse -Force }
    [System.IO.Compression.ZipFile]::ExtractToDirectory($Zip, $Dest)
}

function Find-MariaBin {
    if ($script:MariaBin) { return $script:MariaBin }
    $exe = Get-ChildItem -Path $MariaRoot -Recurse -Filter 'mariadbd.exe' -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($exe) { $script:MariaBin = $exe.DirectoryName }
    return $script:MariaBin
}

function Ensure-Php {
    if (-not (Test-Path -LiteralPath $PhpExe)) {
        $zip = Join-Path $Tools 'php.zip'
        Download-File $PHP_URL $zip
        Expand-Zip $zip $PhpDir
        if (-not (Test-Path -LiteralPath $PhpExe)) { throw "php.exe no encontrado tras descomprimir $zip" }
    }
    if (-not (Test-Path -LiteralPath $PhpIni)) {
        $source = Join-Path $PhpDir 'php.ini-development'
        $lines = @()
        if (Test-Path -LiteralPath $source) { $lines = Get-Content -LiteralPath $source }
        $lines = $lines | ForEach-Object {
            $line = $_
            if ($line -match '^\s*;?\s*extension_dir\s*=') { return 'extension_dir = "ext"' }
            if ($line -match '^\s*;\s*extension\s*=\s*(pdo_mysql|openssl|mbstring|curl|fileinfo)\s*$') {
                return ($line -replace '^\s*;\s*', '')
            }
            if ($line -match '^\s*;?\s*date\.timezone\s*=') { return 'date.timezone = "UTC"' }
            return $line
        }
        if (-not ($lines -match '^\s*extension\s*=\s*pdo_mysql\s*$')) { $lines += 'extension=pdo_mysql' }
        Set-Content -LiteralPath $PhpIni -Value $lines -Encoding ASCII
    }
    # F2: el %TEMP% del sistema puede no ser escribible para el proceso de PHP
    # (falla la subida de fotos). Se fuerza un tmp dentro de tools/, escribible.
    $phpTmp = Join-Path $Tools 'tmp'
    if (-not (Test-Path -LiteralPath $phpTmp)) { New-Item -ItemType Directory -Path $phpTmp -Force | Out-Null }
    $ini = Get-Content -LiteralPath $PhpIni
    $changed = $false
    $ini = $ini | ForEach-Object {
        if ($_ -match '^\s*;?\s*upload_tmp_dir\s*=') { $changed = $true; return ('upload_tmp_dir = "' + $phpTmp + '"') }
        if ($_ -match '^\s*;?\s*sys_temp_dir\s*=') { $changed = $true; return ('sys_temp_dir = "' + $phpTmp + '"') }
        return $_
    }
    if (-not ($ini -match '^\s*upload_tmp_dir\s*=')) { $ini += ('upload_tmp_dir = "' + $phpTmp + '"'); $changed = $true }
    if (-not ($ini -match '^\s*sys_temp_dir\s*=')) { $ini += ('sys_temp_dir = "' + $phpTmp + '"'); $changed = $true }
    if ($changed) { Set-Content -LiteralPath $PhpIni -Value $ini -Encoding ASCII }
    Write-Ok 'PHP portable listo con pdo_mysql'
}

function Ensure-MariaDb {
    $bin = Find-MariaBin
    if ($bin) { return $bin }
    $zip = Join-Path $Tools 'mariadb.zip'
    Download-File $MARIADB_URL $zip
    $tmp = Join-Path $Tools 'mariadb-extract'
    Expand-Zip $zip $tmp
    $inner = Get-ChildItem -Path $tmp -Directory | Select-Object -First 1
    if (-not $inner) { throw "MariaDB: estructura inesperada en $zip" }
    if (Test-Path -LiteralPath $MariaRoot) { Remove-Item -LiteralPath $MariaRoot -Recurse -Force }
    Move-Item -LiteralPath $inner.FullName -Destination $MariaRoot
    Remove-Item -LiteralPath $tmp -Recurse -Force -ErrorAction SilentlyContinue
    $bin = Find-MariaBin
    if (-not $bin) { throw 'mariadbd.exe no encontrado tras descomprimir MariaDB' }
    Write-Ok "MariaDB portable listo: $bin"
    return $bin
}

function Write-LocalConfig {
    $local = Join-Path $Root 'config.local.php'
    if (Test-Path -LiteralPath $local) { return }
    $example = Join-Path $Root 'config.example.php'
    if (-not (Test-Path -LiteralPath $example)) { throw 'Falta config.example.php' }
    $content = Get-Content -LiteralPath $example -Raw
    $content = $content.Replace('cambia-esta-clave', $DB_PASS)
    $content = $content.Replace("'port' => 3307", "'port' => $MYSQL_PORT")
    Set-Content -LiteralPath $local -Value $content -Encoding UTF8
    Write-Ok "config.local.php creado (password local: $DB_PASS)"
}

function Test-Port([int]$Port) {
    try {
        $client = New-Object System.Net.Sockets.TcpClient
        $client.Connect('127.0.0.1', $Port)
        $client.Close()
        return $true
    } catch { return $false }
}

function Wait-Port([int]$Port, [int]$TimeoutSeconds = 60) {
    $deadline = (Get-Date).AddSeconds($TimeoutSeconds)
    while ((Get-Date) -lt $deadline) {
        if (Test-Port $Port) { return $true }
        Start-Sleep -Milliseconds 500
    }
    return $false
}

function Get-MysqlExe {
    $bin = Find-MariaBin
    if (-not $bin) { throw 'MariaDB no esta instalado; ejecuta setup' }
    $client = Join-Path $bin 'mysql.exe'
    if (-not (Test-Path -LiteralPath $client)) { throw "No encuentro mysql.exe en $bin" }
    return $client
}

# Arranca un proceso desacoplado del host que llama al script. Start-Process deja
# al proceso hijo atado a los handles del padre y `powershell -File` no termina
# mientras el servidor siga vivo; Win32_Process.Create si lo desacopla (y por eso
# el comando devuelve el control al instante).
function Start-Detached([string]$Name, [string]$Exe, [string]$ArgLine, [string]$OutLog, [string]$ErrLog) {
    $cmdFile = Join-Path $RunDir ("start-$Name.cmd")
    $lines = @(
        '@echo off',
        ('"' + $Exe + '" ' + $ArgLine + ' >"' + $OutLog + '" 2>"' + $ErrLog + '"')
    )
    Set-Content -LiteralPath $cmdFile -Value $lines -Encoding ASCII
    $line = 'cmd.exe /c call "' + $cmdFile + '"'
    $startup = ([wmiclass]'Win32_Process').Create($line, $null, $null)
    $processId = [int]$startup.ProcessId
    if ($processId -le 0) { throw "No se pudo arrancar $Name" }
    $processId | Set-Content -LiteralPath (Join-Path $RunDir "$Name.pid")
    return $processId
}

function Start-MariaDb {
    if (Test-Port $MYSQL_PORT) { Write-Ok "MariaDB ya escucha en $MYSQL_PORT"; return }
    $bin = Ensure-MariaDb
    $mariadbd = Join-Path $bin 'mariadbd.exe'
    $installDb = Join-Path $bin 'mariadb-install-db.exe'
    $initialized = Test-Path -LiteralPath (Join-Path $DataDir 'mysql')
    if (-not $initialized) {
        Write-Step 'Inicializando datadir de MariaDB'
        if (-not (Test-Path -LiteralPath $installDb)) { throw 'No encuentro mariadb-install-db.exe' }
        & $installDb --datadir=$DataDir --port=$MYSQL_PORT 2>&1 | Out-Null
        if ($LASTEXITCODE -ne 0) { throw "mariadb-install-db fallo ($LASTEXITCODE)" }
    }
    Write-Step "Arrancando MariaDB en 127.0.0.1:$MYSQL_PORT"
    $tmpDir = Join-Path $DataDir 'tmp'
    if (-not (Test-Path -LiteralPath $tmpDir)) { New-Item -ItemType Directory -Path $tmpDir -Force | Out-Null }
    # my.ini con rutas entre comillas: el proyecto vive en una ruta con espacios
    # ("CHRISTIAN SUNDE"), y Windows rompe --datadir sin comillas.
    $toSlash = { param($value) $value.Replace('\', '/') }
    $ini = Join-Path $RunDir 'my.ini'
    $iniLines = @(
        '[mysqld]',
        ('datadir="' + (& $toSlash $DataDir) + '"'),
        ("port=$MYSQL_PORT"),
        'bind-address=127.0.0.1',
        ('tmpdir="' + (& $toSlash $tmpDir) + '"'),
        ('log-error="' + (& $toSlash (Join-Path $RunDir 'mariadb-server.log')) + '"'),
        ('pid-file="' + (& $toSlash (Join-Path $RunDir 'mariadb-server.pid')) + '"'),
        '[client]',
        ("port=$MYSQL_PORT")
    )
    Set-Content -LiteralPath $ini -Value $iniLines -Encoding ASCII
    $log = Join-Path $RunDir 'mariadb.log'
    $errLog = Join-Path $RunDir 'mariadb.err.log'
    $processId = Start-Detached 'mariadb' $mariadbd ('--defaults-file="' + $ini + '"') $log $errLog
    if (-not (Wait-Port $MYSQL_PORT 90)) { throw "MariaDB no abrio el puerto $MYSQL_PORT (revisa $RunDir\\mariadb-server.log)" }
    Write-Ok "MariaDB listo (PID $processId)"
}

function Ensure-Database {
    $mysql = Get-MysqlExe
    $sql = "CREATE DATABASE IF NOT EXISTS $DB_NAME CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;" +
        "CREATE USER IF NOT EXISTS '$DB_USER'@'127.0.0.1' IDENTIFIED BY '$DB_PASS';" +
        "CREATE USER IF NOT EXISTS '$DB_USER'@'localhost' IDENTIFIED BY '$DB_PASS';" +
        "GRANT ALL PRIVILEGES ON $DB_NAME.* TO '$DB_USER'@'127.0.0.1';" +
        "GRANT ALL PRIVILEGES ON $DB_NAME.* TO '$DB_USER'@'localhost';" +
        "FLUSH PRIVILEGES;"
    & $mysql -h 127.0.0.1 -P $MYSQL_PORT -u root --skip-ssl --execute=$sql
    if ($LASTEXITCODE -ne 0) { throw 'No se pudo crear la base de datos o el usuario (root con contrasena?)' }
    Write-Ok "Base de datos $DB_NAME y usuario $DB_USER listos"
}

function Invoke-Migration {
    $mysql = Get-MysqlExe
    # F1: se aplican TODAS las migraciones .sql de api/migrations en orden
    # lexicografico (001_init.sql, 002_transfer_codes.sql, ...), de forma
    # idempotente. Una migracion rota detiene el resto.
    $migrations = Get-ChildItem -LiteralPath (Join-Path $Root 'api/migrations') -Filter '*.sql' |
        Sort-Object Name
    if (-not $migrations) { throw 'No hay migraciones .sql en api/migrations' }
    foreach ($migration in $migrations) {
        Write-Step ("Aplicando " + $migration.Name)
        Get-Content -LiteralPath $migration.FullName -Raw |
            & $mysql -h 127.0.0.1 -P $MYSQL_PORT -u $DB_USER "--password=$DB_PASS" --skip-ssl $DB_NAME
        if ($LASTEXITCODE -ne 0) { throw ("La migracion " + $migration.Name + " fallo ($LASTEXITCODE)") }
    }
    Write-Ok ("Esquema aplicado (" + $migrations.Count + " migraciones)")
}

function Invoke-Seed {
    Ensure-Php
    Write-Step 'Sembrando cabezas reales desde data/jernhoder-verified.json'
    $seed = Join-Path $Root 'api/migrations/seed_heads.php'
    & $PhpExe -c $PhpIni $seed
    if ($LASTEXITCODE -ne 0) { throw "El seed fallo ($LASTEXITCODE)" }
    Write-Step 'Sembrando hitos sobrios (achievements)'
    $achievementsSeed = Join-Path $Root 'api/migrations/seed_achievements.php'
    & $PhpExe -c $PhpIni $achievementsSeed
    if ($LASTEXITCODE -ne 0) { throw "El seed de hitos fallo ($LASTEXITCODE)" }
}

function Invoke-SeedAdmin {
    Ensure-Php
    Write-Step 'Sembrando cuentas locales del panel (admin / artist)'
    $seed = Join-Path $Root 'api/migrations/seed_admin.php'
    & $PhpExe -c $PhpIni $seed
    if ($LASTEXITCODE -ne 0) { throw "El seed admin fallo ($LASTEXITCODE)" }
}

function Ensure-Public {
    $publicApp = Join-Path $Root 'public/app.html'
    if (Test-Path -LiteralPath $publicApp) { return }
    Write-Step 'Generando public/ con Node (solo build, no runtime)'
    Push-Location $Root
    try { & npm run build:public | Out-Null } finally { Pop-Location }
    if (-not (Test-Path -LiteralPath $publicApp)) { throw 'No se pudo generar public/' }
}

function Start-PhpServer {
    if (Test-Port $PHP_PORT) { Write-Ok "PHP ya escucha en $PHP_PORT"; return }
    Ensure-Php
    Ensure-Public
    Write-Step "Arrancando PHP embebido en http://127.0.0.1:$PHP_PORT"
    $log = Join-Path $RunDir 'php.log'
    $errLog = Join-Path $RunDir 'php.err.log'
    $router = Join-Path $Root 'scripts/local-router.php'
    $publicDir = Join-Path $Root 'public'
    $argLine = '-c "' + $PhpIni + '" -S 127.0.0.1:' + $PHP_PORT + ' -t "' + $publicDir + '" "' + $router + '"'
    $processId = Start-Detached 'php' $PhpExe $argLine $log $errLog
    if (-not (Wait-Port $PHP_PORT 30)) { throw "PHP no abrio el puerto $PHP_PORT (revisa $errLog)" }
    Write-Ok "PHP listo (PID $processId)"
}

function Show-Status {
    Write-Step 'Estado'
    Write-Host ("   MariaDB : " + $(if (Test-Port $MYSQL_PORT) { "OK 127.0.0.1:$MYSQL_PORT" } else { 'parado' }))
    Write-Host ("   PHP     : " + $(if (Test-Port $PHP_PORT) { "OK http://127.0.0.1:$PHP_PORT" } else { 'parado' }))
    if (Test-Port $PHP_PORT) {
        try {
            $response = Invoke-WebRequest -UseBasicParsing -TimeoutSec 8 -Uri "http://127.0.0.1:$PHP_PORT/api/health"
            Write-Host ('   /api/health: ' + $response.Content) -ForegroundColor Green
        } catch {
            Write-Warn ('/api/health respondio error: ' + $_.Exception.Message)
        }
    }
    Write-Host '   App     : http://127.0.0.1:8081/app.html' -ForegroundColor Cyan
    Write-Host '   API     : http://127.0.0.1:8081/api/health' -ForegroundColor Cyan
    Write-Host '   Heads   : http://127.0.0.1:8081/api/heads' -ForegroundColor Cyan
    Write-Host '   Panel   : http://127.0.0.1:8081/admin.html (admin@jernhoder.local)' -ForegroundColor Cyan
}

function Stop-All {
    foreach ($name in @('php', 'mariadb')) {
        $pidFile = Join-Path $RunDir "$name.pid"
        if (Test-Path -LiteralPath $pidFile) {
            $processId = [int](Get-Content -LiteralPath $pidFile -Raw)
            try {
                Stop-Process -Id $processId -Force -ErrorAction Stop
                Write-Ok "Parado $name (PID $processId)"
            } catch { Write-Warn "$name ya estaba parado" }
            Remove-Item -LiteralPath $pidFile -Force -ErrorAction SilentlyContinue
        }
    }
    Get-Process -Name mariadbd,php -ErrorAction SilentlyContinue | ForEach-Object {
        try {
            if ($_.Path -and $_.Path.StartsWith($Tools, [System.StringComparison]::OrdinalIgnoreCase)) {
                Stop-Process -Id $_.Id -Force
                Write-Warn "Parado $($_.ProcessName) sobrante (PID $($_.Id))"
            }
        } catch {}
    }
}

Ensure-Dirs
switch ($Action) {
    'setup' {
        Ensure-Php
        Ensure-MariaDb | Out-Null
        Write-LocalConfig
        Start-MariaDb
        Ensure-Database
    }
    'migrate' {
        Start-MariaDb
        Ensure-Database
        Invoke-Migration
    }
    'seed' {
        Start-MariaDb
        Ensure-Database
        Invoke-Migration
        Invoke-Seed
        Invoke-SeedAdmin
    }
    'start' {
        Ensure-Php
        Ensure-MariaDb | Out-Null
        Write-LocalConfig
        Start-MariaDb
        Ensure-Database
        Invoke-Migration
        Invoke-Seed
        Invoke-SeedAdmin
        Start-PhpServer
        Show-Status
    }
    'stop' { Stop-All }
    'status' { Show-Status }
    'all' {
        Ensure-Php
        Ensure-MariaDb | Out-Null
        Write-LocalConfig
        Start-MariaDb
        Ensure-Database
        Invoke-Migration
        Invoke-Seed
        Invoke-SeedAdmin
        Start-PhpServer
        Show-Status
    }
}
