from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from . import service
from .schemas import GrupoCreate, GrupoUpdate, GrupoAsignaturaUpdate

router = APIRouter()


# ── Datos auxiliares ──────────────────────────────────────────────────────────
@router.get("/anios_activos")
def anios_activos(db: Session = Depends(get_db)):
    return service.get_anios_activos(db)


@router.get("/niveles")
def niveles(db: Session = Depends(get_db)):
    return service.get_niveles(db)


@router.get("/grados/{id_nivel}")
def grados_por_nivel(id_nivel: int, db: Session = Depends(get_db)):
    return service.get_grados_por_nivel(db, id_nivel)


@router.get("/docentes_vinculados/{id_anio_escolar}")
def docentes_vinculados(id_anio_escolar: int, db: Session = Depends(get_db)):
    return service.get_docentes_vinculados(db, id_anio_escolar)


# ── Grupos ────────────────────────────────────────────────────────────────────
@router.get("/grupos/{id_anio_escolar}/{id_grado}")
def listar_grupos(id_anio_escolar: int, id_grado: int, db: Session = Depends(get_db)):
    return service.get_grupos(db, id_anio_escolar, id_grado)


@router.get("/grupos_anio/{id_anio_escolar}")
def listar_grupos_anio(id_anio_escolar: int, db: Session = Depends(get_db)):
    return service.get_grupos_por_anio(db, id_anio_escolar)


@router.post("/grupos")
def crear_grupo(payload: GrupoCreate, db: Session = Depends(get_db)):
    return service.create_grupo(db, payload)


@router.put("/grupos/{id_grupo}")
def actualizar_grupo(id_grupo: int, payload: GrupoUpdate, db: Session = Depends(get_db)):
    return service.update_grupo(db, id_grupo, payload)


@router.delete("/grupos/{id_grupo}")
def eliminar_grupo(id_grupo: int, db: Session = Depends(get_db)):
    return service.delete_grupo(db, id_grupo)


# ── Asignaturas del grupo ─────────────────────────────────────────────────────
@router.post("/grupo_asignatura/generar/{id_grupo}")
def generar_asignaturas(id_grupo: int, db: Session = Depends(get_db)):
    return service.generar_grupo_asignatura(db, id_grupo)


@router.get("/grupo_asignatura/{id_grupo}")
def listar_grupo_asignatura(id_grupo: int, db: Session = Depends(get_db)):
    return service.get_grupo_asignaturas(db, id_grupo)


@router.put("/grupo_asignatura/{id_grupo}/{id_asignatura}")
def asignar_docente_asignatura(
    id_grupo: int,
    id_asignatura: int,
    payload: GrupoAsignaturaUpdate,
    db: Session = Depends(get_db)
):
    return service.update_grupo_asignatura_docente(db, id_grupo, id_asignatura, payload)
