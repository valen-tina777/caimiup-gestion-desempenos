from sqlalchemy.orm import Session
from fastapi import HTTPException

from . import repository as repo
from .schemas import DocenteCrear, DocenteActualizar, VincularDocente

CAMPOS_PERSONA = [
    "tipo_documento_identidad", "numero_documento_identidad",
    "nombres", "apellidos", "fecha_nacimiento", "estado_civil",
    "pais_residencia", "departamento_residencia", "ciudad_residencia",
    "direccion", "telefono", "email", "tipo_sangre",
]
CAMPOS_DOCENTE = ["ultimo_titulo_profesional", "actual_cargo", "fecha_contratacion"]


def _separar(data: dict):
    persona  = {k: data[k] for k in CAMPOS_PERSONA if k in data}
    docente  = {k: data.get(k) for k in CAMPOS_DOCENTE}
    return persona, docente


# ── Listar ────────────────────────────────────────────────────────────────────

def listar_personas(db, busqueda, solo_docentes, pagina, por_pagina):
    total, datos = repo.listar_personas(db, busqueda, solo_docentes, pagina, por_pagina)
    return {"total": total, "pagina": pagina, "por_pagina": por_pagina, "datos": datos}


# ── Detalle ───────────────────────────────────────────────────────────────────

def obtener_persona(db: Session, id_persona: int):
    p = repo.obtener_persona(db, id_persona)
    if not p:
        raise HTTPException(status_code=404, detail="Persona no encontrada")
    return p


# ── Crear persona nueva + vincularla como docente ─────────────────────────────

def crear_docente(db: Session, body: DocenteCrear):
    if repo.existe_documento(db, body.numero_documento_identidad):
        raise HTTPException(status_code=400, detail="El número de documento ya existe")
    persona_data, docente_data = _separar(body.model_dump())
    id_persona = repo.crear_persona_y_docente(db, persona_data, docente_data)
    return repo.obtener_persona(db, id_persona)


# ── Vincular persona existente como docente ───────────────────────────────────

def vincular_docente(db: Session, id_persona: int, body: VincularDocente):
    if not repo.obtener_persona(db, id_persona):
        raise HTTPException(status_code=404, detail="Persona no encontrada")
    if repo.es_docente(db, id_persona):
        raise HTTPException(status_code=400, detail="Esta persona ya está registrada como docente")
    docente_data = {k: v for k, v in body.model_dump().items() if k in CAMPOS_DOCENTE}
    repo.vincular_docente(db, id_persona, docente_data)
    return repo.obtener_persona(db, id_persona)


# ── Actualizar ────────────────────────────────────────────────────────────────

def actualizar_docente(db: Session, id_persona: int, body: DocenteActualizar):
    if not repo.obtener_persona(db, id_persona):
        raise HTTPException(status_code=404, detail="Persona no encontrada")
    if repo.existe_documento(db, body.numero_documento_identidad, excluir_id=id_persona):
        raise HTTPException(status_code=400, detail="El número de documento ya existe")
    persona_data, docente_data = _separar(body.model_dump())
    repo.actualizar_persona(db, id_persona, persona_data)
    if repo.es_docente(db, id_persona):
        repo.actualizar_docente(db, id_persona, docente_data)
    return repo.obtener_persona(db, id_persona)


# ── Desvincular ───────────────────────────────────────────────────────────────

def desvincular_docente(db: Session, id_persona: int):
    if not repo.obtener_persona(db, id_persona):
        raise HTTPException(status_code=404, detail="Persona no encontrada")
    if not repo.es_docente(db, id_persona):
        raise HTTPException(status_code=400, detail="Esta persona no es docente")
    repo.desvincular_docente(db, id_persona)
    return {"mensaje": "Docente desvinculado correctamente. La persona sigue registrada."}
