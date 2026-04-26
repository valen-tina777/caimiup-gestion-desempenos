from sqlalchemy.orm import Session
from fastapi import HTTPException
from typing import Optional
from passlib.context import CryptContext

from . import repository as repo
from .schemas import UsuarioCrear, UsuarioActualizar

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def _hash(password: str) -> str:
    return pwd_context.hash(password)


# ── Listar ────────────────────────────────────────────────────────────────────

def listar_usuarios(
    db: Session,
    busqueda: Optional[str],
    estado: Optional[str],
    pagina: int,
    por_pagina: int,
):
    total, datos = repo.listar_usuarios(db, busqueda, estado, pagina, por_pagina)
    return {
        "total": total,
        "pagina": pagina,
        "por_pagina": por_pagina,
        "datos": datos,
    }


# ── Detalle ───────────────────────────────────────────────────────────────────

def obtener_usuario(db: Session, id_persona: int):
    u = repo.obtener_usuario(db, id_persona)
    if not u:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    return u


# ── Crear ─────────────────────────────────────────────────────────────────────

def crear_usuario(db: Session, body: UsuarioCrear):
    if repo.existe_documento(db, body.numero_documento_identidad):
        raise HTTPException(status_code=400, detail="El número de documento ya existe")
    if repo.existe_login(db, body.login):
        raise HTTPException(status_code=400, detail="El login ya está en uso")

    data = body.model_dump()
    password = data.pop("password")
    id_persona = repo.crear_usuario(db, data, _hash(password))
    return repo.obtener_usuario(db, id_persona)


# ── Actualizar ────────────────────────────────────────────────────────────────

def actualizar_usuario(db: Session, id_persona: int, body: UsuarioActualizar):
    repo.obtener_usuario(db, id_persona) or (_ for _ in ()).throw(
        HTTPException(status_code=404, detail="Usuario no encontrado")
    )
    if repo.existe_documento(db, body.numero_documento_identidad, excluir_id=id_persona):
        raise HTTPException(status_code=400, detail="El número de documento ya existe")
    if repo.existe_login(db, body.login, excluir_id=id_persona):
        raise HTTPException(status_code=400, detail="El login ya está en uso")

    data = body.model_dump()
    password = data.pop("password", None)
    hashed = _hash(password) if password else None
    repo.actualizar_usuario(db, id_persona, data, hashed)
    return repo.obtener_usuario(db, id_persona)


# ── Eliminar ──────────────────────────────────────────────────────────────────

def eliminar_usuario(db: Session, id_persona: int):
    u = repo.obtener_usuario(db, id_persona)
    if not u:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    repo.eliminar_usuario(db, id_persona)
    return {"mensaje": "Usuario eliminado correctamente"}


# ── Roles ─────────────────────────────────────────────────────────────────────

def listar_roles(db: Session):
    return list(repo.listar_todos_roles(db))


def asignar_rol(db: Session, id_persona: int, id_rol: int):
    repo.obtener_usuario(db, id_persona) or (_ for _ in ()).throw(
        HTTPException(status_code=404, detail="Usuario no encontrado")
    )
    repo.asignar_rol(db, id_persona, id_rol)
    return {"mensaje": "Rol asignado correctamente"}


def quitar_rol(db: Session, id_persona: int, id_rol: int):
    repo.obtener_usuario(db, id_persona) or (_ for _ in ()).throw(
        HTTPException(status_code=404, detail="Usuario no encontrado")
    )
    repo.quitar_rol(db, id_persona, id_rol)
    return {"mensaje": "Rol removido correctamente"}
