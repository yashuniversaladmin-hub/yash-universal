$HostName = "127.0.0.1"
$Port = 5433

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
    Write-Error "PostgreSQL is not reachable at ${HostName}:${Port}. Start the existing database instance on that port without changing it."
    exit 1
}
finally {
    $client.Dispose()
}
