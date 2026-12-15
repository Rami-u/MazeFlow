@echo off
rem Prefer a configured Java 17+ installation. Also recognize IntelliJ's bundled JDK.
set "MAZEFLOW_JDK="
if defined JAVA_HOME call :check "%JAVA_HOME%"
if not defined MAZEFLOW_JDK for %%J in (javac.exe) do if not "%%~$PATH:J"=="" call :check "%%~dp$PATH:J.."
if not defined MAZEFLOW_JDK for /d %%J in ("%ProgramFiles%\Java\jdk-*" "%ProgramFiles%\Eclipse Adoptium\jdk-*" "%USERPROFILE%\.jdks\*") do call :check "%%~fJ"
if not defined MAZEFLOW_JDK for /d %%J in ("%ProgramFiles%\JetBrains\IntelliJ IDEA*" "%~d0\JetBrains\IntelliJ IDEA*") do call :check "%%~fJ\jbr"
if not defined MAZEFLOW_JDK (
  echo Set JAVA_HOME to the folder of a JDK version 17 or later.
  exit /b 1
)
set "JAVA_HOME=%MAZEFLOW_JDK%"
set "PATH=%JAVA_HOME%\bin;%PATH%"
exit /b 0

:check
if defined MAZEFLOW_JDK exit /b 0
if not exist "%~f1\bin\java.exe" exit /b 0
if not exist "%~f1\release" exit /b 0
findstr /R /B /C:"JAVA_VERSION=.1[789]" /C:"JAVA_VERSION=.[2-9][0-9]" "%~f1\release" >nul
if not errorlevel 1 set "MAZEFLOW_JDK=%~f1"
exit /b 0
