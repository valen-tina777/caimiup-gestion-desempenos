from sqlalchemy.orm import Session
from sqlalchemy import text
from typing import Optional


# ── Listar personas (LEFT JOIN docente) ───────────────────────────────────────

def listar_personas(
    db: Session,
    busqueda: Optional[str],
    solo_docentes: Optional[bool],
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
            p.email ILIKE :busqueda OR
            d.actual_cargo ILIKE :busqueda OR
            d.ultimo_titulo_profesional ILIKE :busqueda
        )""")
        params["busqueda"] = f"%{busqueda}%"

    if solo_docentes:
        filtros.append("d.id_persona IS NOT NULL")

    where = ("WHERE " + " AND ".join(filtros)) if filtros else ""

    sql_count = text(f"""
        SELECT COUNT(*)
        FROM persona p
        LEFT JOIN docente d ON d.id_persona = p.id_persona
        {where}
    """)
    total = db.execute(sql_count, params).scalar()

    params["limit"] = por_pagina
    params["offset"] = (pagina - 1) * por_pagina

    sql_lista = text(f"""
        SELECT
            p.id_persona,
            p.tipo_documento_identidad,
            p.numero_documento_identidad,
            p.nombres,
            p.apellidos,
            p.email,
            p.telefono,
            d.ultimo_titulo_profesional,
            d.actual_cargo,
            d.fecha_contratacion,
            CASE WHEN d.id_persona IS NOT NULL THEN true ELSE false END AS es_docente
        FROM persona p
        LEFT JOIN docente d ON d.id_persona = p.id_persona
        {where}
        ORDER BY p.apellidos, p.nombres
        LIMIT :limit OFFSET :offset
    """)
    rows = db.execute(sql_lista, params).mappings().all()
    return total, [dict(r) for r in rows]


# ── Obtener persona con datos docente ─────────────────────────────────────────

def obtener_persona(db: Session, id_persona: int):
    sql = text("""
        SELECT
            p.id_persona, p.tipo_documento_identidad, p.numero_documento_identidad,
            p.nombres, p.apellidos, p.fecha_nacimiento, p.estado_civil,
            p.pais_residencia, p.departamento_residencia, p.ciudad_residencia,
            p.direccion, p.telefono, p.email, p.tipo_sangre,
            d.ultimo_titulo_profesional, d.actual_cargo, d.fecha_contratacion,
            CASE WHEN d.id_persona IS NOT NULL THEN true ELSE false END AS es_docente
        FROM persona p
        LEFT JOIN docente d ON d.id_persona = p.id_persona
        WHERE p.id_persona = :id
    """)
    row = db.execute(sql, {"id": id_persona}).mappings().first()
    return dict(row) if row else None


# ── Verificar duplicados ──────────────────────────────────────────────────────

def existe_documento(db: Session, numero: str, excluir_id: Optional[int] = None):
    sql = text(
        "SELECT 1 FROM persona WHERE numero_documento_identidad = :num"
        + (" AND id_persona <> :eid" if excluir_id else "")
    )
    params = {"num": numero}
    if excluir_id:
        params["eid"] = excluir_id
    return db.execute(sql, params).first() is not None


def es_docente(db: Session, id_persona: int) -> bool:
    return db.execute(
        text("SELECT 1 FROM docente WHERE id_persona = :id"), {"id": id_persona}
    ).first() is not None


# ── Crear persona + docente ───────────────────────────────────────────────────

def crear_persona_y_docente(db: Session, persona_data: dict, docente_data: dict) -> int:
    sql_p = text("""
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
    """)
    id_persona = db.execute(sql_p, persona_data).scalar()
    _insertar_docente(db, id_persona, docente_data)
    db.commit()
    return id_persona


# ── Vincular persona existente como docente ───────────────────────────────────

def vincular_docente(db: Session, id_persona: int, docente_data: dict):
    _insertar_docente(db, id_persona, docente_data)
    db.commit()


def _insertar_docente(db: Session, id_persona: int, data: dict):
    db.execute(text("""
        INSERT INTO docente (id_persona, ultimo_titulo_profesional, actual_cargo, fecha_contratacion)
        VALUES (:id_persona, :ultimo_titulo_profesional, :actual_cargo, :fecha_contratacion)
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


# ── Actualizar datos docente ──────────────────────────────────────────────────

def actualizar_docente(db: Session, id_persona: int, data: dict):
    db.execute(text("""
        UPDATE docente SET
            ultimo_titulo_profesional = :ultimo_titulo_profesional,
            actual_cargo              = :actual_cargo,
            fecha_contratacion        = :fecha_contratacion
        WHERE id_persona = :id_persona
    """), {**data, "id_persona": id_persona})
    db.commit()


# ── Desvincular docente (elimina solo el registro docente, persona intacta) ───

def desvincular_docente(db: Session, id_persona: int):
    db.execute(text("DELETE FROM docente WHERE id_persona = :id"), {"id": id_persona})
    db.commit()
