from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import date, datetime


# ── Persona ──────────────────────────────────────────────────────────────────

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


# ── Usuario ───────────────────────────────────────────────────────────────────

class UsuarioCrear(PersonaBase):
    login: str
    password: str
    estado: Optional[str] = "Activo"


class UsuarioActualizar(PersonaBase):
    login: str
    estado: Optional[str] = "Activo"
    password: Optional[str] = None   # None = no cambiar


class UsuarioRolItem(BaseModel):
    id_rol: int
    nombre_rol: str
    fecha_asignacion: Optional[datetime] = None

    class Config:
        from_attributes = True


class UsuarioListItem(BaseModel):
    id_persona: int
    numero_documento_identidad: str
    nombres: str
    apellidos: str
    email: Optional[str]
    telefono: Optional[str]
    login: str
    estado: str
    roles: List[UsuarioRolItem] = []

    class Config:
        from_attributes = True


class UsuarioDetalle(UsuarioListItem):
    tipo_documento_identidad: Optional[str]
    fecha_nacimiento: Optional[date]
    estado_civil: Optional[str]
    pais_residencia: Optional[str]
    departamento_residencia: Optional[str]
    ciudad_residencia: Optional[str]
    direccion: Optional[str]
    tipo_sangre: Optional[str]

    class Config:
        from_attributes = True


# ── Paginación ────────────────────────────────────────────────────────────────

class UsuarioPaginado(BaseModel):
    total: int
    pagina: int
    por_pagina: int
    datos: List[UsuarioListItem]


# ── Roles ─────────────────────────────────────────────────────────────────────

class RolItem(BaseModel):
    id_rol: int
    nombre_rol: str
    descripcion: Optional[str] = None

    class Config:
        from_attributes = True


class AsignarRol(BaseModel):
    id_rol: int


# ── Respuesta genérica ────────────────────────────────────────────────────────

class Mensaje(BaseModel):
    mensaje: str
