import os
import importlib
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.database import engine, Base
from app.modules.evaluacion.gestion_desempenos.router import router as router_desempenos

# Crear las tablas automáticamente si no existen
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Colegio App API")

# Configurar CORS 
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"mensaje": "¡Servidor FastAPI funcionando y conectado a PostgreSQL!"}

# 1. Registramos tu router de forma explícita para asegurar que tu frontend funcione
app.include_router(router_desempenos)

# 2. ── Registro automático de routers del profesor ────────────────────────
BASE_MODULES = os.path.join(os.path.dirname(__file__), "modules")

if os.path.exists(BASE_MODULES):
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
                    continue

                prefix = f"/api/{carpeta_modulo}/{carpeta_func}"
                tag = f"{carpeta_modulo}/{carpeta_func}"

                # Evitar registrar tu módulo dos veces (ya lo registramos arriba)
                if modulo_python != "app.modules.evaluacion.gestion_desempenos.router":
                    app.include_router(router, prefix=prefix, tags=[tag])
                    print(f"✅  Router registrado: {prefix}")

            except Exception as e:
                print(f"❌  Error registrando {modulo_python}: {e}")