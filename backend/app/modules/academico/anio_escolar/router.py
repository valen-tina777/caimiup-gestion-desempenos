from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional
from app.core.database import get_db
from . import service
from .schemas import AnioCrear, AnioActualizar, PeriodoCrear, PeriodoActualizar, VincularDocente, PersonaDocenteGuardar

router = APIRouter()

# ── Años escolares ────────────────────────────────────────────────────────────

@router.get("/anios")
def listar(busqueda: Optional[str] = Query(None),
           pagina: int = Query(1, ge=1),
           por_pagina: int = Query(5, ge=1, le=50),
           db: Session = Depends(get_db)):
    return service.listar_anios(db, busqueda, pagina, por_pagina)

@router.get("/anios/{id_anio}")
def detalle(id_anio: int, db: Session = Depends(get_db)):
    return service.obtener_anio(db, id_anio)

@router.post("/anios", status_code=201)
def crear(body: AnioCrear, db: Session = Depends(get_db)):
    return service.crear_anio(db, body)

@router.put("/anios/{id_anio}")
def actualizar(id_anio: int, body: AnioActualizar, db: Session = Depends(get_db)):
    return service.actualizar_anio(db, id_anio, body)

@router.delete("/anios/{id_anio}")
def eliminar(id_anio: int, db: Session = Depends(get_db)):
    return service.eliminar_anio(db, id_anio)

@router.patch("/anios/{id_anio}/activar")
def activar(id_anio: int, db: Session = Depends(get_db)):
    return service.activar_anio(db, id_anio)

# ── Periodos ──────────────────────────────────────────────────────────────────

@router.get("/anios/{id_anio}/periodos")
def listar_periodos(id_anio: int, db: Session = Depends(get_db)):
    return service.listar_periodos(db, id_anio)

@router.post("/anios/{id_anio}/periodos", status_code=201)
def crear_periodo(id_anio: int, body: PeriodoCrear, db: Session = Depends(get_db)):
    return service.crear_periodo(db, id_anio, body)

@router.put("/periodos/{id_periodo}")
def actualizar_periodo(id_periodo: int, body: PeriodoActualizar, db: Session = Depends(get_db)):
    return service.actualizar_periodo(db, id_periodo, body)

@router.delete("/periodos/{id_periodo}")
def eliminar_periodo(id_periodo: int, db: Session = Depends(get_db)):
    return service.eliminar_periodo(db, id_periodo)

# ── Docentes vinculados ───────────────────────────────────────────────────────

@router.get("/anios/{id_anio}/docentes")
def listar_docentes(id_anio: int, db: Session = Depends(get_db)):
    return service.listar_docentes_vinculados(db, id_anio)

@router.post("/anios/{id_anio}/docentes", status_code=201)
def vincular(id_anio: int, body: VincularDocente, db: Session = Depends(get_db)):
    return service.vincular_docente(db, id_anio, body)

@router.delete("/anios/{id_anio}/docentes/{id_persona}")
def desvincular(id_anio: int, id_persona: int, db: Session = Depends(get_db)):
    return service.desvincular_docente(db, id_anio, id_persona)

# ── Búsqueda y gestión de personas/docentes ───────────────────────────────────

@router.get("/personas/buscar")
def buscar(q: str = Query(..., min_length=2), db: Session = Depends(get_db)):
    return service.buscar_personas(db, q)

@router.post("/personas", status_code=201)
def crear_persona(body: PersonaDocenteGuardar, db: Session = Depends(get_db)):
    return service.guardar_persona_docente(db, body)

@router.put("/personas/{id_persona}")
def editar_persona(id_persona: int, body: PersonaDocenteGuardar, db: Session = Depends(get_db)):
    return service.guardar_persona_docente(db, body, id_persona=id_persona)
