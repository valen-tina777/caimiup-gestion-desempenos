# backend/app/modules/administracion/login/schemas.py
from pydantic import BaseModel
from typing import List

# ── Request ──────────────────────────────────────────────
class LoginRequest(BaseModel):
    login: str
    password: str

class RolSeleccionado(BaseModel):
    id_rol: int

# ── Response intermedios ──────────────────────────────────
class RolResponse(BaseModel):
    id_rol: int
    nombre_rol: str
    descripcion: str | None = None

class LoginRolesResponse(BaseModel):
    # Primer paso: autenticación exitosa → devuelve roles disponibles
    id_persona: int
    token_temporal: str          # JWT sin rol, solo para llegar al paso 2
    roles: List[RolResponse]

# ── Menú ──────────────────────────────────────────────────
class FuncionalidadMenu(BaseModel):
    id_funcionalidad: int
    nombre_corto: str
    nombre_funcionalidad: str
    ruta: str | None = None

class ModuloMenu(BaseModel):
    id_modulo: int
    nombre_corto: str
    nombre_modulo: str
    funcionalidades: List[FuncionalidadMenu]

# ── Response final ────────────────────────────────────────
class TokenFinalResponse(BaseModel):
    # Segundo paso: rol seleccionado → devuelve token definitivo + menú
    access_token: str
    token_type: str = "bearer"
    id_persona: int
    id_rol: int
    nombre_rol: str
    menu: List[ModuloMenu]