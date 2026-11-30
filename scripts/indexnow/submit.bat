@echo off
REM IndexNow 提交包装器（Windows CMD）
REM 用法：submit.bat https://clash-verge.world/xxx/
REM 需要先设置环境变量 INDEXNOW_KEY

setlocal
if "%INDEXNOW_KEY%"=="" (
  echo [x] 未设置 INDEXNOW_KEY 环境变量
  echo     先执行: set INDEXNOW_KEY=your-key
  exit /b 1
)

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0submit.ps1" -Urls %*
if errorlevel 1 exit /b 1

echo [ok] 提交流程结束（接受不等于收录）
endlocal
