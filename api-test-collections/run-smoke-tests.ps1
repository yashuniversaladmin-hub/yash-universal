param(
    [string]$BaseUrl = "http://127.0.0.1:3003",
    [switch]$SkipDocs
)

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

function Test-PublicCatalog {
    try {
        $categories = Invoke-RestMethod -Uri "$BaseUrl/api/v1/catalog/categories" -Method Get -TimeoutSec 10
        Write-Host "PASS GET /api/v1/catalog/categories -> count=$($categories.Count)"
    }
    catch {
        Write-Error "FAIL GET /api/v1/catalog/categories: $($_.Exception.Message)"
        $script:failures++
    }

    try {
        $products = Invoke-RestMethod -Uri "$BaseUrl/api/v1/catalog/products" -Method Get -TimeoutSec 10
        Write-Host "PASS GET /api/v1/catalog/products -> count=$($products.Count)"
        if ($products.Count -gt 0 -and $products[0].id) {
            $detail = Invoke-RestMethod -Uri "$BaseUrl/api/v1/catalog/products/$($products[0].id)" -Method Get -TimeoutSec 10
            if ($null -eq $detail -or $detail.id -ne $products[0].id) {
                throw "Product detail mismatch for id=$($products[0].id)"
            }
            Write-Host "PASS GET /api/v1/catalog/products/$($products[0].id) -> ok"
        }
    }
    catch {
        Write-Error "FAIL GET /api/v1/catalog/products: $($_.Exception.Message)"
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
Test-PublicCatalog
if (-not $SkipDocs) {
    Test-Swagger
}

if ($failures -gt 0) {
    exit 1
}
Write-Host "API smoke checks passed."
