@echo off
title Crear estructura NUEVAAPP
set BASE_DIR=%~dp0

echo Creando estructura de carpetas...

:: --- DOC ---
mkdir "%BASE_DIR%doc"
mkdir "%BASE_DIR%doc\funcionalidades"
type nul > "%BASE_DIR%doc\modelo_bd.sql"
type nul > "%BASE_DIR%doc\arquitectura.md"
type nul > "%BASE_DIR%doc\funcionalidades\login.md"

:: --- BACKEND ---
mkdir "%BASE_DIR%backend"
mkdir "%BASE_DIR%backend\app"
mkdir "%BASE_DIR%backend\app\core"
mkdir "%BASE_DIR%backend\app\modules"
mkdir "%BASE_DIR%backend\app\modules\administracion"
mkdir "%BASE_DIR%backend\app\modules\administracion\login"

:: Archivos raiz backend
type nul > "%BASE_DIR%backend\app\main.py"
type nul > "%BASE_DIR%backend\.env"
type nul > "%BASE_DIR%backend\requerimientosBackend.txt"

:: __init__.py — necesarios para que Python reconozca los modulos
type nul > "%BASE_DIR%backend\app\__init__.py"
type nul > "%BASE_DIR%backend\app\core\__init__.py"
type nul > "%BASE_DIR%backend\app\modules\__init__.py"
type nul > "%BASE_DIR%backend\app\modules\administracion\__init__.py"
type nul > "%BASE_DIR%backend\app\modules\administracion\login\__init__.py"

:: Archivos core backend
type nul > "%BASE_DIR%backend\app\core\database.py"
type nul > "%BASE_DIR%backend\app\core\security.py"
type nul > "%BASE_DIR%backend\app\core\dependencies.py"

:: Archivos login backend
type nul > "%BASE_DIR%backend\app\modules\administracion\login\router.py"
type nul > "%BASE_DIR%backend\app\modules\administracion\login\service.py"
type nul > "%BASE_DIR%backend\app\modules\administracion\login\schemas.py"
type nul > "%BASE_DIR%backend\app\modules\administracion\login\repository.py"

:: --- FRONTEND ---
mkdir "%BASE_DIR%frontend"
mkdir "%BASE_DIR%frontend\src"
mkdir "%BASE_DIR%frontend\src\core"
mkdir "%BASE_DIR%frontend\src\modules"
mkdir "%BASE_DIR%frontend\src\modules\administracion"
mkdir "%BASE_DIR%frontend\src\modules\administracion\login"
mkdir "%BASE_DIR%frontend\src\modules\administracion\login\components"
mkdir "%BASE_DIR%frontend\src\modules\administracion\login\pages"
mkdir "%BASE_DIR%frontend\src\modules\administracion\login\services"

:: Archivos raiz frontend
type nul > "%BASE_DIR%frontend\src\main.jsx"
type nul > "%BASE_DIR%frontend\src\App.jsx"
type nul > "%BASE_DIR%frontend\src\index.css"

:: Archivos core frontend
type nul > "%BASE_DIR%frontend\src\core\AuthContext.jsx"
type nul > "%BASE_DIR%frontend\src\core\axiosConfig.js"
type nul > "%BASE_DIR%frontend\src\core\Navbar.jsx"
type nul > "%BASE_DIR%frontend\src\core\Sidebar.jsx"
type nul > "%BASE_DIR%frontend\src\core\MainLayout.jsx"
type nul > "%BASE_DIR%frontend\src\core\PrivateRoute.jsx"

:: Archivos login frontend
type nul > "%BASE_DIR%frontend\src\modules\administracion\login\components\LoginForm.jsx"
type nul > "%BASE_DIR%frontend\src\modules\administracion\login\components\RolSelector.jsx"
type nul > "%BASE_DIR%frontend\src\modules\administracion\login\pages\index.jsx"
type nul > "%BASE_DIR%frontend\src\modules\administracion\login\services\login.api.js"

:: --- ARCHIVOS RAIZ DEL PROYECTO ---
type nul > "%BASE_DIR%requerimientosBackend.txt"
type nul > "%BASE_DIR%requerimientosFrontend.txt"
type nul > "%BASE_DIR%ejecutar.bat"

echo.
echo ==========================================
echo   Estructura creada exitosamente
echo ==========================================
pause