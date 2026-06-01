$ErrorActionPreference = "Stop"

Set-Location $PSScriptRoot

Write-Host "==> Installing dependencies..."
npm install

Write-Host "==> Building production bundle..."
npm run build

if (-not (Test-Path "dist/index.html")) {
  throw "Build failed: dist/index.html not found"
}

Write-Host "==> Starting production server on http://localhost:3000"
npm run start
