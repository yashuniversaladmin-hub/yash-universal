$HostName = "127.0.0.1"
$Port = 5432
$EnvFile = Join-Path $PSScriptRoot "..\backend\.env"

if (Test-Path $EnvFile) {
    $DbLine = Get-Content $EnvFile | Where-Object { $_ -match '^DATABASE_URL=' } | Select-Object -First 1
    if ($DbLine -and $DbLine -match ':(\d+)/') {
        $Port = [int]$Matches[1]
    }
}

$client = New-Object System.Net.Sockets.TcpClient
try {
    $async = $client.BeginConnect($HostName, $Port, $null, $null)
    if (-not $async.AsyncWaitHandle.WaitOne(3000, $false)) {
        throw "Timed out waiting for PostgreSQL at ${HostName}:${Port}"
    }
    $client.EndConnect($async)
    if (-not $client.Connected) {
        throw "PostgreSQL is not reachable at ${HostName}:${Port}"
    }
    Write-Host "PostgreSQL is reachable at ${HostName}:${Port}"
}
catch {
    Write-Error "PostgreSQL is not reachable at ${HostName}:${Port}. Start PostgreSQL (for example: docker compose -f backend/docker-compose.yml up -d postgres)."
    exit 1
}
finally {
    $client.Dispose()
}
