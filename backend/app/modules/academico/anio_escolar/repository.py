from sqlalchemy.orm import Session
from sqlalchemy import text
from typing import Optional
from datetime import datetime, date


# ══════════════════════════════════════════════════════════════════════════════
# AÑO ESCOLAR
# ══════════════════════════════════════════════════════════════════════════════

def listar_anios(db: Session, busqueda: Optional[str], pagina: int, por_pagina: int):
    filtros = ["a.fecha_eliminacion IS NULL"]
    params: dict = {}

    if busqueda:
        filtros.append("(a.nombre_anio ILIKE :busqueda OR a.estado_anio ILIKE :busqueda)")
        params["busqueda"] = f"%{busqueda}%"

    where = "WHERE " + " AND ".join(filtros)

    total = db.execute(text(f"""
        SELECT COUNT(*) FROM anio_escolar a {where}
    """), params).scalar()

    params["limit"] = por_pagina
    params["offset"] = (pagina - 1) * por_pagina

    rows = db.execute(text(f"""
        SELECT
            a.id_anio_escolar, a.nombre_anio, a.estado_anio,
            a.fecha_inicio, a.fecha_fin,
            (SELECT COUNT(*) FROM periodo p
             WHERE p.id_anio_escolar = a.id_anio_escolar
               AND p.fecha_eliminacion IS NULL) AS total_periodos,
            (SELECT COUNT(*) FROM vinculacion_docente vd
             WHERE vd.id_anio_escolar = a.id_anio_escolar) AS total_docentes
        FROM anio_escolar a
        {where}
        ORDER BY a.id_anio_escolar DESC
        LIMIT :limit OFFSET :offset
    """), params).mappings().all()

    return total, [dict(r) for r in rows]


def obtener_anio(db: Session, id_anio: int):
    row = db.execute(text("""
        SELECT id_anio_escolar, nombre_anio, estado_anio, fecha_inicio, fecha_fin
        FROM anio_escolar
        WHERE id_anio_escolar = :id AND fecha_eliminacion IS NULL
    """), {"id": id_anio}).mappings().first()
    return dict(row) if row else None


def existe_nombre_anio(db: Session, nombre: str, excluir_id: Optional[int] = None) -> bool:
    extra = " AND id_anio_escolar <> :eid" if excluir_id else ""
    params = {"nombre": nombre}
    if excluir_id:
        params["eid"] = excluir_id
    return db.execute(text(f"""
        SELECT 1 FROM anio_escolar
        WHERE nombre_anio = :nombre AND fecha_eliminacion IS NULL{extra}
    """), params).first() is not None


def crear_anio(db: Session, data: dict) -> int:
    id_a = db.execute(text("""
        INSERT INTO anio_escolar (nombre_anio, estado_anio, fecha_inicio, fecha_fin)
        VALUES (:nombre_anio, :estado_anio, :fecha_inicio, :fecha_fin)
        RETURNING id_anio_escolar
    """), data).scalar()
    db.commit()
    return id_a


def actualizar_anio(db: Session, id_anio: int, data: dict):
    db.execute(text("""
        UPDATE anio_escolar SET
            nombre_anio  = :nombre_anio,
            estado_anio  = :estado_anio,
            fecha_inicio = :fecha_inicio,
            fecha_fin    = :fecha_fin
        WHERE id_anio_escolar = :id
    """), {**data, "id": id_anio})
    db.commit()


def eliminar_anio(db: Session, id_anio: int):
    db.execute(text("""
        UPDATE anio_escolar SET fecha_eliminacion = :now WHERE id_anio_escolar = :id
    """), {"now": datetime.now(), "id": id_anio})
    db.commit()


def activar_anio(db: Session, id_anio: int):
    """Pone todos en Planeado/Cerrado y activa solo el indicado."""
    db.execute(text("""
        UPDATE anio_escolar SET estado_anio = 'Planeado'
        WHERE estado_anio = 'Activo' AND fecha_eliminacion IS NULL
    """))
    db.execute(text("""
        UPDATE anio_escolar SET estado_anio = 'Activo'
        WHERE id_anio_escolar = :id
    """), {"id": id_anio})
    db.commit()


# ══════════════════════════════════════════════════════════════════════════════
# PERIODOS
# ══════════════════════════════════════════════════════════════════════════════

def listar_periodos(db: Session, id_anio: int):
    rows = db.execute(text("""
        SELECT id_periodo, orden_periodo, fecha_inicio, fecha_fin
        FROM periodo
        WHERE id_anio_escolar = :id AND fecha_eliminacion IS NULL
        ORDER BY orden_periodo
    """), {"id": id_anio}).mappings().all()
    return [dict(r) for r in rows]


def existe_orden_periodo(db: Session, id_anio: int, orden: int, excluir_id: Optional[int] = None) -> bool:
    extra = " AND id_periodo <> :eid" if excluir_id else ""
    params = {"id_anio": id_anio, "orden": orden}
    if excluir_id:
        params["eid"] = excluir_id
    return db.execute(text(f"""
        SELECT 1 FROM periodo
        WHERE id_anio_escolar = :id_anio AND orden_periodo = :orden
          AND fecha_eliminacion IS NULL{extra}
    """), params).first() is not None


def obtener_periodo(db: Session, id_periodo: int):
    row = db.execute(text("""
        SELECT id_periodo, id_anio_escolar, orden_periodo, fecha_inicio, fecha_fin
        FROM periodo WHERE id_periodo = :id AND fecha_eliminacion IS NULL
    """), {"id": id_periodo}).mappings().first()
    return dict(row) if row else None


def crear_periodo(db: Session, id_anio: int, data: dict) -> int:
    id_p = db.execute(text("""
        INSERT INTO periodo (id_anio_escolar, orden_periodo, fecha_inicio, fecha_fin)
        VALUES (:id_anio, :orden_periodo, :fecha_inicio, :fecha_fin)
        RETURNING id_periodo
    """), {"id_anio": id_anio, **data}).scalar()
    db.commit()
    return id_p


def actualizar_periodo(db: Session, id_periodo: int, data: dict):
    db.execute(text("""
        UPDATE periodo SET fecha_inicio = :fecha_inicio, fecha_fin = :fecha_fin
        WHERE id_periodo = :id
    """), {**data, "id": id_periodo})
    db.commit()


def eliminar_periodo(db: Session, id_periodo: int):
    db.execute(text("""
        UPDATE periodo SET fecha_eliminacion = :now WHERE id_periodo = :id
    """), {"now": datetime.now(), "id": id_periodo})
    db.commit()


# ══════════════════════════════════════════════════════════════════════════════
# DOCENTES VINCULADOS
# ══════════════════════════════════════════════════════════════════════════════

def listar_docentes_vinculados(db: Session, id_anio: int):
    rows = db.execute(text("""
        SELECT
            p.id_persona, p.numero_documento_identidad,
            p.nombres, p.apellidos, p.email, p.telefono,
            d.actual_cargo, d.ultimo_titulo_profesional,
            vd.fecha_vinculacion
        FROM vinculacion_docente vd
        JOIN persona p ON p.id_persona = vd.id_persona
        LEFT JOIN docente d ON d.id_persona = vd.id_persona
        WHERE vd.id_anio_escolar = :id
        ORDER BY p.apellidos, p.nombres
    """), {"id": id_anio}).mappings().all()
    return [dict(r) for r in rows]


def esta_vinculado(db: Session, id_anio: int, id_persona: int) -> bool:
    return db.execute(text("""
        SELECT 1 FROM vinculacion_docente
        WHERE id_anio_escolar = :id_anio AND id_persona = :id_persona
    """), {"id_anio": id_anio, "id_persona": id_persona}).first() is not None


def vincular_docente(db: Session, id_anio: int, id_persona: int, fecha_vinculacion):
    db.execute(text("""
        INSERT INTO vinculacion_docente (id_anio_escolar, id_persona, fecha_vinculacion)
        VALUES (:id_anio, :id_persona, :fecha)
        ON CONFLICT DO NOTHING
    """), {"id_anio": id_anio, "id_persona": id_persona, "fecha": fecha_vinculacion})
    db.commit()


def desvincular_docente(db: Session, id_anio: int, id_persona: int):
    db.execute(text("""
        DELETE FROM vinculacion_docente
        WHERE id_anio_escolar = :id_anio AND id_persona = :id_persona
    """), {"id_anio": id_anio, "id_persona": id_persona})
    db.commit()


# ══════════════════════════════════════════════════════════════════════════════
# BÚSQUEDA DE PERSONAS / DOCENTES
# ══════════════════════════════════════════════════════════════════════════════

def buscar_personas(db: Session, q: str):
    rows = db.execute(text("""
        SELECT
            p.id_persona, p.numero_documento_identidad,
            p.nombres, p.apellidos, p.email, p.telefono,
            CASE WHEN d.id_persona IS NOT NULL THEN true ELSE false END AS es_docente,
            d.actual_cargo, d.ultimo_titulo_profesional
        FROM persona p
        LEFT JOIN docente d ON d.id_persona = p.id_persona
        WHERE (
            p.numero_documento_identidad ILIKE :q OR
            p.nombres ILIKE :q OR
            p.apellidos ILIKE :q OR
            p.email ILIKE :q
        )
        ORDER BY p.apellidos, p.nombres
        LIMIT 20
    """), {"q": f"%{q}%"}).mappings().all()
    return [dict(r) for r in rows]


def obtener_persona_completa(db: Session, id_persona: int):
    row = db.execute(text("""
        SELECT
            p.id_persona, p.tipo_documento_identidad, p.numero_documento_identidad,
            p.nombres, p.apellidos, p.fecha_nacimiento, p.estado_civil,
            p.telefono, p.email, p.tipo_sangre,
            p.pais_residencia, p.departamento_residencia, p.ciudad_residencia, p.direccion,
            CASE WHEN d.id_persona IS NOT NULL THEN true ELSE false END AS es_docente,
            d.actual_cargo, d.ultimo_titulo_profesional, d.fecha_contratacion
        FROM persona p
        LEFT JOIN docente d ON d.id_persona = p.id_persona
        WHERE p.id_persona = :id
    """), {"id": id_persona}).mappings().first()
    return dict(row) if row else None


def existe_documento_persona(db: Session, numero: str, excluir_id: Optional[int] = None) -> bool:
    extra = " AND id_persona <> :eid" if excluir_id else ""
    params = {"num": numero}
    if excluir_id:
        params["eid"] = excluir_id
    return db.execute(text(
        f"SELECT 1 FROM persona WHERE numero_documento_identidad = :num{extra}"
    ), params).first() is not None


def crear_persona_docente(db: Session, persona_data: dict, docente_data: dict) -> int:
    id_p = db.execute(text("""
        INSERT INTO persona (
            tipo_documento_identidad, numero_documento_identidad,
            nombres, apellidos, fecha_nacimiento, estado_civil,
            telefono, email, tipo_sangre,
            pais_residencia, departamento_residencia, ciudad_residencia, direccion
        ) VALUES (
            :tipo_documento_identidad, :numero_documento_identidad,
            :nombres, :apellidos, :fecha_nacimiento, :estado_civil,
            :telefono, :email, :tipo_sangre,
            :pais_residencia, :departamento_residencia, :ciudad_residencia, :direccion
        ) RETURNING id_persona
    """), persona_data).scalar()
    _upsert_docente(db, id_p, docente_data)
    db.commit()
    return id_p


def actualizar_persona_docente(db: Session, id_persona: int, persona_data: dict, docente_data: dict):
    db.execute(text("""
        UPDATE persona SET
            tipo_documento_identidad   = :tipo_documento_identidad,
            numero_documento_identidad = :numero_documento_identidad,
            nombres = :nombres, apellidos = :apellidos,
            fecha_nacimiento = :fecha_nacimiento, estado_civil = :estado_civil,
            telefono = :telefono, email = :email, tipo_sangre = :tipo_sangre,
            pais_residencia = :pais_residencia,
            departamento_residencia = :departamento_residencia,
            ciudad_residencia = :ciudad_residencia, direccion = :direccion
        WHERE id_persona = :id
    """), {**persona_data, "id": id_persona})
    _upsert_docente(db, id_persona, docente_data)
    db.commit()


def _upsert_docente(db: Session, id_persona: int, data: dict):
    db.execute(text("""
        INSERT INTO docente (id_persona, ultimo_titulo_profesional, actual_cargo, fecha_contratacion)
        VALUES (:id, :ultimo_titulo_profesional, :actual_cargo, :fecha_contratacion)
        ON CONFLICT (id_persona) DO UPDATE SET
            ultimo_titulo_profesional = EXCLUDED.ultimo_titulo_profesional,
            actual_cargo              = EXCLUDED.actual_cargo,
            fecha_contratacion        = EXCLUDED.fecha_contratacion
    """), {"id": id_persona, **data})
