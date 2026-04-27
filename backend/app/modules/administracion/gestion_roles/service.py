from sqlalchemy.orm import Session
from fastapi import HTTPException
from typing import Optional

from . import repository as repo
from .schemas import RolCrear, RolActualizar


# ── Roles ─────────────────────────────────────────────────────────────────────

def listar_roles(db: Session, busqueda: Optional[str], pagina: int, por_pagina: int):
    total, datos = repo.listar_roles(db, busqueda, pagina, por_pagina)
    return {"total": total, "pagina": pagina, "por_pagina": por_pagina, "datos": datos}


def obtener_rol(db: Session, id_rol: int):
    r = repo.obtener_rol(db, id_rol)
    if not r:
        raise HTTPException(status_code=404, detail="Rol no encontrado")
    return r


def crear_rol(db: Session, body: RolCrear):
    if repo.existe_nombre(db, body.nombre_rol):
        raise HTTPException(status_code=400, detail="Ya existe un rol con ese nombre")
    id_rol = repo.crear_rol(db, body.nombre_rol, body.descripcion)
    return repo.obtener_rol(db, id_rol)


def actualizar_rol(db: Session, id_rol: int, body: RolActualizar):
    if not repo.obtener_rol(db, id_rol):
        raise HTTPException(status_code=404, detail="Rol no encontrado")
    if repo.existe_nombre(db, body.nombre_rol, excluir_id=id_rol):
        raise HTTPException(status_code=400, detail="Ya existe un rol con ese nombre")
    repo.actualizar_rol(db, id_rol, body.nombre_rol, body.descripcion)
    return repo.obtener_rol(db, id_rol)


def eliminar_rol(db: Session, id_rol: int):
    if not repo.obtener_rol(db, id_rol):
        raise HTTPException(status_code=404, detail="Rol no encontrado")
    repo.eliminar_rol(db, id_rol)
    return {"mensaje": "Rol eliminado correctamente"}


# ── Módulos ───────────────────────────────────────────────────────────────────

def listar_modulos(db: Session):
    return repo.listar_modulos(db)


# ── Funcionalidades ───────────────────────────────────────────────────────────

def funcionalidades_por_modulo(db: Session, id_rol: int, id_modulo: int):
    if not repo.obtener_rol(db, id_rol):
        raise HTTPException(status_code=404, detail="Rol no encontrado")
    return {
        "disponibles": repo.funcionalidades_disponibles(db, id_rol, id_modulo),
        "asignadas":   repo.funcionalidades_asignadas(db, id_rol, id_modulo),
    }


def asignar_funcionalidad(db: Session, id_rol: int, id_funcionalidad: int):
    if not repo.obtener_rol(db, id_rol):
        raise HTTPException(status_code=404, detail="Rol no encontrado")
    repo.asignar_funcionalidad(db, id_rol, id_funcionalidad)
    return {"mensaje": "Funcionalidad asignada"}


def quitar_funcionalidad(db: Session, id_rol: int, id_funcionalidad: int):
    if not repo.obtener_rol(db, id_rol):
        raise HTTPException(status_code=404, detail="Rol no encontrado")
    repo.quitar_funcionalidad(db, id_rol, id_funcionalidad)
    return {"mensaje": "Funcionalidad removida"}
