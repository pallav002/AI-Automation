# Load environment variables from .env file if it exists
$envFile = Join-Path $PSScriptRoot ".env"
if (Test-Path $envFile) {
    Write-Host "Loading environment variables from $envFile..." -ForegroundColor Green
    Get-Content $envFile | ForEach-Object {
        $line = $_.Trim()
        if ($line -and -not $line.StartsWith("#") -and $line.Contains("=")) {
            $key, $value = $line -split '=', 2
            $key = $key.Trim()
            $value = $value.Trim()
            [System.Environment]::SetEnvironmentVariable($key, $value)
        }
    }
} else {
    Write-Host "Warning: .env file not found at $envFile. Using default or system environment variables." -ForegroundColor Yellow
}

# Maven direct path (works even if PATH not refreshed)
$mvn = "$env:USERPROFILE\maven\bin\mvn.cmd"

# Kill any stuck process on port 8000 first
$proc = netstat -ano | findstr ":8000 " | ForEach-Object { ($_ -split '\s+')[-1] } | Select-Object -First 1
if ($proc) {
    taskkill /PID $proc /F
    Write-Host "Cleared old process on port 8000." -ForegroundColor Yellow
}

Write-Host "Starting Spring Boot backend..." -ForegroundColor Cyan
Set-Location "$PSScriptRoot\java-backend"
& $mvn spring-boot:run

