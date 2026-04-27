from sqlalchemy.orm import Session
from fastapi import HTTPException

from . import repository as repo
from .schemas import EstudianteCrear, EstudianteActualizar, VincularEstudiante

CAMPOS_PERSONA = [
    "tipo_documento_identidad", "numero_documento_identidad",
    "nombres", "apellidos", "fecha_nacimiento", "estado_civil",
    "pais_residencia", "departamento_residencia", "ciudad_residencia",
    "direccion", "telefono", "email", "tipo_sangre",
]
CAMPOS_ESTUDIANTE = [
    "fecha_ingreso", "apoyo_pedagogico_adicional", "tipo_apoyo_pedagogico",
    "discapacidad", "tipo_discapacidad", "alergias", "observaciones_medicas",
]


def _separar(data: dict):
    persona    = {k: data[k] for k in CAMPOS_PERSONA if k in data}
    estudiante = {k: data.get(k) for k in CAMPOS_ESTUDIANTE}
    return persona, estudiante


# ── Listar ────────────────────────────────────────────────────────────────────

def listar_personas(db, busqueda, solo_estudiantes, pagina, por_pagina):
    total, datos = repo.listar_personas(db, busqueda, solo_estudiantes, pagina, por_pagina)
    return {"total": total, "pagina": pagina, "por_pagina": por_pagina, "datos": datos}


# ── Detalle ───────────────────────────────────────────────────────────────────

def obtener_persona(db: Session, id_persona: int):
    p = repo.obtener_persona(db, id_persona)
    if not p:
        raise HTTPException(status_code=404, detail="Persona no encontrada")
    return p


# ── Crear persona + estudiante ────────────────────────────────────────────────

def crear_estudiante(db: Session, body: EstudianteCrear):
    if repo.existe_documento(db, body.numero_documento_identidad):
        raise HTTPException(status_code=400, detail="El número de documento ya existe")
    persona_data, est_data = _separar(body.model_dump())
    id_persona = repo.crear_persona_y_estudiante(db, persona_data, est_data)
    return repo.obtener_persona(db, id_persona)


# ── Vincular persona existente ────────────────────────────────────────────────

def vincular_estudiante(db: Session, id_persona: int, body: VincularEstudiante):
    if not repo.obtener_persona(db, id_persona):
        raise HTTPException(status_code=404, detail="Persona no encontrada")
    if repo.es_estudiante(db, id_persona):
        raise HTTPException(status_code=400, detail="Esta persona ya está registrada como estudiante")
    est_data = {k: v for k, v in body.model_dump().items() if k in CAMPOS_ESTUDIANTE}
    repo.vincular_estudiante(db, id_persona, est_data)
    return repo.obtener_persona(db, id_persona)


# ── Actualizar ────────────────────────────────────────────────────────────────

def actualizar_estudiante(db: Session, id_persona: int, body: EstudianteActualizar):
    if not repo.obtener_persona(db, id_persona):
        raise HTTPException(status_code=404, detail="Persona no encontrada")
    if repo.existe_documento(db, body.numero_documento_identidad, excluir_id=id_persona):
        raise HTTPException(status_code=400, detail="El número de documento ya existe")
    persona_data, est_data = _separar(body.model_dump())
    repo.actualizar_persona(db, id_persona, persona_data)
    if repo.es_estudiante(db, id_persona):
        repo.actualizar_estudiante(db, id_persona, est_data)
    return repo.obtener_persona(db, id_persona)


# ── Desvincular ───────────────────────────────────────────────────────────────

def desvincular_estudiante(db: Session, id_persona: int):
    if not repo.obtener_persona(db, id_persona):
        raise HTTPException(status_code=404, detail="Persona no encontrada")
    if not repo.es_estudiante(db, id_persona):
        raise HTTPException(status_code=400, detail="Esta persona no es estudiante")
    repo.desvincular_estudiante(db, id_persona)
    return {"mensaje": "Estudiante desvinculado correctamente. La persona sigue registrada."}
