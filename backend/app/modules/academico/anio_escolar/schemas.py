from pydantic import BaseModel
from typing import Optional, List
from datetime import date, datetime


# ── Año escolar ───────────────────────────────────────────────────────────────

class AnioCrear(BaseModel):
    nombre_anio: str
    estado_anio: Optional[str] = "Planeado"
    fecha_inicio: Optional[date] = None
    fecha_fin: Optional[date] = None


class AnioActualizar(BaseModel):
    nombre_anio: str
    estado_anio: Optional[str] = "Planeado"
    fecha_inicio: Optional[date] = None
    fecha_fin: Optional[date] = None


class AnioItem(BaseModel):
    id_anio_escolar: int
    nombre_anio: str
    estado_anio: Optional[str]
    fecha_inicio: Optional[date]
    fecha_fin: Optional[date]
    total_periodos: int = 0
    total_docentes: int = 0


class AnioPaginado(BaseModel):
    total: int
    pagina: int
    por_pagina: int
    datos: List[AnioItem]


# ── Periodo ───────────────────────────────────────────────────────────────────

class PeriodoCrear(BaseModel):
    orden_periodo: int
    fecha_inicio: date
    fecha_fin: date


class PeriodoActualizar(BaseModel):
    fecha_inicio: date
    fecha_fin: date


class PeriodoItem(BaseModel):
    id_periodo: int
    orden_periodo: int
    fecha_inicio: date
    fecha_fin: date


# ── Docente vinculado ─────────────────────────────────────────────────────────

class VincularDocente(BaseModel):
    id_persona: int
    fecha_vinculacion: Optional[date] = None


class DocenteVinculadoItem(BaseModel):
    id_persona: int
    numero_documento_identidad: str
    nombres: str
    apellidos: str
    email: Optional[str]
    telefono: Optional[str]
    actual_cargo: Optional[str]
    ultimo_titulo_profesional: Optional[str]
    fecha_vinculacion: Optional[date]


# ── Búsqueda de persona/docente ───────────────────────────────────────────────

class PersonaBusqueda(BaseModel):
    id_persona: int
    numero_documento_identidad: str
    nombres: str
    apellidos: str
    email: Optional[str]
    telefono: Optional[str]
    es_docente: bool = False
    actual_cargo: Optional[str] = None
    ultimo_titulo_profesional: Optional[str] = None


# ── Crear/editar persona + docente desde el modal ─────────────────────────────

class PersonaDocenteGuardar(BaseModel):
    # persona
    tipo_documento_identidad: Optional[str] = "CC"
    numero_documento_identidad: str
    nombres: str
    apellidos: str
    fecha_nacimiento: date
    estado_civil: Optional[str] = None
    telefono: Optional[str] = None
    email: Optional[str] = None
    tipo_sangre: Optional[str] = None
    pais_residencia: Optional[str] = None
    departamento_residencia: Optional[str] = None
    ciudad_residencia: Optional[str] = None
    direccion: Optional[str] = None
    # docente
    ultimo_titulo_profesional: Optional[str] = None
    actual_cargo: Optional[str] = None
    fecha_contratacion: Optional[date] = None


class Mensaje(BaseModel):
    mensaje: str
