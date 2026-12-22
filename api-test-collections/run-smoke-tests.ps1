$BaseUrl = "http://127.0.0.1:3003"
$failures = 0

function Test-JsonHealth {
    try {
        $response = Invoke-RestMethod -Uri "$BaseUrl/api/v1/health" -Method Get -TimeoutSec 10
        if ($null -eq $response -or $response.status -ne "ok") {
            throw "Unexpected health response: $($response | ConvertTo-Json -Compress)"
        }
        Write-Host "PASS GET /api/v1/health -> status=ok"
    }
    catch {
        Write-Error "FAIL GET /api/v1/health: $($_.Exception.Message)"
        $script:failures++
    }
}

function Test-Swagger {
    try {
        $response = Invoke-WebRequest -UseBasicParsing -Uri "$BaseUrl/api/docs" -Method Get -TimeoutSec 10
        if ($response.StatusCode -lt 200 -or $response.StatusCode -ge 300) {
            throw "Unexpected status code: $($response.StatusCode)"
        }
        Write-Host "PASS GET /api/docs -> HTTP $($response.StatusCode)"
    }
    catch {
        Write-Error "FAIL GET /api/docs: $($_.Exception.Message)"
        $script:failures++
    }
}

Test-JsonHealth
Test-Swagger

if ($failures -gt 0) {
    exit 1
}
Write-Host "API smoke checks passed."
