from pydantic import BaseModel
from typing import Optional, List
from datetime import date, datetime


# ── Persona ───────────────────────────────────────────────────────────────────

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


# Crear solo persona (sin acceso al sistema)
class PersonaCrear(PersonaBase):
    pass


# Crear persona + usuario en un solo paso
class PersonaYUsuarioCrear(PersonaBase):
    login: str
    password: str
    estado: Optional[str] = "Activo"


# Editar persona (datos personales). Login/password opcionales (solo si tiene usuario)
class PersonaActualizar(PersonaBase):
    login: Optional[str] = None
    password: Optional[str] = None
    estado: Optional[str] = "Activo"


# Crear acceso para persona que ya existe en la BD
class CrearAcceso(BaseModel):
    login: str
    password: str
    estado: Optional[str] = "Activo"


# ── Roles ─────────────────────────────────────────────────────────────────────

class UsuarioRolItem(BaseModel):
    id_rol: int
    nombre_rol: str
    fecha_asignacion: Optional[datetime] = None


class RolItem(BaseModel):
    id_rol: int
    nombre_rol: str
    descripcion: Optional[str] = None


class AsignarRol(BaseModel):
    id_rol: int


# ── Respuestas ────────────────────────────────────────────────────────────────

class PersonaListItem(BaseModel):
    id_persona: int
    tipo_documento_identidad: Optional[str]
    numero_documento_identidad: str
    nombres: str
    apellidos: str
    email: Optional[str]
    telefono: Optional[str]
    # Campos de usuario — None si no tiene acceso
    login: Optional[str]
    estado: Optional[str]
    roles: List[UsuarioRolItem] = []


class PersonaPaginada(BaseModel):
    total: int
    pagina: int
    por_pagina: int
    datos: List[PersonaListItem]


class Mensaje(BaseModel):
    mensaje: str
