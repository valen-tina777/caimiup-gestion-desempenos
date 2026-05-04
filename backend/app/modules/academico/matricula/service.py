from sqlalchemy.orm import Session
from fastapi import HTTPException
from typing import Optional
from . import repository as repo
from .schemas import EstudianteCompleto, MatriculaGuardar, VincularAcudiente, PersonaGuardar


def anios_activos(db):
    return [dict(r) for r in repo.anios_activos(db)]


def listar_niveles(db):
    return [dict(r) for r in repo.listar_niveles(db)]


def listar_grados(db):
    return [dict(r) for r in repo.listar_grados(db)]


def buscar_personas(db, q):
    return repo.buscar_personas(db, q)


def obtener_persona(db, id_persona):
    p = repo.obtener_persona_completa(db, id_persona)
    if not p:
        raise HTTPException(404, "Persona no encontrada")
    return p


# ── Estudiante ────────────────────────────────────────────────────────────────

def guardar_estudiante(db: Session, body: EstudianteCompleto, id_persona: Optional[int] = None):
    data = body.model_dump()
    if id_persona:
        if repo.existe_documento(db, body.numero_documento_identidad, excluir_id=id_persona):
            raise HTTPException(400, "El número de documento ya existe")
    else:
        if repo.existe_documento(db, body.numero_documento_identidad):
            raise HTTPException(400, "El número de documento ya existe")
    nuevo_id = repo.guardar_estudiante(db, data, id_persona)
    return repo.obtener_persona_completa(db, nuevo_id)


# ── Matrícula ─────────────────────────────────────────────────────────────────

def obtener_matricula_estudiante(db: Session, id_estudiante: int, id_anio: int):
    return repo.obtener_matricula_por_estudiante_anio(db, id_estudiante, id_anio)


def guardar_matricula(db: Session, id_anio: int, id_estudiante: int,
                      body: MatriculaGuardar, id_matricula: Optional[int] = None):
    data = body.model_dump()
    if id_matricula:
        if not repo.obtener_matricula(db, id_matricula):
            raise HTTPException(404, "Matrícula no encontrada")
        repo.actualizar_matricula(db, id_matricula, data)
        return repo.obtener_matricula(db, id_matricula)
    else:
        existente = repo.obtener_matricula_por_estudiante_anio(db, id_estudiante, id_anio)
        if existente:
            raise HTTPException(400, "El estudiante ya tiene matrícula en este año escolar")
        nuevo_id = repo.crear_matricula(db, id_anio, id_estudiante, data)
        return repo.obtener_matricula(db, nuevo_id)


def eliminar_matricula(db: Session, id_matricula: int):
    if not repo.obtener_matricula(db, id_matricula):
        raise HTTPException(404, "Matrícula no encontrada")
    repo.eliminar_matricula(db, id_matricula)
    return {"mensaje": "Matrícula eliminada"}


# ── Acudientes ────────────────────────────────────────────────────────────────

def listar_acudientes(db: Session, id_matricula: int):
    return repo.listar_acudientes(db, id_matricula)


def vincular_acudiente(db: Session, id_matricula: int, body: VincularAcudiente):
    if repo.esta_vinculado_acudiente(db, id_matricula, body.id_persona):
        raise HTTPException(400, "Esta persona ya es acudiente de esta matrícula")
    repo.vincular_acudiente(db, id_matricula, body.id_persona,
                            body.parentesco, body.es_principal)
    return repo.listar_acudientes(db, id_matricula)


def actualizar_acudiente(db: Session, id_matricula: int, id_persona: int, body: VincularAcudiente):
    repo.actualizar_acudiente(db, id_matricula, id_persona, body.parentesco, body.es_principal)
    return repo.listar_acudientes(db, id_matricula)


def desvincular_acudiente(db: Session, id_matricula: int, id_persona: int):
    repo.desvincular_acudiente(db, id_matricula, id_persona)
    return {"mensaje": "Acudiente desvinculado"}


def buscar_acudientes(db: Session, q: str):
    return repo.buscar_personas(db, q)


def guardar_persona(db: Session, body: PersonaGuardar, id_persona: Optional[int] = None):
    data = body.model_dump()
    if id_persona:
        if repo.existe_documento(db, body.numero_documento_identidad, excluir_id=id_persona):
            raise HTTPException(400, "El número de documento ya existe")
    else:
        if repo.existe_documento(db, body.numero_documento_identidad):
            raise HTTPException(400, "El número de documento ya existe")
    nuevo_id = repo.guardar_persona(db, data, id_persona)
    p = repo.obtener_persona_completa(db, nuevo_id)
    return p
