# backend/app/modules/administracion/gestion_funcionalidades/router.py
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.modules.administracion.gestion_funcionalidades import service
from app.modules.administracion.gestion_funcionalidades.schemas import (
    ModuloCreate, ModuloUpdate, ModuloResponse, ModulosPaginados,
    FuncionalidadCreate, FuncionalidadUpdate, FuncionalidadResponse, FuncionalidadesPaginadas
)

router = APIRouter()

# ── Módulos ───────────────────────────────────────────────
@router.get("/modulos", response_model=ModulosPaginados)
def listar_modulos(
    pagina: int = Query(1, ge=1),
    por_pagina: int = Query(10, ge=1, le=50),
    db: Session = Depends(get_db)
):
    return service.listar_modulos(db, pagina, por_pagina)

@router.post("/modulos", response_model=ModuloResponse, status_code=201)
def crear_modulo(datos: ModuloCreate, db: Session = Depends(get_db)):
    return service.crear_modulo(db, datos)

@router.put("/modulos/{id_modulo}", response_model=ModuloResponse)
def actualizar_modulo(id_modulo: int, datos: ModuloUpdate, db: Session = Depends(get_db)):
    return service.actualizar_modulo(db, id_modulo, datos)

@router.delete("/modulos/{id_modulo}", status_code=204)
def eliminar_modulo(id_modulo: int, db: Session = Depends(get_db)):
    service.eliminar_modulo(db, id_modulo)

# ── Funcionalidades ───────────────────────────────────────
@router.get("/modulos/{id_modulo}/funcionalidades", response_model=FuncionalidadesPaginadas)
def listar_funcionalidades(
    id_modulo: int,
    pagina: int = Query(1, ge=1),
    por_pagina: int = Query(10, ge=1, le=50),
    db: Session = Depends(get_db)
):
    return service.listar_funcionalidades(db, id_modulo, pagina, por_pagina)

@router.post("/funcionalidades", response_model=FuncionalidadResponse, status_code=201)
def crear_funcionalidad(datos: FuncionalidadCreate, db: Session = Depends(get_db)):
    return service.crear_funcionalidad(db, datos)

@router.put("/funcionalidades/{id_funcionalidad}", response_model=FuncionalidadResponse)
def actualizar_funcionalidad(id_funcionalidad: int, datos: FuncionalidadUpdate, db: Session = Depends(get_db)):
    return service.actualizar_funcionalidad(db, id_funcionalidad, datos)

@router.delete("/funcionalidades/{id_funcionalidad}", status_code=204)
def eliminar_funcionalidad(id_funcionalidad: int, db: Session = Depends(get_db)):
    service.eliminar_funcionalidad(db, id_funcionalidad)