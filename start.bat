@echo off
setlocal EnableExtensions DisableDelayedExpansion
set "lang=zh"
set "check="
:options
if "%~1"=="" goto ready
if /i "%~1"=="en" (set "lang=en") else if /i "%~1"=="zh" (set "lang=zh") else if /i "%~1"=="/check" (set "check=1") else (
    >&2 echo Usage: start.bat [zh^|en] [/check]
    exit /b 2
)
shift /1
goto options

:ready
rem Read the exact page names in UTF-8, regardless of the system locale.
set "oldcp="
for /f "tokens=2 delims=:" %%C in ('chcp') do set "oldcp=%%C"
chcp 65001 >nul
set "page=%~dp0纹序·中文工作室.html"
if "%lang%"=="en" set "page=%~dp0Turing Atelier · English.html"
if not exist "%page%" (
    >&2 echo 缺少工作室页面，请完整解压项目。 Missing studio page. Extract the entire project.
    >&2 echo "%page%"
    goto failed
)
if defined check (
    echo "%page%"
    goto success
)
start "" "%page%"
if not errorlevel 1 goto success
>&2 echo 浏览器启动失败，请手动打开下列文件。 Open this file in a browser.
>&2 echo "%page%"

:failed
if not defined check pause
if defined oldcp chcp %oldcp% >nul
exit /b 1

:success
if defined oldcp chcp %oldcp% >nul
exit /b 0
