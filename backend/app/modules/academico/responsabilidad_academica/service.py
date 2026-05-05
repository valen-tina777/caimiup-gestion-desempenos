from sqlalchemy.orm import Session
from . import repository as repo
from .schemas import GrupoCreate, GrupoUpdate, GrupoAsignaturaUpdate
from fastapi import HTTPException


def get_anios_activos(db: Session):
    return repo.get_anios_activos(db)


def get_niveles(db: Session):
    return repo.get_niveles(db)


def get_grados_por_nivel(db: Session, id_nivel: int):
    return repo.get_grados_por_nivel(db, id_nivel)


def get_docentes_vinculados(db: Session, id_anio_escolar: int):
    return repo.get_docentes_vinculados(db, id_anio_escolar)


def get_grupos(db: Session, id_anio_escolar: int, id_grado: int):
    return repo.get_grupos(db, id_anio_escolar, id_grado)


def get_grupos_por_anio(db: Session, id_anio_escolar: int):
    return repo.get_grupos_por_anio(db, id_anio_escolar)


def create_grupo(db: Session, payload: GrupoCreate):
    data = payload.model_dump()
    try:
        id_grupo = repo.create_grupo(db, data)
        # Generar asignaturas automáticamente
        repo.call_sp_generar_grupo_asignatura(db, id_grupo)
        return {"id_grupo": id_grupo, "mensaje": "Grupo creado correctamente"}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))


def update_grupo(db: Session, id_grupo: int, payload: GrupoUpdate):
    data = {k: v for k, v in payload.model_dump().items() if v is not None}
    if not data:
        raise HTTPException(status_code=400, detail="Sin campos para actualizar")
    try:
        repo.update_grupo(db, id_grupo, data)
        return {"mensaje": "Grupo actualizado correctamente"}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))


def delete_grupo(db: Session, id_grupo: int):
    try:
        repo.delete_grupo(db, id_grupo)
        return {"mensaje": "Grupo eliminado correctamente"}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))


def generar_grupo_asignatura(db: Session, id_grupo: int):
    try:
        repo.call_sp_generar_grupo_asignatura(db, id_grupo)
        return {"mensaje": "Asignaturas generadas correctamente"}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))


def get_grupo_asignaturas(db: Session, id_grupo: int):
    return repo.get_grupo_asignaturas(db, id_grupo)


def update_grupo_asignatura_docente(db: Session, id_grupo: int, id_asignatura: int, payload: GrupoAsignaturaUpdate):
    try:
        repo.update_grupo_asignatura_docente(db, id_grupo, id_asignatura, payload.id_docente)
        return {"mensaje": "Docente asignado correctamente"}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))
