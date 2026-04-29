from sqlalchemy.orm import Session
from fastapi import HTTPException
from typing import Optional
from . import repository as repo
from .schemas import AnioCrear, AnioActualizar, PeriodoCrear, PeriodoActualizar, VincularDocente, PersonaDocenteGuardar

CAMPOS_PERSONA  = ["tipo_documento_identidad","numero_documento_identidad","nombres","apellidos",
                   "fecha_nacimiento","estado_civil","telefono","email","tipo_sangre",
                   "pais_residencia","departamento_residencia","ciudad_residencia","direccion"]
CAMPOS_DOCENTE  = ["ultimo_titulo_profesional","actual_cargo","fecha_contratacion"]


def _separar(data: dict):
    return {k: data.get(k) for k in CAMPOS_PERSONA}, {k: data.get(k) for k in CAMPOS_DOCENTE}


# ── Año escolar ───────────────────────────────────────────────────────────────

def listar_anios(db, busqueda, pagina, por_pagina):
    total, datos = repo.listar_anios(db, busqueda, pagina, por_pagina)
    return {"total": total, "pagina": pagina, "por_pagina": por_pagina, "datos": datos}


def obtener_anio(db, id_anio):
    a = repo.obtener_anio(db, id_anio)
    if not a:
        raise HTTPException(404, "Año escolar no encontrado")
    return a


def crear_anio(db: Session, body: AnioCrear):
    if repo.existe_nombre_anio(db, body.nombre_anio):
        raise HTTPException(400, "Ya existe un año escolar con ese nombre")
    data = body.model_dump()
    return repo.obtener_anio(db, repo.crear_anio(db, data))


def actualizar_anio(db: Session, id_anio: int, body: AnioActualizar):
    if not repo.obtener_anio(db, id_anio):
        raise HTTPException(404, "Año escolar no encontrado")
    if repo.existe_nombre_anio(db, body.nombre_anio, excluir_id=id_anio):
        raise HTTPException(400, "Ya existe un año escolar con ese nombre")
    repo.actualizar_anio(db, id_anio, body.model_dump())
    return repo.obtener_anio(db, id_anio)


def eliminar_anio(db: Session, id_anio: int):
    if not repo.obtener_anio(db, id_anio):
        raise HTTPException(404, "Año escolar no encontrado")
    repo.eliminar_anio(db, id_anio)
    return {"mensaje": "Año escolar eliminado"}


def activar_anio(db: Session, id_anio: int):
    if not repo.obtener_anio(db, id_anio):
        raise HTTPException(404, "Año escolar no encontrado")
    repo.activar_anio(db, id_anio)
    return {"mensaje": "Año activado correctamente"}


# ── Periodos ──────────────────────────────────────────────────────────────────

def listar_periodos(db, id_anio):
    return repo.listar_periodos(db, id_anio)


def crear_periodo(db: Session, id_anio: int, body: PeriodoCrear):
    if not repo.obtener_anio(db, id_anio):
        raise HTTPException(404, "Año escolar no encontrado")
    if repo.existe_orden_periodo(db, id_anio, body.orden_periodo):
        raise HTTPException(400, f"Ya existe el período {body.orden_periodo} en este año")
    if body.fecha_fin <= body.fecha_inicio:
        raise HTTPException(400, "La fecha fin debe ser posterior a la fecha inicio")
    data = body.model_dump()
    return repo.obtener_periodo(db, repo.crear_periodo(db, id_anio, data))


def actualizar_periodo(db: Session, id_periodo: int, body: PeriodoActualizar):
    p = repo.obtener_periodo(db, id_periodo)
    if not p:
        raise HTTPException(404, "Período no encontrado")
    if body.fecha_fin <= body.fecha_inicio:
        raise HTTPException(400, "La fecha fin debe ser posterior a la fecha inicio")
    repo.actualizar_periodo(db, id_periodo, body.model_dump())
    return repo.obtener_periodo(db, id_periodo)


def eliminar_periodo(db: Session, id_periodo: int):
    if not repo.obtener_periodo(db, id_periodo):
        raise HTTPException(404, "Período no encontrado")
    repo.eliminar_periodo(db, id_periodo)
    return {"mensaje": "Período eliminado"}


# ── Docentes vinculados ───────────────────────────────────────────────────────

def listar_docentes_vinculados(db, id_anio):
    return repo.listar_docentes_vinculados(db, id_anio)


def vincular_docente(db: Session, id_anio: int, body: VincularDocente):
    if not repo.obtener_anio(db, id_anio):
        raise HTTPException(404, "Año escolar no encontrado")
    if repo.esta_vinculado(db, id_anio, body.id_persona):
        raise HTTPException(400, "Este docente ya está vinculado al año escolar")
    repo.vincular_docente(db, id_anio, body.id_persona, body.fecha_vinculacion)
    return {"mensaje": "Docente vinculado correctamente"}


def desvincular_docente(db: Session, id_anio: int, id_persona: int):
    repo.desvincular_docente(db, id_anio, id_persona)
    return {"mensaje": "Docente desvinculado"}


# ── Búsqueda / creación de persona-docente ────────────────────────────────────

def buscar_personas(db, q):
    return repo.buscar_personas(db, q)


def guardar_persona_docente(db: Session, body: PersonaDocenteGuardar, id_persona: Optional[int] = None):
    data = body.model_dump()
    persona_data, docente_data = _separar(data)

    if id_persona:
        if not repo.obtener_persona_completa(db, id_persona):
            raise HTTPException(404, "Persona no encontrada")
        if repo.existe_documento_persona(db, body.numero_documento_identidad, excluir_id=id_persona):
            raise HTTPException(400, "El número de documento ya existe")
        repo.actualizar_persona_docente(db, id_persona, persona_data, docente_data)
        return repo.obtener_persona_completa(db, id_persona)
    else:
        if repo.existe_documento_persona(db, body.numero_documento_identidad):
            raise HTTPException(400, "El número de documento ya existe")
        new_id = repo.crear_persona_docente(db, persona_data, docente_data)
        return repo.obtener_persona_completa(db, new_id)
