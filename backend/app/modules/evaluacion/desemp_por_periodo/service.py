from sqlalchemy.orm import Session
from fastapi import HTTPException
from . import repository as repo
from .schemas import (
    DesempenioCreate, DesempenioUpdate,
    VincularDesempenioIn, DesvincularDesempenioIn
)


def get_grupos_asignaturas_docente(db: Session, id_docente: int):
    return repo.get_grupos_asignaturas_docente(db, id_docente)


def get_periodos_anio(db: Session, id_anio_escolar: int):
    return repo.get_periodos_anio(db, id_anio_escolar)


def get_desempenios_con_vinculacion(db: Session, id_asignatura: int, id_grupo: int, id_periodo: int):
    return repo.get_desempenios_con_vinculacion(db, id_asignatura, id_grupo, id_periodo)


def vincular_desempenio(db: Session, payload: VincularDesempenioIn):
    try:
        repo.vincular_desempenio(db, payload.id_desempenio, payload.id_grupo, payload.id_periodo)
        return {"mensaje": "Desempeño vinculado correctamente"}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))


def desvincular_desempenio(db: Session, payload: DesvincularDesempenioIn):
    try:
        repo.desvincular_desempenio(db, payload.id_desempenio, payload.id_grupo, payload.id_periodo)
        return {"mensaje": "Desempeño desvinculado correctamente"}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))


def create_desempenio(db: Session, payload: DesempenioCreate):
    try:
        id_nuevo = repo.create_desempenio(db, payload.id_asignatura, payload.descripcion_desempenio)
        return {"id_desempenio": id_nuevo, "mensaje": "Desempeño creado correctamente"}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))


def update_desempenio(db: Session, id_desempenio: int, payload: DesempenioUpdate):
    try:
        repo.update_desempenio(db, id_desempenio, payload.descripcion_desempenio)
        return {"mensaje": "Desempeño actualizado correctamente"}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))


def delete_desempenio(db: Session, id_desempenio: int):
    try:
        repo.delete_desempenio(db, id_desempenio)
        return {"mensaje": "Desempeño eliminado correctamente"}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))
