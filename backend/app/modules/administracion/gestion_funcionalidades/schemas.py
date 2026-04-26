# backend/app/modules/administracion/gestion_funcionalidades/schemas.py
from pydantic import BaseModel
from typing import Optional, List

# ── Módulo ────────────────────────────────────────────────
class ModuloBase(BaseModel):
    carpeta_modulo: str
    nombre_modulo: Optional[str] = None
    descripcion_modulo: Optional[str] = None

class ModuloCreate(ModuloBase):
    pass

class ModuloUpdate(ModuloBase):
    pass

class ModuloResponse(ModuloBase):
    id_modulo: int
    class Config:
        from_attributes = True

class ModulosPaginados(BaseModel):
    total: int
    pagina: int
    por_pagina: int
    datos: List[ModuloResponse]

# ── Funcionalidad ─────────────────────────────────────────
class FuncionalidadBase(BaseModel):
    carpeta_funcionalidad: str
    nombre_funcionalidad: Optional[str] = None
    descripcion_funcionalidad: Optional[str] = None
    id_modulo: int

class FuncionalidadCreate(FuncionalidadBase):
    pass

class FuncionalidadUpdate(FuncionalidadBase):
    pass

class FuncionalidadResponse(FuncionalidadBase):
    id_funcionalidad: int
    class Config:
        from_attributes = True

class FuncionalidadesPaginadas(BaseModel):
    total: int
    pagina: int
    por_pagina: int
    datos: List[FuncionalidadResponse]