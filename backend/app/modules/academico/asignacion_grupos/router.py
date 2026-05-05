from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from . import service
from .schemas import AsignarEstudianteIn, AsignacionAutoIn

router = APIRouter()


# ── Auxiliares ────────────────────────────────────────────────────────────────
@router.get("/anios_activos")
def anios_activos(db: Session = Depends(get_db)):
    return service.get_anios_activos(db)


@router.get("/niveles")
def niveles(db: Session = Depends(get_db)):
    return service.get_niveles(db)


@router.get("/grados/{id_nivel}")
def grados_por_nivel(id_nivel: int, db: Session = Depends(get_db)):
    return service.get_grados_por_nivel(db, id_nivel)


# ── Grupos ────────────────────────────────────────────────────────────────────
@router.get("/grupos/{id_anio_escolar}/{id_nivel}")
def grupos_por_nivel(id_anio_escolar: int, id_nivel: int, db: Session = Depends(get_db)):
    return service.get_grupos_por_nivel(db, id_anio_escolar, id_nivel)


# ── Estudiantes ───────────────────────────────────────────────────────────────
@router.get("/estudiantes_grupo/{id_grupo}/{id_anio_escolar}")
def estudiantes_en_grupo(id_grupo: int, id_anio_escolar: int, db: Session = Depends(get_db)):
    return service.get_estudiantes_grupo(db, id_grupo, id_anio_escolar)


@router.get("/estudiantes_disponibles/{id_grado}/{id_anio_escolar}")
def estudiantes_disponibles(id_grado: int, id_anio_escolar: int, db: Session = Depends(get_db)):
    return service.get_estudiantes_disponibles(db, id_grado, id_anio_escolar)


@router.put("/asignar")
def asignar_estudiante(payload: AsignarEstudianteIn, db: Session = Depends(get_db)):
    return service.asignar_estudiante(db, payload)


# ── Asignación automática ─────────────────────────────────────────────────────
@router.post("/asignacion_automatica")
def asignacion_automatica(payload: AsignacionAutoIn, db: Session = Depends(get_db)):
    return service.asignacion_automatica(db, payload)


@router.get("/resumen/{id_anio_escolar}")
def resumen(id_anio_escolar: int, db: Session = Depends(get_db)):
    return service.get_resumen(db, id_anio_escolar)
