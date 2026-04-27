from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional

from app.core.database import get_db
from . import service
from .schemas import PersonaCrear, PersonaYUsuarioCrear, PersonaActualizar, CrearAcceso, AsignarRol

router = APIRouter()

# ── Personas ──────────────────────────────────────────────────────────────────

@router.get("/personas")
def listar(
    busqueda: Optional[str] = Query(None),
    estado: Optional[str] = Query(None),
    pagina: int = Query(1, ge=1),
    por_pagina: int = Query(10, ge=1, le=100),
    db: Session = Depends(get_db),
):
    return service.listar_personas(db, busqueda, estado, pagina, por_pagina)


@router.get("/personas/{id_persona}")
def detalle(id_persona: int, db: Session = Depends(get_db)):
    return service.obtener_persona(db, id_persona)


# Crear solo persona (sin acceso al sistema)
@router.post("/personas", status_code=201)
def crear_persona(body: PersonaCrear, db: Session = Depends(get_db)):
    return service.crear_persona(db, body)


# Crear persona + usuario en un paso
@router.post("/personas-con-acceso", status_code=201)
def crear_persona_y_usuario(body: PersonaYUsuarioCrear, db: Session = Depends(get_db)):
    return service.crear_persona_y_usuario(db, body)


# Dar acceso a persona que ya existe
@router.post("/personas/{id_persona}/acceso", status_code=201)
def crear_acceso(id_persona: int, body: CrearAcceso, db: Session = Depends(get_db)):
    return service.crear_acceso(db, id_persona, body)


@router.put("/personas/{id_persona}")
def actualizar(id_persona: int, body: PersonaActualizar, db: Session = Depends(get_db)):
    return service.actualizar_persona(db, id_persona, body)

@router.delete("/personas/{id_persona}/acceso")
def eliminar_acceso(id_persona: int, db: Session = Depends(get_db)):
    return service.eliminar_usuario(db, id_persona)

# ── Roles ─────────────────────────────────────────────────────────────────────

@router.get("/roles")
def listar_roles(db: Session = Depends(get_db)):
    return service.listar_roles(db)


@router.post("/personas/{id_persona}/roles")
def asignar_rol(id_persona: int, body: AsignarRol, db: Session = Depends(get_db)):
    return service.asignar_rol(db, id_persona, body.id_rol)


@router.delete("/personas/{id_persona}/roles/{id_rol}")
def quitar_rol(id_persona: int, id_rol: int, db: Session = Depends(get_db)):
    return service.quitar_rol(db, id_persona, id_rol)
