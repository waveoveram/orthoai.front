# deploy.ps1 — Build Vue and copy to .NET wwwroot, then restart the service
# Usage: .\deploy.ps1

$FrontendDir = "D:\DotNet.PRJ\Orthoai.fornt\orthoai.front"
$WwwrootDir  = "D:\DotNet.PRJ\Orthoai\Orthoai\wwwroot"
$ServiceName = "Orthoai"   # <-- نام سرویس ویندوز را اینجا وارد کنید

Set-Location $FrontendDir

Write-Host "`n[1/4] Building Vue frontend..." -ForegroundColor Cyan
npm run build
if ($LASTEXITCODE -ne 0) {
    Write-Host "Build failed!" -ForegroundColor Red
    exit 1
}

Write-Host "`n[2/4] Clearing wwwroot..." -ForegroundColor Cyan
Get-ChildItem $WwwrootDir -Recurse | Remove-Item -Recurse -Force

Write-Host "`n[3/4] Copying dist to wwwroot..." -ForegroundColor Cyan
# web.config را کپی نمی‌کنیم — مدیریت مسیرها توسط خود .NET انجام می‌شود
Copy-Item "$FrontendDir\dist\*" -Destination $WwwrootDir -Recurse -Exclude "web.config"

Write-Host "`n[4/4] Restarting Windows Service '$ServiceName'..." -ForegroundColor Cyan
Restart-Service -Name $ServiceName -Force
Write-Host "Service restarted." -ForegroundColor Green

Write-Host "`nDeploy complete!" -ForegroundColor Green
