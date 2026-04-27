from sqlalchemy.orm import Session
from sqlalchemy import text
from typing import Optional


# ── Listar personas (LEFT JOIN estudiante) ────────────────────────────────────

def listar_personas(
    db: Session,
    busqueda: Optional[str],
    solo_estudiantes: Optional[bool],
    pagina: int,
    por_pagina: int,
):
    filtros = []
    params: dict = {}

    if busqueda:
        filtros.append("""(
            p.nombres ILIKE :busqueda OR
            p.apellidos ILIKE :busqueda OR
            p.numero_documento_identidad ILIKE :busqueda OR
            p.email ILIKE :busqueda
        )""")
        params["busqueda"] = f"%{busqueda}%"

    if solo_estudiantes:
        filtros.append("e.id_persona IS NOT NULL")

    where = ("WHERE " + " AND ".join(filtros)) if filtros else ""

    total = db.execute(text(f"""
        SELECT COUNT(*)
        FROM persona p
        LEFT JOIN estudiante e ON e.id_persona = p.id_persona
        {where}
    """), params).scalar()

    params["limit"] = por_pagina
    params["offset"] = (pagina - 1) * por_pagina

    rows = db.execute(text(f"""
        SELECT
            p.id_persona,
            p.tipo_documento_identidad,
            p.numero_documento_identidad,
            p.nombres,
            p.apellidos,
            p.email,
            p.telefono,
            e.fecha_ingreso,
            e.apoyo_pedagogico_adicional,
            e.tipo_apoyo_pedagogico,
            e.discapacidad,
            e.tipo_discapacidad,
            e.alergias,
            e.observaciones_medicas,
            CASE WHEN e.id_persona IS NOT NULL THEN true ELSE false END AS es_estudiante
        FROM persona p
        LEFT JOIN estudiante e ON e.id_persona = p.id_persona
        {where}
        ORDER BY p.apellidos, p.nombres
        LIMIT :limit OFFSET :offset
    """), params).mappings().all()

    return total, [dict(r) for r in rows]


# ── Obtener persona con datos estudiante ──────────────────────────────────────

def obtener_persona(db: Session, id_persona: int):
    row = db.execute(text("""
        SELECT
            p.id_persona, p.tipo_documento_identidad, p.numero_documento_identidad,
            p.nombres, p.apellidos, p.fecha_nacimiento, p.estado_civil,
            p.pais_residencia, p.departamento_residencia, p.ciudad_residencia,
            p.direccion, p.telefono, p.email, p.tipo_sangre,
            e.fecha_ingreso,
            e.apoyo_pedagogico_adicional,
            e.tipo_apoyo_pedagogico,
            e.discapacidad,
            e.tipo_discapacidad,
            e.alergias,
            e.observaciones_medicas,
            CASE WHEN e.id_persona IS NOT NULL THEN true ELSE false END AS es_estudiante
        FROM persona p
        LEFT JOIN estudiante e ON e.id_persona = p.id_persona
        WHERE p.id_persona = :id
    """), {"id": id_persona}).mappings().first()
    return dict(row) if row else None


# ── Verificar duplicados ──────────────────────────────────────────────────────

def existe_documento(db: Session, numero: str, excluir_id: Optional[int] = None):
    params = {"num": numero}
    extra = " AND id_persona <> :eid" if excluir_id else ""
    if excluir_id:
        params["eid"] = excluir_id
    return db.execute(
        text(f"SELECT 1 FROM persona WHERE numero_documento_identidad = :num{extra}"), params
    ).first() is not None


def es_estudiante(db: Session, id_persona: int) -> bool:
    return db.execute(
        text("SELECT 1 FROM estudiante WHERE id_persona = :id"), {"id": id_persona}
    ).first() is not None


# ── Crear persona + estudiante ────────────────────────────────────────────────

def crear_persona_y_estudiante(db: Session, persona_data: dict, est_data: dict) -> int:
    id_persona = db.execute(text("""
        INSERT INTO persona (
            tipo_documento_identidad, numero_documento_identidad,
            nombres, apellidos, fecha_nacimiento, estado_civil,
            pais_residencia, departamento_residencia, ciudad_residencia,
            direccion, telefono, email, tipo_sangre
        ) VALUES (
            :tipo_documento_identidad, :numero_documento_identidad,
            :nombres, :apellidos, :fecha_nacimiento, :estado_civil,
            :pais_residencia, :departamento_residencia, :ciudad_residencia,
            :direccion, :telefono, :email, :tipo_sangre
        ) RETURNING id_persona
    """), persona_data).scalar()
    _insertar_estudiante(db, id_persona, est_data)
    db.commit()
    return id_persona


# ── Vincular persona existente como estudiante ────────────────────────────────

def vincular_estudiante(db: Session, id_persona: int, est_data: dict):
    _insertar_estudiante(db, id_persona, est_data)
    db.commit()


def _insertar_estudiante(db: Session, id_persona: int, data: dict):
    db.execute(text("""
        INSERT INTO estudiante (
            id_persona, fecha_ingreso,
            apoyo_pedagogico_adicional, tipo_apoyo_pedagogico,
            discapacidad, tipo_discapacidad,
            alergias, observaciones_medicas
        ) VALUES (
            :id_persona, :fecha_ingreso,
            :apoyo_pedagogico_adicional, :tipo_apoyo_pedagogico,
            :discapacidad, :tipo_discapacidad,
            :alergias, :observaciones_medicas
        )
    """), {"id_persona": id_persona, **data})


# ── Actualizar persona ────────────────────────────────────────────────────────

def actualizar_persona(db: Session, id_persona: int, data: dict):
    db.execute(text("""
        UPDATE persona SET
            tipo_documento_identidad   = :tipo_documento_identidad,
            numero_documento_identidad = :numero_documento_identidad,
            nombres              = :nombres,
            apellidos            = :apellidos,
            fecha_nacimiento     = :fecha_nacimiento,
            estado_civil         = :estado_civil,
            pais_residencia      = :pais_residencia,
            departamento_residencia = :departamento_residencia,
            ciudad_residencia    = :ciudad_residencia,
            direccion            = :direccion,
            telefono             = :telefono,
            email                = :email,
            tipo_sangre          = :tipo_sangre
        WHERE id_persona = :id_persona
    """), {**data, "id_persona": id_persona})
    db.commit()


# ── Actualizar estudiante ─────────────────────────────────────────────────────

def actualizar_estudiante(db: Session, id_persona: int, data: dict):
    db.execute(text("""
        UPDATE estudiante SET
            fecha_ingreso                = :fecha_ingreso,
            apoyo_pedagogico_adicional   = :apoyo_pedagogico_adicional,
            tipo_apoyo_pedagogico        = :tipo_apoyo_pedagogico,
            discapacidad                 = :discapacidad,
            tipo_discapacidad            = :tipo_discapacidad,
            alergias                     = :alergias,
            observaciones_medicas        = :observaciones_medicas
        WHERE id_persona = :id_persona
    """), {**data, "id_persona": id_persona})
    db.commit()


# ── Desvincular estudiante ────────────────────────────────────────────────────

def desvincular_estudiante(db: Session, id_persona: int):
    db.execute(text("DELETE FROM estudiante WHERE id_persona = :id"), {"id": id_persona})
    db.commit()
