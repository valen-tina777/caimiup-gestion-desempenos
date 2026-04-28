from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


# ── Nivel / Grado (solo lectura, vienen precargados) ─────────────────────────

class NivelItem(BaseModel):
    id_nivel: int
    nombre_nivel: str

class GradoItem(BaseModel):
    id_grado: int
    nombre_grado: str


# ── Área ──────────────────────────────────────────────────────────────────────

class AreaCrear(BaseModel):
    nombre_area: str
    descripcion_area: Optional[str] = None

class AreaActualizar(BaseModel):
    nombre_area: str
    descripcion_area: Optional[str] = None


# ── Asignatura ────────────────────────────────────────────────────────────────

class AsignaturaCrear(BaseModel):
    nombre_asignatura: str
    descripcion_asignatura: Optional[str] = None
    objetivos_asignatura: Optional[str] = None
    contenidos_asignatura: Optional[str] = None
    competencias_asignatura: Optional[str] = None
    intensidad_horaria_semanal: Optional[int] = None

class AsignaturaActualizar(AsignaturaCrear):
    pass


# ── Desempeño ─────────────────────────────────────────────────────────────────

class DesempenioCrear(BaseModel):
    descripcion_desempenio: str

class DesempenioActualizar(BaseModel):
    descripcion_desempenio: str


# ── Respuestas ────────────────────────────────────────────────────────────────

class DesempenioItem(BaseModel):
    id_desempenio: int
    descripcion_desempenio: str

class AsignaturaItem(BaseModel):
    id_asignatura: int
    nombre_asignatura: str
    descripcion_asignatura: Optional[str]
    objetivos_asignatura: Optional[str]
    contenidos_asignatura: Optional[str]
    competencias_asignatura: Optional[str]
    intensidad_horaria_semanal: Optional[int]
    desempenios: List[DesempenioItem] = []

class AreaConAsignaturas(BaseModel):
    id_area: int
    nombre_area: str
    descripcion_area: Optional[str]
    asignaturas: List[AsignaturaItem] = []

class Mensaje(BaseModel):
    mensaje: str
