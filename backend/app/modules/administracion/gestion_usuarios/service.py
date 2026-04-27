from sqlalchemy.orm import Session
from fastapi import HTTPException
from typing import Optional
# from passlib.context import CryptContext  # Descomentar cuando se active encriptación

from . import repository as repo
from .schemas import PersonaYUsuarioCrear, PersonaActualizar, CrearAcceso, PersonaCrear

# ── Encriptación (desactivada por ahora) ──────────────────────────────────────
# pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
# def _hash(password: str) -> str:
#     return pwd_context.hash(password)

def _hash(password: str) -> str:
    return password  # Texto plano — reemplazar por la función de arriba cuando se active


# ── Listar personas ───────────────────────────────────────────────────────────

def listar_personas(db, busqueda, estado, pagina, por_pagina):
    total, datos = repo.listar_personas(db, busqueda, estado, pagina, por_pagina)
    return {"total": total, "pagina": pagina, "por_pagina": por_pagina, "datos": datos}


# ── Detalle ───────────────────────────────────────────────────────────────────

def obtener_persona(db: Session, id_persona: int):
    p = repo.obtener_persona(db, id_persona)
    if not p:
        raise HTTPException(status_code=404, detail="Persona no encontrada")
    return p


# ── Crear solo persona ────────────────────────────────────────────────────────

def crear_persona(db: Session, body: PersonaCrear):
    if repo.existe_documento(db, body.numero_documento_identidad):
        raise HTTPException(status_code=400, detail="El número de documento ya existe")
    data = body.model_dump()
    id_persona = repo.crear_persona(db, data)
    return repo.obtener_persona(db, id_persona)


# ── Crear persona + usuario ───────────────────────────────────────────────────

def crear_persona_y_usuario(db: Session, body: PersonaYUsuarioCrear):
    if repo.existe_documento(db, body.numero_documento_identidad):
        raise HTTPException(status_code=400, detail="El número de documento ya existe")
    if repo.existe_login(db, body.login):
        raise HTTPException(status_code=400, detail="El login ya está en uso")
    data = body.model_dump()
    password = data.pop("password")
    id_persona = repo.crear_persona_y_usuario(db, data, _hash(password))
    return repo.obtener_persona(db, id_persona)


# ── Crear acceso para persona existente ──────────────────────────────────────

def crear_acceso(db: Session, id_persona: int, body: CrearAcceso):
    if not repo.obtener_persona(db, id_persona):
        raise HTTPException(status_code=404, detail="Persona no encontrada")
    if repo.tiene_usuario(db, id_persona):
        raise HTTPException(status_code=400, detail="Esta persona ya tiene acceso al sistema")
    if repo.existe_login(db, body.login):
        raise HTTPException(status_code=400, detail="El login ya está en uso")
    repo.crear_usuario_para_persona(
        db, id_persona, body.login, _hash(body.password), body.estado
    )
    return repo.obtener_persona(db, id_persona)


# ── Actualizar persona (y opcionalmente su usuario) ───────────────────────────

def actualizar_persona(db: Session, id_persona: int, body: PersonaActualizar):
    if not repo.obtener_persona(db, id_persona):
        raise HTTPException(status_code=404, detail="Persona no encontrada")
    if repo.existe_documento(db, body.numero_documento_identidad, excluir_id=id_persona):
        raise HTTPException(status_code=400, detail="El número de documento ya existe")

    data = body.model_dump()
    login    = data.pop("login", None)
    password = data.pop("password", None)
    estado   = data.pop("estado", "Activo")

    repo.actualizar_persona(db, id_persona, data)

    if login and repo.tiene_usuario(db, id_persona):
        if repo.existe_login(db, login, excluir_id=id_persona):
            raise HTTPException(status_code=400, detail="El login ya está en uso")
        repo.actualizar_usuario(db, id_persona, login, estado,
                                _hash(password) if password else None)

    return repo.obtener_persona(db, id_persona)


# ── Eliminar acceso ───────────────────────────────────────────────────────────

def eliminar_usuario(db: Session, id_persona: int):
    if not repo.obtener_persona(db, id_persona):
        raise HTTPException(status_code=404, detail="Persona no encontrada")
    if not repo.tiene_usuario(db, id_persona):
        raise HTTPException(status_code=400, detail="Esta persona no tiene acceso al sistema")
    repo.eliminar_usuario(db, id_persona)
    return {"mensaje": "Acceso eliminado correctamente"}


# ── Roles ─────────────────────────────────────────────────────────────────────

def listar_roles(db: Session):
    return list(repo.listar_todos_roles(db))


def asignar_rol(db: Session, id_persona: int, id_rol: int):
    if not repo.tiene_usuario(db, id_persona):
        raise HTTPException(status_code=400,
                            detail="La persona no tiene acceso al sistema. Crea el acceso primero.")
    repo.asignar_rol(db, id_persona, id_rol)
    return {"mensaje": "Rol asignado correctamente"}


def quitar_rol(db: Session, id_persona: int, id_rol: int):
    repo.quitar_rol(db, id_persona, id_rol)
    return {"mensaje": "Rol removido correctamente"}