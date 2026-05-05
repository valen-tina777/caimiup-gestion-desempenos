from pydantic import BaseModel
from typing import Optional


# ── Auxiliares ────────────────────────────────────────────────────────────────
class AnioEscolarOut(BaseModel):
    id_anio_escolar: int
    nombre_anio: str
    estado_anio: str


class NivelOut(BaseModel):
    id_nivel: int
    nombre_nivel: str


class GradoOut(BaseModel):
    id_grado: int
    nombre_grado: str
    id_nivel: int


class GrupoOut(BaseModel):
    id_grupo: int
    id_grado: int
    nombre_grupo: str
    jornada: Optional[str]
    capacidad_maxima: Optional[int]
    aula: Optional[str]
    estado_grupo: Optional[str]
    total_asignados: int
    nombre_grado: str


# ── Estudiante ────────────────────────────────────────────────────────────────
class EstudianteOut(BaseModel):
    id_matricula: int
    id_estudiante: int
    nombre_completo: str
    numero_documento: str
    id_grupo: Optional[int]


# ── Asignación manual ─────────────────────────────────────────────────────────
class AsignarEstudianteIn(BaseModel):
    id_matricula: int
    id_grupo: Optional[int] = None   # None = retirar del grupo


# ── Asignación automática ─────────────────────────────────────────────────────
class AsignacionAutoIn(BaseModel):
    id_anio_escolar: int


class ResumenAsignacionOut(BaseModel):
    total_matriculados: int
    total_asignados: int
    total_sin_grupo: int
    detalle: list
