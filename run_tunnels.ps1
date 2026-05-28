
$ErrorActionPreference = "Stop"

function Get-TunnelUrl($filePath) {
    Write-Host "Waiting for URL in $filePath..."
    for ($i = 0; $i -lt 15; $i++) {
        if (Test-Path $filePath) {
            $content = Get-Content $filePath | Select-String "your url is:" | Select-Object -First 1
            if ($content) {
                return $content.ToString().Replace("your url is: ", "").Trim()
            }
        }
        Start-Sleep -Seconds 2
    }
    throw "Timeout waiting for URL in $filePath"
}

$rootCwd = "c:\Users\ANIKET\Documents\AI Automation"
$backendTunnelFile = Join-Path $rootCwd "backend_tunnel_latest.txt"
$frontendTunnelFile = Join-Path $rootCwd "frontend_tunnel_latest.txt"

Remove-Item $backendTunnelFile -ErrorAction SilentlyContinue
Remove-Item $frontendTunnelFile -ErrorAction SilentlyContinue

echo "🚀 Establishing Public Tunnels..."
Start-Process -FilePath "npx.cmd" -ArgumentList "localtunnel --port 8080 --subdomain social-sloths-reply" -RedirectStandardOutput $backendTunnelFile -WorkingDirectory $rootCwd -WindowStyle Hidden
Start-Process -FilePath "npx.cmd" -ArgumentList "localtunnel --port 5173" -RedirectStandardOutput $frontendTunnelFile -WorkingDirectory $rootCwd -WindowStyle Hidden

$backendUrl = Get-TunnelUrl $backendTunnelFile
$frontendUrl = Get-TunnelUrl $frontendTunnelFile

# Update api.js
echo "⚙️ Updating Frontend Configuration..."
$apiFile = "c:\Users\ANIKET\Documents\AI Automation\frontend\src\services\api.js"
$apiContent = Get-Content $apiFile
$newApiContent = $apiContent -replace "https://.*\.loca\.lt", $backendUrl
$newApiContent | Set-Content $apiFile

echo "------------------------------------------------"
echo "✅ Tunnels are Active and Configured!"
echo "------------------------------------------------"
echo "Public App URL:    $frontendUrl"
echo "Public API URL:    $backendUrl"
echo "Bypass Password:   113.193.214.74"
echo "------------------------------------------------"
echo "👉 Now simply click 'Run' inside Antigravity IDE on ContentAutomatorApplication.java to make it live!"
echo "------------------------------------------------"

while ($true) {
    Start-Sleep -Seconds 3600
}
