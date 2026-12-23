@echo off
setlocal
cd /d "%~dp0"

echo ============================================
echo  FBI Raids Castle Ravenloft - Party Co-op
echo ============================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed or not on PATH.
  echo Install the LTS build from https://nodejs.org and run this again.
  pause
  exit /b 1
)

if not exist "node_modules\" (
  echo Installing server dependencies...
  call npm install
  if errorlevel 1 (
    echo npm install failed.
    pause
    exit /b 1
  )
)

echo.
echo Local WebSocket:  ws://localhost:8787
echo Local game page:  http://localhost:8787/
echo Health check:     http://localhost:8787/health
echo.
echo Same Wi-Fi: friends open http://YOUR-LAN-IP:8787/
echo   or keep GitHub Pages and set Server URL to ws://YOUR-LAN-IP:8787
echo.
echo Outside the home Wi-Fi, a free Cloudflare Quick Tunnel is started
echo automatically when cloudflared is installed. The public URL is written
echo to tunnel-url.txt so Copy Invite Link and the QR code work on phones.
echo.
echo Starting server...
echo.

where cloudflared >nul 2>nul
if not errorlevel 1 (
  echo Starting Cloudflare Quick Tunnel in a second window...
  start "Ravenloft Tunnel" cmd /k "node start-tunnel.js"
) else (
  echo cloudflared was not found. LAN play still works.
  echo For phones and friends outside the house, install cloudflared and run:
  echo   node start-tunnel.js
)

node index.js
pause
