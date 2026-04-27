from pydantic import BaseModel
from typing import Optional, List
from datetime import date


# ── Persona base ──────────────────────────────────────────────────────────────

class PersonaBase(BaseModel):
    tipo_documento_identidad: Optional[str] = "CC"
    numero_documento_identidad: str
    nombres: str
    apellidos: str
    fecha_nacimiento: date
    estado_civil: Optional[str] = None
    pais_residencia: Optional[str] = None
    departamento_residencia: Optional[str] = None
    ciudad_residencia: Optional[str] = None
    direccion: Optional[str] = None
    telefono: Optional[str] = None
    email: Optional[str] = None
    tipo_sangre: Optional[str] = None


# ── Docente ───────────────────────────────────────────────────────────────────

class DocenteExtra(BaseModel):
    ultimo_titulo_profesional: Optional[str] = None
    actual_cargo: Optional[str] = None
    fecha_contratacion: Optional[date] = None


# Crear persona nueva + docente
class DocenteCrear(PersonaBase, DocenteExtra):
    pass


# Vincular persona existente como docente
class VincularDocente(DocenteExtra):
    pass


# Actualizar datos completos
class DocenteActualizar(PersonaBase, DocenteExtra):
    pass


# ── Respuestas ────────────────────────────────────────────────────────────────

class DocenteListItem(BaseModel):
    id_persona: int
    tipo_documento_identidad: Optional[str]
    numero_documento_identidad: str
    nombres: str
    apellidos: str
    email: Optional[str]
    telefono: Optional[str]
    # Campos docente — None si es persona sin vínculo docente
    ultimo_titulo_profesional: Optional[str]
    actual_cargo: Optional[str]
    fecha_contratacion: Optional[date]
    es_docente: bool = False


class DocenteDetalle(DocenteListItem):
    fecha_nacimiento: Optional[date]
    estado_civil: Optional[str]
    pais_residencia: Optional[str]
    departamento_residencia: Optional[str]
    ciudad_residencia: Optional[str]
    direccion: Optional[str]
    tipo_sangre: Optional[str]


class DocentePaginado(BaseModel):
    total: int
    pagina: int
    por_pagina: int
    datos: List[DocenteListItem]


class Mensaje(BaseModel):
    mensaje: str
