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
echo Outside the home Wi-Fi, share a free Cloudflare Quick Tunnel:
echo   cloudflared tunnel --url http://localhost:8787
echo Then paste the https://....trycloudflare.com URL into the Co-op modal.
echo The game will turn https into wss automatically. No router ports needed.
echo.
echo Starting server...
echo.

node index.js
pause
