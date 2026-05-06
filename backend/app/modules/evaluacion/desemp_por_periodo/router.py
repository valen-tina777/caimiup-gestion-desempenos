from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.dependencies import get_current_user
from . import service
from .schemas import (
    DesempenioCreate, DesempenioUpdate,
    VincularDesempenioIn, DesvincularDesempenioIn
)

router = APIRouter()



# ── Grupos-asignaturas del docente logueado ───────────────────────────────────
@router.get("/mis_grupos_asignaturas")
def mis_grupos_asignaturas(
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user)
):
    return service.get_grupos_asignaturas_docente(db, user["id_persona"])


# ── Periodos de un año escolar ────────────────────────────────────────────────
@router.get("/periodos/{id_anio_escolar}")
def periodos_anio(id_anio_escolar: int, db: Session = Depends(get_db)):
    return service.get_periodos_anio(db, id_anio_escolar)


# ── Desempeños de una asignatura con estado de vinculación ───────────────────
@router.get("/desempenios/{id_asignatura}/{id_grupo}/{id_periodo}")
def desempenios_con_vinculacion(
    id_asignatura: int,
    id_grupo: int,
    id_periodo: int,
    db: Session = Depends(get_db)
):
    return service.get_desempenios_con_vinculacion(db, id_asignatura, id_grupo, id_periodo)


# ── Vincular / desvincular ────────────────────────────────────────────────────
@router.post("/vincular")
def vincular(payload: VincularDesempenioIn, db: Session = Depends(get_db)):
    return service.vincular_desempenio(db, payload)


@router.post("/desvincular")
def desvincular(payload: DesvincularDesempenioIn, db: Session = Depends(get_db)):
    return service.desvincular_desempenio(db, payload)


# ── CRUD desempeños ───────────────────────────────────────────────────────────
@router.post("/desempenios")
def crear_desempenio(payload: DesempenioCreate, db: Session = Depends(get_db)):
    return service.create_desempenio(db, payload)


@router.put("/desempenios/{id_desempenio}")
def actualizar_desempenio(
    id_desempenio: int,
    payload: DesempenioUpdate,
    db: Session = Depends(get_db)
):
    return service.update_desempenio(db, id_desempenio, payload)


@router.delete("/desempenios/{id_desempenio}")
def eliminar_desempenio(id_desempenio: int, db: Session = Depends(get_db)):
    return service.delete_desempenio(db, id_desempenio)
