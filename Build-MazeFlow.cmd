@echo off
setlocal
cd /d "%~dp0"
call scripts\find-java.cmd
if errorlevel 1 exit /b 1
call npm.cmd --prefix frontend ci --no-audit --no-fund
if errorlevel 1 exit /b 1
call npm.cmd --prefix frontend test
if errorlevel 1 exit /b 1
call npm.cmd --prefix frontend run build
if errorlevel 1 exit /b 1
call mvnw.cmd -B -ntp clean package
if errorlevel 1 exit /b 1
echo Ready. Run Run-MazeFlow.cmd to start MazeFlow.
