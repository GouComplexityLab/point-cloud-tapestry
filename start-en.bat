@echo off
setlocal EnableExtensions DisableDelayedExpansion
if not exist "%~dp0start.bat" (
    >&2 echo Missing start.bat. Extract the entire project and try again.
    if /i not "%~1"=="/check" pause
    exit /b 1
)
"%~dp0start.bat" en "%~1"
