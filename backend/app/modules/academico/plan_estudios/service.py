from sqlalchemy.orm import Session
from fastapi import HTTPException
from . import repository as repo
from .schemas import AreaCrear, AreaActualizar, AsignaturaCrear, AsignaturaActualizar, DesempenioCrear, DesempenioActualizar


# ── Niveles / Grados ──────────────────────────────────────────────────────────

def listar_niveles(db):
    return [dict(r) for r in repo.listar_niveles(db)]

def listar_grados(db, id_nivel):
    return [dict(r) for r in repo.listar_grados(db, id_nivel)]


# ── Plan de estudios ──────────────────────────────────────────────────────────

def obtener_plan(db, id_grado):
    return repo.obtener_plan(db, id_grado)


# ── Área ──────────────────────────────────────────────────────────────────────

def crear_area(db: Session, id_grado: int, body: AreaCrear):
    if repo.existe_area(db, id_grado, body.nombre_area):
        raise HTTPException(400, "Ya existe un área con ese nombre en este grado")
    id_area = repo.crear_area(db, id_grado, body.nombre_area, body.descripcion_area)
    return repo.obtener_area(db, id_area)


def actualizar_area(db: Session, id_area: int, body: AreaActualizar):
    area = repo.obtener_area(db, id_area)
    if not area:
        raise HTTPException(404, "Área no encontrada")
    if repo.existe_area(db, area["id_grado"], body.nombre_area, excluir_id=id_area):
        raise HTTPException(400, "Ya existe un área con ese nombre en este grado")
    repo.actualizar_area(db, id_area, body.nombre_area, body.descripcion_area)
    return repo.obtener_area(db, id_area)


def eliminar_area(db: Session, id_area: int):
    if not repo.obtener_area(db, id_area):
        raise HTTPException(404, "Área no encontrada")
    repo.eliminar_area(db, id_area)
    return {"mensaje": "Área eliminada (soft delete)"}


# ── Asignatura ────────────────────────────────────────────────────────────────

def crear_asignatura(db: Session, id_area: int, body: AsignaturaCrear):
    if repo.existe_asignatura(db, id_area, body.nombre_asignatura):
        raise HTTPException(400, "Ya existe una asignatura con ese nombre en esta área")
    data = body.model_dump()
    id_asig = repo.crear_asignatura(db, id_area, data)
    return repo.obtener_asignatura(db, id_asig)


def actualizar_asignatura(db: Session, id_asignatura: int, body: AsignaturaActualizar):
    asig = repo.obtener_asignatura(db, id_asignatura)
    if not asig:
        raise HTTPException(404, "Asignatura no encontrada")
    if repo.existe_asignatura(db, asig["id_area"], body.nombre_asignatura, excluir_id=id_asignatura):
        raise HTTPException(400, "Ya existe una asignatura con ese nombre en esta área")
    repo.actualizar_asignatura(db, id_asignatura, body.model_dump())
    return repo.obtener_asignatura(db, id_asignatura)


def eliminar_asignatura(db: Session, id_asignatura: int):
    if not repo.obtener_asignatura(db, id_asignatura):
        raise HTTPException(404, "Asignatura no encontrada")
    repo.eliminar_asignatura(db, id_asignatura)
    return {"mensaje": "Asignatura eliminada (soft delete)"}


# ── Desempeño ─────────────────────────────────────────────────────────────────

def listar_desempenios(db: Session, id_asignatura: int):
    return repo.listar_desempenios(db, id_asignatura)


def crear_desempenio(db: Session, id_asignatura: int, body: DesempenioCrear):
    if not repo.obtener_asignatura(db, id_asignatura):
        raise HTTPException(404, "Asignatura no encontrada")
    id_d = repo.crear_desempenio(db, id_asignatura, body.descripcion_desempenio)
    return repo.listar_desempenios(db, id_asignatura)


def actualizar_desempenio(db: Session, id_desempenio: int, body: DesempenioActualizar):
    repo.actualizar_desempenio(db, id_desempenio, body.descripcion_desempenio)
    return {"mensaje": "Desempeño actualizado"}


def eliminar_desempenio(db: Session, id_desempenio: int):
    repo.eliminar_desempenio(db, id_desempenio)
    return {"mensaje": "Desempeño eliminado (soft delete)"}
