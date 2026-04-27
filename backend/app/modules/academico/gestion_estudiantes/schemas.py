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


# ── Estudiante ────────────────────────────────────────────────────────────────

class EstudianteExtra(BaseModel):
    fecha_ingreso: Optional[date] = None
    apoyo_pedagogico_adicional: Optional[bool] = False
    tipo_apoyo_pedagogico: Optional[str] = None
    discapacidad: Optional[bool] = False
    tipo_discapacidad: Optional[str] = "Ninguna"
    alergias: Optional[str] = None
    observaciones_medicas: Optional[str] = None


# Crear persona nueva + estudiante
class EstudianteCrear(PersonaBase, EstudianteExtra):
    pass


# Vincular persona existente como estudiante
class VincularEstudiante(EstudianteExtra):
    pass


# Actualizar datos completos
class EstudianteActualizar(PersonaBase, EstudianteExtra):
    pass


# ── Respuestas ────────────────────────────────────────────────────────────────

class EstudianteListItem(BaseModel):
    id_persona: int
    tipo_documento_identidad: Optional[str]
    numero_documento_identidad: str
    nombres: str
    apellidos: str
    email: Optional[str]
    telefono: Optional[str]
    fecha_ingreso: Optional[date]
    apoyo_pedagogico_adicional: Optional[bool]
    tipo_apoyo_pedagogico: Optional[str]
    discapacidad: Optional[bool]
    tipo_discapacidad: Optional[str]
    alergias: Optional[str]
    observaciones_medicas: Optional[str]
    es_estudiante: bool = False


class EstudiantePaginado(BaseModel):
    total: int
    pagina: int
    por_pagina: int
    datos: List[EstudianteListItem]


class Mensaje(BaseModel):
    mensaje: str
