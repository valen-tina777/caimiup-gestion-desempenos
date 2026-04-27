from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional

from app.core.database import get_db
from . import service
from .schemas import DocenteCrear, DocenteActualizar, VincularDocente

router = APIRouter()

# ── Listar personas (todas o solo docentes) ───────────────────────────────────

@router.get("/personas")
def listar(
    busqueda: Optional[str] = Query(None),
    solo_docentes: Optional[bool] = Query(None),
    pagina: int = Query(1, ge=1),
    por_pagina: int = Query(10, ge=1, le=100),
    db: Session = Depends(get_db),
):
    return service.listar_personas(db, busqueda, solo_docentes, pagina, por_pagina)


@router.get("/personas/{id_persona}")
def detalle(id_persona: int, db: Session = Depends(get_db)):
    return service.obtener_persona(db, id_persona)


# Crear persona nueva y vincularla como docente en un paso
@router.post("/docentes", status_code=201)
def crear_docente(body: DocenteCrear, db: Session = Depends(get_db)):
    return service.crear_docente(db, body)


# Vincular persona existente como docente
@router.post("/personas/{id_persona}/docente", status_code=201)
def vincular_docente(id_persona: int, body: VincularDocente, db: Session = Depends(get_db)):
    return service.vincular_docente(db, id_persona, body)


# Actualizar datos personales + docente
@router.put("/personas/{id_persona}")
def actualizar(id_persona: int, body: DocenteActualizar, db: Session = Depends(get_db)):
    return service.actualizar_docente(db, id_persona, body)


# Desvincular docente (elimina solo registro docente, persona intacta)
@router.delete("/personas/{id_persona}/docente")
def desvincular(id_persona: int, db: Session = Depends(get_db)):
    return service.desvincular_docente(db, id_persona)
