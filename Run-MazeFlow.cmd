@echo off
setlocal
cd /d "%~dp0"
call scripts\find-java.cmd
if errorlevel 1 goto failed
if not exist "target\mazeflow.jar" (
  echo Run Build-MazeFlow.cmd first to build the application.
  goto failed
)
echo Starting MazeFlow. Open http://127.0.0.1:18081 in your browser when the server is ready.
echo Press Ctrl+C in this window to stop.
"%JAVA_HOME%\bin\java.exe" -jar "target\mazeflow.jar"
if errorlevel 1 goto failed
exit /b 0
:failed
pause
exit /b 1
