# backend/app/main.py
import os
import importlib
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Mi Aplicación")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Registro automático de routers ────────────────────────
# Escanea app/modules/**/router.py y los registra automáticamente
BASE_MODULES = os.path.join(os.path.dirname(__file__), "modules")

for carpeta_modulo in os.listdir(BASE_MODULES):
    ruta_modulo = os.path.join(BASE_MODULES, carpeta_modulo)
    if not os.path.isdir(ruta_modulo):
        continue

    for carpeta_func in os.listdir(ruta_modulo):
        ruta_func = os.path.join(ruta_modulo, carpeta_func)
        if not os.path.isdir(ruta_func):
            continue

        ruta_router = os.path.join(ruta_func, "router.py")
        if not os.path.exists(ruta_router):
            continue

        # Importar el módulo Python
        modulo_python = f"app.modules.{carpeta_modulo}.{carpeta_func}.router"
        try:
            modulo = importlib.import_module(modulo_python)
            router = getattr(modulo, "router", None)
            if router is None:
                print(f"⚠️  Sin router en {modulo_python}")
                continue

            # Prefix: /api/carpeta_modulo/carpeta_func
            prefix = f"/api/{carpeta_modulo}/{carpeta_func}"
            tag = f"{carpeta_modulo}/{carpeta_func}"

            app.include_router(router, prefix=prefix, tags=[tag])
            print(f"✅  Router registrado: {prefix}")

        except Exception as e:
            print(f"❌  Error registrando {modulo_python}: {e}")