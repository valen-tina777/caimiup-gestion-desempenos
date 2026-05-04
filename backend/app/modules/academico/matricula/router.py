from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional
from app.core.database import get_db
from . import service
from .schemas import EstudianteCompleto, MatriculaGuardar, VincularAcudiente, PersonaGuardar

router = APIRouter()

# ── Selectores ────────────────────────────────────────────────────────────────

@router.get("/anios")
def anios(db: Session = Depends(get_db)):
    return service.anios_activos(db)

@router.get("/niveles")
def niveles(db: Session = Depends(get_db)):
    return service.listar_niveles(db)

@router.get("/grados")
def grados(db: Session = Depends(get_db)):
    return service.listar_grados(db)

# ── Búsqueda de personas ──────────────────────────────────────────────────────

@router.get("/personas/buscar")
def buscar(q: str = Query(..., min_length=2), db: Session = Depends(get_db)):
    return service.buscar_personas(db, q)

@router.get("/personas/{id_persona}")
def obtener_persona(id_persona: int, db: Session = Depends(get_db)):
    return service.obtener_persona(db, id_persona)

# ── Estudiante (tab 1) ────────────────────────────────────────────────────────

@router.post("/estudiantes", status_code=201)
def crear_estudiante(body: EstudianteCompleto, db: Session = Depends(get_db)):
    return service.guardar_estudiante(db, body)

@router.put("/estudiantes/{id_persona}")
def actualizar_estudiante(id_persona: int, body: EstudianteCompleto, db: Session = Depends(get_db)):
    return service.guardar_estudiante(db, body, id_persona=id_persona)

# ── Matrícula (tab 2) ─────────────────────────────────────────────────────────

@router.get("/anios/{id_anio}/estudiantes/{id_estudiante}/matricula")
def obtener_matricula(id_anio: int, id_estudiante: int, db: Session = Depends(get_db)):
    return service.obtener_matricula_estudiante(db, id_estudiante, id_anio)

@router.post("/anios/{id_anio}/estudiantes/{id_estudiante}/matricula", status_code=201)
def crear_matricula(id_anio: int, id_estudiante: int,
                    body: MatriculaGuardar, db: Session = Depends(get_db)):
    return service.guardar_matricula(db, id_anio, id_estudiante, body)

@router.put("/matriculas/{id_matricula}")
def actualizar_matricula(id_matricula: int, body: MatriculaGuardar,
                         id_anio: int = Query(...), id_estudiante: int = Query(...),
                         db: Session = Depends(get_db)):
    return service.guardar_matricula(db, id_anio, id_estudiante, body, id_matricula=id_matricula)

@router.delete("/matriculas/{id_matricula}")
def eliminar_matricula(id_matricula: int, db: Session = Depends(get_db)):
    return service.eliminar_matricula(db, id_matricula)

# ── Acudientes (tab 3) ────────────────────────────────────────────────────────

@router.get("/matriculas/{id_matricula}/acudientes")
def listar_acudientes(id_matricula: int, db: Session = Depends(get_db)):
    return service.listar_acudientes(db, id_matricula)

@router.post("/matriculas/{id_matricula}/acudientes", status_code=201)
def vincular_acudiente(id_matricula: int, body: VincularAcudiente, db: Session = Depends(get_db)):
    return service.vincular_acudiente(db, id_matricula, body)

@router.put("/matriculas/{id_matricula}/acudientes/{id_persona}")
def actualizar_acudiente(id_matricula: int, id_persona: int,
                         body: VincularAcudiente, db: Session = Depends(get_db)):
    return service.actualizar_acudiente(db, id_matricula, id_persona, body)

@router.delete("/matriculas/{id_matricula}/acudientes/{id_persona}")
def desvincular_acudiente(id_matricula: int, id_persona: int, db: Session = Depends(get_db)):
    return service.desvincular_acudiente(db, id_matricula, id_persona)

# ── Personas (crear/editar acudientes) ───────────────────────────────────────

@router.post("/personas", status_code=201)
def crear_persona(body: PersonaGuardar, db: Session = Depends(get_db)):
    return service.guardar_persona(db, body)

@router.put("/personas/{id_persona}")
def editar_persona(id_persona: int, body: PersonaGuardar, db: Session = Depends(get_db)):
    return service.guardar_persona(db, body, id_persona=id_persona)
