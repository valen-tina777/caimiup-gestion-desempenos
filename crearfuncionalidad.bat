@echo off
title Crear Funcionalidad - CEFUP System
set BASE_DIR=%~dp0

:: --- VALIDAR PARÁMETROS ---
if "%~1"=="" (
    echo.
    echo ERROR: Debe indicar el nombre del módulo y la funcionalidad
    echo.
    echo USO: crearFuncionalidad.bat [modulo] [funcionalidad]
    echo EJEMPLO: crearFuncionalidad.bat administracion gestion_modulos
    echo.
    pause
    exit /b
)
if "%~2"=="" (
    echo.
    echo ERROR: Debe indicar el nombre de la funcionalidad
    echo.
    echo USO: crearFuncionalidad.bat [modulo] [funcionalidad]
    echo EJEMPLO: crearFuncionalidad.bat administracion gestion_modulos
    echo.
    pause
    exit /b
)

set MODULO=%~1
set FUNCIONALIDAD=%~2

echo.
echo Creando funcionalidad [%FUNCIONALIDAD%] en módulo [%MODULO%]...
echo.

:: --- BACKEND ---
set BACK_MOD=%BASE_DIR%backend\app\modules\%MODULO%
set BACK_FUNC=%BACK_MOD%\%FUNCIONALIDAD%

if not exist "%BACK_MOD%\" (
    echo [Backend] Creando módulo %MODULO%...
    mkdir "%BACK_MOD%"
    type nul > "%BACK_MOD%\__init__.py"
)

if exist "%BACK_FUNC%\" (
    echo [Backend] La funcionalidad %FUNCIONALIDAD% ya existe en %MODULO%
) else (
    mkdir "%BACK_FUNC%"
    type nul > "%BACK_FUNC%\__init__.py"
    type nul > "%BACK_FUNC%\router.py"
    type nul > "%BACK_FUNC%\service.py"
    type nul > "%BACK_FUNC%\schemas.py"
    type nul > "%BACK_FUNC%\repository.py"
    echo [Backend] Creado: app\modules\%MODULO%\%FUNCIONALIDAD%\
)

:: --- FRONTEND ---
set FRONT_MOD=%BASE_DIR%frontend\src\modules\%MODULO%
set FRONT_FUNC=%FRONT_MOD%\%FUNCIONALIDAD%

if not exist "%FRONT_MOD%\" (
    echo [Frontend] Creando módulo %MODULO%...
    mkdir "%FRONT_MOD%"
)

if exist "%FRONT_FUNC%\" (
    echo [Frontend] La funcionalidad %FUNCIONALIDAD% ya existe en %MODULO%
) else (
    mkdir "%FRONT_FUNC%\components"
    mkdir "%FRONT_FUNC%\pages"
    :: Archivos funcionalidad frontend
    type nul > "%FRONT_FUNC%\pages\index.jsx"
    type nul > "%FRONT_FUNC%\service.api.js"
    type nul > "%FRONT_FUNC%\estilos_propios.css" 
    echo [Frontend] Creado: src\modules\%MODULO%\%FUNCIONALIDAD%\
)

:: --- DOC ---
if not exist "%BASE_DIR%doc\funcionalidades\%FUNCIONALIDAD%.md" (
    type nul > "%BASE_DIR%doc\funcionalidades\%FUNCIONALIDAD%.md"
    echo [Doc] Creado: doc\funcionalidades\%FUNCIONALIDAD%.md
)

echo.
echo ==========================================
echo   Funcionalidad creada exitosamente
echo   Modulo:        %MODULO%
echo   Funcionalidad: %FUNCIONALIDAD%
echo ==========================================
echo.
echo Recuerde registrar el router en backend\app\main.py
echo.
pause