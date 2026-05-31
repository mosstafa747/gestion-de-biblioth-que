# Start all microservices in separate PowerShell windows
# Run this from the project root: .\start-services.ps1

$root = Split-Path -Parent $MyInvocation.MyCommand.Path

$services = @(
    @{ name = "user-service";         port = 5002; dir = "user-service" },
    @{ name = "auth-service";         port = 5001; dir = "auth-service" },
    @{ name = "book-service";         port = 5003; dir = "book-service" },
    @{ name = "notification-service"; port = 5005; dir = "notification-service" },
    @{ name = "borrow-service";       port = 5004; dir = "borrow-service" }
)

Write-Host "Starting Library Management System microservices..." -ForegroundColor Cyan
Write-Host ""

foreach ($svc in $services) {
    $svcPath = Join-Path $root $svc.dir
    $title   = "$($svc.name) :$($svc.port)"
    
    Start-Process powershell -ArgumentList `
        "-NoExit", "-Command", `
        "cd '$svcPath'; Write-Host 'Starting $($svc.name) on port $($svc.port)...' -ForegroundColor Green; npm start" `
        -WindowStyle Normal
    
    Write-Host "  ✓ Launched $($svc.name) on port $($svc.port)" -ForegroundColor Green
    Start-Sleep -Milliseconds 500
}

Write-Host ""
Write-Host "All services launched!" -ForegroundColor Cyan
Write-Host "Frontend:             http://localhost:3001" -ForegroundColor Yellow
Write-Host "auth-service:         http://localhost:5001/health" -ForegroundColor Gray
Write-Host "user-service:         http://localhost:5002/health" -ForegroundColor Gray
Write-Host "book-service:         http://localhost:5003/health" -ForegroundColor Gray
Write-Host "borrow-service:       http://localhost:5004/health" -ForegroundColor Gray
Write-Host "notification-service: http://localhost:5005/health" -ForegroundColor Gray
Write-Host ""
Write-Host "NOTE: MongoDB must be running on localhost:27017" -ForegroundColor Red
