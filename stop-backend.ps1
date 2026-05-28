# Stop the Spring Boot backend running on port 8000
$proc = netstat -ano | findstr ":8000 " | ForEach-Object { ($_ -split '\s+')[-1] } | Select-Object -First 1
if ($proc) {
    taskkill /PID $proc /F
    Write-Host "Backend stopped (PID $proc)." -ForegroundColor Red
} else {
    Write-Host "Backend is not running on port 8000." -ForegroundColor Gray
}
