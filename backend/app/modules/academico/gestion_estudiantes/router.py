from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional

from app.core.database import get_db
from . import service
from .schemas import EstudianteCrear, EstudianteActualizar, VincularEstudiante

router = APIRouter()


@router.get("/personas")
def listar(
    busqueda: Optional[str] = Query(None),
    solo_estudiantes: Optional[bool] = Query(None),
    pagina: int = Query(1, ge=1),
    por_pagina: int = Query(10, ge=1, le=100),
    db: Session = Depends(get_db),
):
    return service.listar_personas(db, busqueda, solo_estudiantes, pagina, por_pagina)


@router.get("/personas/{id_persona}")
def detalle(id_persona: int, db: Session = Depends(get_db)):
    return service.obtener_persona(db, id_persona)


# Crear persona nueva + vincular como estudiante
@router.post("/estudiantes", status_code=201)
def crear_estudiante(body: EstudianteCrear, db: Session = Depends(get_db)):
    return service.crear_estudiante(db, body)


# Vincular persona existente como estudiante
@router.post("/personas/{id_persona}/estudiante", status_code=201)
def vincular_estudiante(id_persona: int, body: VincularEstudiante, db: Session = Depends(get_db)):
    return service.vincular_estudiante(db, id_persona, body)


# Actualizar datos personales + estudiante
@router.put("/personas/{id_persona}")
def actualizar(id_persona: int, body: EstudianteActualizar, db: Session = Depends(get_db)):
    return service.actualizar_estudiante(db, id_persona, body)


# Desvincular (elimina solo registro estudiante, persona intacta)
@router.delete("/personas/{id_persona}/estudiante")
def desvincular(id_persona: int, db: Session = Depends(get_db)):
    return service.desvincular_estudiante(db, id_persona)
