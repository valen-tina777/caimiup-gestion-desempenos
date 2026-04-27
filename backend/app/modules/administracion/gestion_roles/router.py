from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional

from app.core.database import get_db
from . import service
from .schemas import RolCrear, RolActualizar, AsignarFuncionalidad

router = APIRouter()

# ── Roles ─────────────────────────────────────────────────────────────────────

@router.get("/roles")
def listar(
    busqueda: Optional[str] = Query(None),
    pagina: int = Query(1, ge=1),
    por_pagina: int = Query(10, ge=1, le=100),
    db: Session = Depends(get_db),
):
    return service.listar_roles(db, busqueda, pagina, por_pagina)


@router.get("/roles/{id_rol}")
def detalle(id_rol: int, db: Session = Depends(get_db)):
    return service.obtener_rol(db, id_rol)


@router.post("/roles", status_code=201)
def crear(body: RolCrear, db: Session = Depends(get_db)):
    return service.crear_rol(db, body)


@router.put("/roles/{id_rol}")
def actualizar(id_rol: int, body: RolActualizar, db: Session = Depends(get_db)):
    return service.actualizar_rol(db, id_rol, body)


@router.delete("/roles/{id_rol}")
def eliminar(id_rol: int, db: Session = Depends(get_db)):
    return service.eliminar_rol(db, id_rol)


# ── Módulos (para el combo del modal de permisos) ─────────────────────────────

@router.get("/modulos")
def listar_modulos(db: Session = Depends(get_db)):
    return service.listar_modulos(db)


# ── Funcionalidades por rol + módulo ─────────────────────────────────────────

@router.get("/roles/{id_rol}/funcionalidades")
def funcionalidades(
    id_rol: int,
    id_modulo: int = Query(...),
    db: Session = Depends(get_db),
):
    return service.funcionalidades_por_modulo(db, id_rol, id_modulo)


@router.post("/roles/{id_rol}/funcionalidades")
def asignar(id_rol: int, body: AsignarFuncionalidad, db: Session = Depends(get_db)):
    return service.asignar_funcionalidad(db, id_rol, body.id_funcionalidad)


@router.delete("/roles/{id_rol}/funcionalidades/{id_funcionalidad}")
def quitar(id_rol: int, id_funcionalidad: int, db: Session = Depends(get_db)):
    return service.quitar_funcionalidad(db, id_rol, id_funcionalidad)
