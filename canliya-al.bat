@echo off
cd /d "%~dp0"
echo Janteez canliya (Vercel Production) aliniyor...
call npx.cmd vercel --prod
echo.
pause
