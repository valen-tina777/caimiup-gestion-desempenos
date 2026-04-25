@echo off
title Gestor de Proyecto NUEVAAPP - CEFUP System
set BASE_DIR=%~dp0

:: --- GENERAR SCRIPTS AUXILIARES ---
:: Esto evita el problema de espacios dentro de cmd /k
echo @echo off > "%BASE_DIR%_iniciar_backend.bat"
echo call "%BASE_DIR%venv\Scripts\activate.bat" >> "%BASE_DIR%_iniciar_backend.bat"
echo cd /d "%BASE_DIR%backend" >> "%BASE_DIR%_iniciar_backend.bat"
echo uvicorn app.main:app --reload >> "%BASE_DIR%_iniciar_backend.bat"

echo @echo off > "%BASE_DIR%_iniciar_frontend.bat"
echo cd /d "%BASE_DIR%frontend" >> "%BASE_DIR%_iniciar_frontend.bat"
echo npm run dev >> "%BASE_DIR%_iniciar_frontend.bat"

:: --- CONFIGURACIÓN BACKEND ---
echo [1/4] Verificando entorno virtual Python...
if not exist "%BASE_DIR%venv\" (
    echo Creando entorno virtual...
    python -m venv "%BASE_DIR%venv"
)

echo [2/4] Instalando/Actualizando dependencias Python...
call "%BASE_DIR%venv\Scripts\activate.bat"
pip install -r "%BASE_DIR%requerimientosBackend.txt"

:: --- CONFIGURACIÓN FRONTEND ---
echo [3/4] Verificando dependencias de Frontend...
if not exist "%BASE_DIR%frontend\package.json" (
    echo Creando proyecto React con Vite...
    cd /d "%BASE_DIR%"
    call npm create vite@latest frontend_temp -- --template react
    copy "%BASE_DIR%frontend_temp\package.json" "%BASE_DIR%frontend\package.json"
    copy "%BASE_DIR%frontend_temp\vite.config.js" "%BASE_DIR%frontend\vite.config.js"
    copy "%BASE_DIR%frontend_temp\index.html" "%BASE_DIR%frontend\index.html"
    rmdir /s /q "%BASE_DIR%frontend_temp"

    echo Restaurando archivos base del frontend...
    copy /y "%BASE_DIR%frontend\src\copiamain\App.jsx" "%BASE_DIR%frontend\src\App.jsx"
    copy /y "%BASE_DIR%frontend\src\copiamain\index.css" "%BASE_DIR%frontend\src\index.css"
    copy /y "%BASE_DIR%frontend\src\copiamain\main.jsx" "%BASE_DIR%frontend\src\main.jsx"
)
cd /d "%BASE_DIR%frontend"
if not exist "node_modules\" (
    call npm install
)
call npm install bootstrap bootstrap-icons axios react-router-dom

:: --- LEVANTAMIENTO DE SERVICIOS ---
echo [4/4] Iniciando servicios...
start "Backend FastAPI" cmd /k "%BASE_DIR%_iniciar_backend.bat"
start "Frontend React/Vite" cmd /k "%BASE_DIR%_iniciar_frontend.bat"

echo.
echo ==========================================
echo   CEFUP System - Backend ^& Frontend OK
echo ==========================================
pause