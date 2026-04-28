from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.core.database import get_db
from . import service
from .schemas import AreaCrear, AreaActualizar, AsignaturaCrear, AsignaturaActualizar, DesempenioCrear, DesempenioActualizar

router = APIRouter()

# ── Niveles / Grados ──────────────────────────────────────────────────────────

@router.get("/niveles")
def niveles(db: Session = Depends(get_db)):
    return service.listar_niveles(db)

@router.get("/niveles/{id_nivel}/grados")
def grados(id_nivel: int, db: Session = Depends(get_db)):
    return service.listar_grados(db, id_nivel)

# ── Plan de estudios ──────────────────────────────────────────────────────────

@router.get("/grados/{id_grado}/plan")
def plan(id_grado: int, db: Session = Depends(get_db)):
    return service.obtener_plan(db, id_grado)

# ── Áreas ─────────────────────────────────────────────────────────────────────

@router.post("/grados/{id_grado}/areas", status_code=201)
def crear_area(id_grado: int, body: AreaCrear, db: Session = Depends(get_db)):
    return service.crear_area(db, id_grado, body)

@router.put("/areas/{id_area}")
def actualizar_area(id_area: int, body: AreaActualizar, db: Session = Depends(get_db)):
    return service.actualizar_area(db, id_area, body)

@router.delete("/areas/{id_area}")
def eliminar_area(id_area: int, db: Session = Depends(get_db)):
    return service.eliminar_area(db, id_area)

# ── Asignaturas ───────────────────────────────────────────────────────────────

@router.post("/areas/{id_area}/asignaturas", status_code=201)
def crear_asignatura(id_area: int, body: AsignaturaCrear, db: Session = Depends(get_db)):
    return service.crear_asignatura(db, id_area, body)

@router.put("/asignaturas/{id_asignatura}")
def actualizar_asignatura(id_asignatura: int, body: AsignaturaActualizar, db: Session = Depends(get_db)):
    return service.actualizar_asignatura(db, id_asignatura, body)

@router.delete("/asignaturas/{id_asignatura}")
def eliminar_asignatura(id_asignatura: int, db: Session = Depends(get_db)):
    return service.eliminar_asignatura(db, id_asignatura)

# ── Desempeños ────────────────────────────────────────────────────────────────

@router.get("/asignaturas/{id_asignatura}/desempenios")
def listar_desempenios(id_asignatura: int, db: Session = Depends(get_db)):
    return service.listar_desempenios(db, id_asignatura)

@router.post("/asignaturas/{id_asignatura}/desempenios", status_code=201)
def crear_desempenio(id_asignatura: int, body: DesempenioCrear, db: Session = Depends(get_db)):
    return service.crear_desempenio(db, id_asignatura, body)

@router.put("/desempenios/{id_desempenio}")
def actualizar_desempenio(id_desempenio: int, body: DesempenioActualizar, db: Session = Depends(get_db)):
    return service.actualizar_desempenio(db, id_desempenio, body)

@router.delete("/desempenios/{id_desempenio}")
def eliminar_desempenio(id_desempenio: int, db: Session = Depends(get_db)):
    return service.eliminar_desempenio(db, id_desempenio)
