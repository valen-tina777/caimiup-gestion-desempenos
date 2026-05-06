from pydantic import BaseModel
from typing import Optional
from datetime import date


# ── Grupo-Asignatura del docente ──────────────────────────────────────────────
class GrupoAsignaturaDocenteOut(BaseModel):
    id_grupo: int
    id_asignatura: int
    nombre_grupo: str
    nombre_grado: str
    nombre_asignatura: str
    nombre_area: str
    id_anio_escolar: int


# ── Periodo ───────────────────────────────────────────────────────────────────
class PeriodoOut(BaseModel):
    id_periodo: int
    orden_periodo: int
    fecha_inicio: date
    fecha_fin: date


# ── Desempeño ─────────────────────────────────────────────────────────────────
class DesempenioOut(BaseModel):
    id_desempenio: int
    id_asignatura: int
    descripcion_desempenio: str


class DesempenioCreate(BaseModel):
    id_asignatura: int
    descripcion_desempenio: str


class DesempenioUpdate(BaseModel):
    descripcion_desempenio: str


# ── Desempeño-Periodo ─────────────────────────────────────────────────────────
class DesempenioPeriodoOut(BaseModel):
    id_desempenio: int
    descripcion_desempenio: str
    vinculado: bool


class VincularDesempenioIn(BaseModel):
    id_desempenio: int
    id_periodo: int
    id_grupo: int


class DesvincularDesempenioIn(BaseModel):
    id_desempenio: int
    id_periodo: int
    id_grupo: int
