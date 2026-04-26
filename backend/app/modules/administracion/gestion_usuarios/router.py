from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional

from app.core.database import get_db
from . import service
from .schemas import UsuarioCrear, UsuarioActualizar, AsignarRol

router = APIRouter()

# ── Usuarios ──────────────────────────────────────────────────────────────────

@router.get("/usuarios")
def listar(
    busqueda: Optional[str] = Query(None),
    estado: Optional[str] = Query(None),
    pagina: int = Query(1, ge=1),
    por_pagina: int = Query(10, ge=1, le=100),
    db: Session = Depends(get_db),
):
    return service.listar_usuarios(db, busqueda, estado, pagina, por_pagina)


@router.get("/usuarios/{id_persona}")
def detalle(id_persona: int, db: Session = Depends(get_db)):
    return service.obtener_usuario(db, id_persona)


@router.post("/usuarios", status_code=201)
def crear(body: UsuarioCrear, db: Session = Depends(get_db)):
    return service.crear_usuario(db, body)


@router.put("/usuarios/{id_persona}")
def actualizar(id_persona: int, body: UsuarioActualizar, db: Session = Depends(get_db)):
    return service.actualizar_usuario(db, id_persona, body)


@router.delete("/usuarios/{id_persona}")
def eliminar(id_persona: int, db: Session = Depends(get_db)):
    return service.eliminar_usuario(db, id_persona)


# ── Roles ─────────────────────────────────────────────────────────────────────

@router.get("/roles")
def listar_roles(db: Session = Depends(get_db)):
    return service.listar_roles(db)


@router.post("/usuarios/{id_persona}/roles")
def asignar_rol(id_persona: int, body: AsignarRol, db: Session = Depends(get_db)):
    return service.asignar_rol(db, id_persona, body.id_rol)


@router.delete("/usuarios/{id_persona}/roles/{id_rol}")
def quitar_rol(id_persona: int, id_rol: int, db: Session = Depends(get_db)):
    return service.quitar_rol(db, id_persona, id_rol)