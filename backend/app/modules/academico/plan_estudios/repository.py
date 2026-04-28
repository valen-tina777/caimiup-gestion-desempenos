from sqlalchemy.orm import Session
from sqlalchemy import text
from typing import Optional
from datetime import datetime


# ── Niveles y Grados ──────────────────────────────────────────────────────────

def listar_niveles(db: Session):
    return db.execute(text(
        "SELECT id_nivel, nombre_nivel FROM nivel ORDER BY id_nivel"
    )).mappings().all()


def listar_grados(db: Session, id_nivel: int):
    return db.execute(text(
        "SELECT id_grado, nombre_grado FROM grado WHERE id_nivel = :id ORDER BY id_grado"
    ), {"id": id_nivel}).mappings().all()


# ── Plan de estudios (áreas + asignaturas + desempeños) ───────────────────────

def obtener_plan(db: Session, id_grado: int):
    """Devuelve áreas activas con sus asignaturas activas y desempeños activos."""

    areas = db.execute(text("""
        SELECT id_area, nombre_area, descripcion_area
        FROM area
        WHERE id_grado = :id AND fecha_eliminacion IS NULL
        ORDER BY nombre_area
    """), {"id": id_grado}).mappings().all()

    if not areas:
        return []

    ids_area = [a["id_area"] for a in areas]

    asignaturas = db.execute(text("""
        SELECT id_asignatura, id_area, nombre_asignatura,
               descripcion_asignatura, objetivos_asignatura,
               contenidos_asignatura, competencias_asignatura,
               intensidad_horaria_semanal
        FROM asignatura
        WHERE id_area = ANY(:ids) AND fecha_eliminacion IS NULL
        ORDER BY nombre_asignatura
    """), {"ids": ids_area}).mappings().all()

    ids_asig = [a["id_asignatura"] for a in asignaturas]
    desempenios_map: dict = {}

    if ids_asig:
        desempenios = db.execute(text("""
            SELECT id_desempenio, id_asignatura, descripcion_desempenio
            FROM desempenio
            WHERE id_asignatura = ANY(:ids) AND fecha_eliminacion IS NULL
            ORDER BY id_desempenio
        """), {"ids": ids_asig}).mappings().all()
        for d in desempenios:
            desempenios_map.setdefault(d["id_asignatura"], []).append(dict(d))

    asig_map: dict = {}
    for a in asignaturas:
        d = dict(a)
        d["desempenios"] = desempenios_map.get(d["id_asignatura"], [])
        asig_map.setdefault(d["id_area"], []).append(d)

    resultado = []
    for area in areas:
        d = dict(area)
        d["asignaturas"] = asig_map.get(d["id_area"], [])
        resultado.append(d)

    return resultado


# ── Área ──────────────────────────────────────────────────────────────────────

def obtener_area(db: Session, id_area: int):
    row = db.execute(text(
        'SELECT id_area, id_grado, nombre_area, descripcion_area FROM area WHERE id_area = :id'
    ), {"id": id_area}).mappings().first()
    return dict(row) if row else None


def existe_area(db: Session, id_grado: int, nombre: str, excluir_id: Optional[int] = None) -> bool:
    extra = " AND id_area <> :eid" if excluir_id else ""
    params = {"id_grado": id_grado, "nombre": nombre}
    if excluir_id:
        params["eid"] = excluir_id
    return db.execute(text(f"""
        SELECT 1 FROM area
        WHERE id_grado = :id_grado AND nombre_area = :nombre
          AND fecha_eliminacion IS NULL{extra}
    """), params).first() is not None


def crear_area(db: Session, id_grado: int, nombre: str, descripcion: Optional[str]) -> int:
    id_area = db.execute(text("""
        INSERT INTO area (id_grado, nombre_area, descripcion_area)
        VALUES (:id_grado, :nombre, :desc)
        RETURNING id_area
    """), {"id_grado": id_grado, "nombre": nombre, "desc": descripcion}).scalar()
    db.commit()
    return id_area


def actualizar_area(db: Session, id_area: int, nombre: str, descripcion: Optional[str]):
    db.execute(text("""
        UPDATE area SET nombre_area = :nombre, descripcion_area = :desc
        WHERE id_area = :id
    """), {"nombre": nombre, "desc": descripcion, "id": id_area})
    db.commit()


def eliminar_area(db: Session, id_area: int):
    now = datetime.now()
    # Soft-delete área, sus asignaturas y desempeños en cascada
    db.execute(text("""
        UPDATE desempenio SET fecha_eliminacion = :now
        WHERE id_asignatura IN (
            SELECT id_asignatura FROM asignatura WHERE id_area = :id
        ) AND fecha_eliminacion" IS NULL
    """), {"now": now, "id": id_area})
    db.execute(text("""
        UPDATE asignatura SET fecha_eliminacion = :now
        WHERE id_area = :id AND fecha_eliminacion IS NULL
    """), {"now": now, "id": id_area})
    db.execute(text("""
        UPDATE area SET fecha_eliminacion = :now WHERE id_area = :id
    """), {"now": now, "id": id_area})
    db.commit()


# ── Asignatura ────────────────────────────────────────────────────────────────

def obtener_asignatura(db: Session, id_asignatura: int):
    row = db.execute(text("""
        SELECT id_asignatura, id_area, nombre_asignatura, descripcion_asignatura,
               objetivos_asignatura, contenidos_asignatura, competencias_asignatura,
               intensidad_horaria_semanal
        FROM asignatura WHERE id_asignatura = :id AND fecha_eliminacion IS NULL
    """), {"id": id_asignatura}).mappings().first()
    return dict(row) if row else None


def existe_asignatura(db: Session, id_area: int, nombre: str, excluir_id: Optional[int] = None) -> bool:
    extra = " AND id_asignatura <> :eid" if excluir_id else ""
    params = {"id_area": id_area, "nombre": nombre}
    if excluir_id:
        params["eid"] = excluir_id
    return db.execute(text(f"""
        SELECT 1 FROM asignatura
        WHERE id_area = :id_area AND nombre_asignatura = :nombre
          AND fecha_eliminacion IS NULL{extra}
    """), params).first() is not None


def crear_asignatura(db: Session, id_area: int, data: dict) -> int:
    id_asig = db.execute(text("""
        INSERT INTO asignatura (
            id_area, nombre_asignatura, descripcion_asignatura,
            objetivos_asignatura, contenidos_asignatura,
            competencias_asignatura, intensidad_horaria_semanal
        ) VALUES (
            :id_area, :nombre_asignatura, :descripcion_asignatura,
            :objetivos_asignatura, :contenidos_asignatura,
            :competencias_asignatura, :intensidad_horaria_semanal
        ) RETURNING id_asignatura
    """), {"id_area": id_area, **data}).scalar()
    db.commit()
    return id_asig


def actualizar_asignatura(db: Session, id_asignatura: int, data: dict):
    db.execute(text("""
        UPDATE asignatura SET
            nombre_asignatura         = :nombre_asignatura,
            descripcion_asignatura    = :descripcion_asignatura,
            objetivos_asignatura      = :objetivos_asignatura,
            contenidos_asignatura     = :contenidos_asignatura,
            competencias_asignatura   = :competencias_asignatura,
            intensidad_horaria_semanal = :intensidad_horaria_semanal
        WHERE id_asignatura = :id
    """), {**data, "id": id_asignatura})
    db.commit()


def eliminar_asignatura(db: Session, id_asignatura: int):
    now = datetime.now()
    db.execute(text("""
        UPDATE desempenio SET fecha_eliminacion = :now
        WHERE id_asignatura = :id AND fecha_eliminacion IS NULL
    """), {"now": now, "id": id_asignatura})
    db.execute(text("""
        UPDATE asignatura SET fecha_eliminacion = :now WHERE id_asignatura = :id
    """), {"now": now, "id": id_asignatura})
    db.commit()


# ── Desempeño ─────────────────────────────────────────────────────────────────

def listar_desempenios(db: Session, id_asignatura: int):
    rows = db.execute(text("""
        SELECT id_desempenio, descripcion_desempenio
        FROM desempenio
        WHERE id_asignatura = :id AND fecha_eliminacion IS NULL
        ORDER BY id_desempenio
    """), {"id": id_asignatura}).mappings().all()
    return [dict(r) for r in rows]


def crear_desempenio(db: Session, id_asignatura: int, descripcion: str) -> int:
    id_d = db.execute(text("""
        INSERT INTO desempenio (id_asignatura, descripcion_desempenio)
        VALUES (:id, :desc) RETURNING id_desempenio
    """), {"id": id_asignatura, "desc": descripcion}).scalar()
    db.commit()
    return id_d


def actualizar_desempenio(db: Session, id_desempenio: int, descripcion: str):
    db.execute(text("""
        UPDATE desempenio SET descripcion_desempenio = :desc WHERE id_desempenio = :id
    """), {"desc": descripcion, "id": id_desempenio})
    db.commit()


def eliminar_desempenio(db: Session, id_desempenio: int):
    db.execute(text("""
        UPDATE desempenio SET fecha_eliminacion = :now WHERE id_desempenio = :id
    """), {"now": datetime.now(), "id": id_desempenio})
    db.commit()
