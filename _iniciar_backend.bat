@echo off 
call "C:\Users\Luis Esteban\Documents\Proyectos\2026 Trabajo social\Colegios\venv\Scripts\activate.bat" 
cd /d "C:\Users\Luis Esteban\Documents\Proyectos\2026 Trabajo social\Colegios\backend" 
uvicorn app.main:app --reload 
