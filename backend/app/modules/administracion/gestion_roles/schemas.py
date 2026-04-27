from pydantic import BaseModel
from typing import Optional, List


# ── Rol ───────────────────────────────────────────────────────────────────────

class RolCrear(BaseModel):
    nombre_rol: str
    descripcion: Optional[str] = None


class RolActualizar(BaseModel):
    nombre_rol: str
    descripcion: Optional[str] = None


class RolItem(BaseModel):
    id_rol: int
    nombre_rol: str
    descripcion: Optional[str]
    total_funcionalidades: int = 0


class RolPaginado(BaseModel):
    total: int
    pagina: int
    por_pagina: int
    datos: List[RolItem]


# ── Módulo ────────────────────────────────────────────────────────────────────

class ModuloItem(BaseModel):
    id_modulo: int
    nombre_modulo: str
    carpeta_modulo: str


# ── Funcionalidad ─────────────────────────────────────────────────────────────

class FuncionalidadItem(BaseModel):
    id_funcionalidad: int
    nombre_funcionalidad: str
    carpeta_funcionalidad: str
    descripcion_funcionalidad: Optional[str]


# ── Asignar / quitar ──────────────────────────────────────────────────────────

class AsignarFuncionalidad(BaseModel):
    id_funcionalidad: int


class Mensaje(BaseModel):
    mensaje: str
