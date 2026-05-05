from pydantic import BaseModel
from typing import Optional,List


# ── Año escolar ──────────────────────────────────────────────────────────────
class AnioEscolarOut(BaseModel):
    id_anio_escolar: int
    nombre_anio: str
    estado_anio: str


# ── Nivel ────────────────────────────────────────────────────────────────────
class NivelOut(BaseModel):
    id_nivel: int
    nombre_nivel: str


# ── Grado ────────────────────────────────────────────────────────────────────
class GradoOut(BaseModel):
    id_grado: int
    nombre_grado: str
    id_nivel: int


# ── Docente ───────────────────────────────────────────────────────────────────
class DocenteOut(BaseModel):
    id_persona: int
    nombre_completo: str


# ── Grupo ────────────────────────────────────────────────────────────────────
class GrupoCreate(BaseModel):
    id_grado: int
    id_anio_escolar: int
    nombre_grupo: str
    jornada: Optional[str] = None
    capacidad_maxima: Optional[int] = None
    aula: Optional[str] = None
    estado_grupo: Optional[str] = "Planeado"
    observaciones: Optional[str] = None
    id_docente_titular: Optional[int] = None


class GrupoUpdate(BaseModel):
    nombre_grupo: Optional[str] = None
    jornada: Optional[str] = None
    capacidad_maxima: Optional[int] = None
    aula: Optional[str] = None
    estado_grupo: Optional[str] = None
    observaciones: Optional[str] = None
    id_docente_titular: Optional[int] = None


class GrupoOut(BaseModel):
    id_grupo: int
    id_grado: int
    id_anio_escolar: int
    nombre_grupo: str
    jornada: Optional[str]
    capacidad_maxima: Optional[int]
    aula: Optional[str]
    estado_grupo: Optional[str]
    observaciones: Optional[str]
    id_docente_titular: Optional[int]
    nombre_docente_titular: Optional[str]


# ── Grupo Asignatura ──────────────────────────────────────────────────────────
class GrupoAsignaturaOut(BaseModel):
    id_grupo: int
    id_asignatura: int
    nombre_asignatura: str
    nombre_area: str
    id_docente: Optional[int]
    nombre_docente: Optional[str]


class GrupoAsignaturaUpdate(BaseModel):
    id_docente: Optional[int] = None
