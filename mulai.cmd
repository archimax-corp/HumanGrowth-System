@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js 22 atau lebih baru belum terpasang. Unduh dari https://nodejs.org & pause & exit /b 1)
if not exist node_modules call npm install || (pause & exit /b 1)
if not exist data\konfigurasi.json call npm run pasang || (pause & exit /b 1)
if not exist .next\BUILD_ID call npm run pasang || (pause & exit /b 1)
call npm run jalan
pause
