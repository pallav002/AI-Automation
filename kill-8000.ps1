# Kill whatever is running on port 8000
$proc = netstat -ano | findstr ":8000 " | ForEach-Object { ($_ -split '\s+')[-1] } | Select-Object -First 1
if ($proc) {
    taskkill /PID $proc /F
    Write-Host "Killed PID $proc on port 8000. Now start Spring Boot." -ForegroundColor Green
} else {
    Write-Host "Port 8000 is free. You can start Spring Boot now." -ForegroundColor Cyan
}
