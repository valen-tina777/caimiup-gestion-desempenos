from sqlalchemy.orm import Session
from sqlalchemy import text
from typing import Optional


# ── Roles paginado ────────────────────────────────────────────────────────────

def listar_roles(db: Session, busqueda: Optional[str], pagina: int, por_pagina: int):
    filtros = []
    params: dict = {}

    if busqueda:
        filtros.append("(r.nombre_rol ILIKE :busqueda OR r.descripcion ILIKE :busqueda)")
        params["busqueda"] = f"%{busqueda}%"

    where = ("WHERE " + " AND ".join(filtros)) if filtros else ""

    total = db.execute(text(f"""
        SELECT COUNT(*) FROM rol r {where}
    """), params).scalar()

    params["limit"] = por_pagina
    params["offset"] = (pagina - 1) * por_pagina

    rows = db.execute(text(f"""
        SELECT
            r.id_rol,
            r.nombre_rol,
            r.descripcion,
            COUNT(rf.id_funcionalidad) AS total_funcionalidades
        FROM rol r
        LEFT JOIN rol_funcionalidad rf ON rf.id_rol = r.id_rol
        {where}
        GROUP BY r.id_rol, r.nombre_rol, r.descripcion
        ORDER BY r.nombre_rol
        LIMIT :limit OFFSET :offset
    """), params).mappings().all()

    return total, [dict(r) for r in rows]


# ── CRUD rol ──────────────────────────────────────────────────────────────────

def obtener_rol(db: Session, id_rol: int):
    row = db.execute(text("""
        SELECT id_rol, nombre_rol, descripcion FROM rol WHERE id_rol = :id
    """), {"id": id_rol}).mappings().first()
    return dict(row) if row else None


def existe_nombre(db: Session, nombre: str, excluir_id: Optional[int] = None) -> bool:
    extra = " AND id_rol <> :eid" if excluir_id else ""
    params = {"nombre": nombre}
    if excluir_id:
        params["eid"] = excluir_id
    return db.execute(
        text(f"SELECT 1 FROM rol WHERE nombre_rol = :nombre{extra}"), params
    ).first() is not None


def crear_rol(db: Session, nombre: str, descripcion: Optional[str]) -> int:
    id_rol = db.execute(text("""
        INSERT INTO rol (nombre_rol, descripcion) VALUES (:nombre, :desc) RETURNING id_rol
    """), {"nombre": nombre, "desc": descripcion}).scalar()
    db.commit()
    return id_rol


def actualizar_rol(db: Session, id_rol: int, nombre: str, descripcion: Optional[str]):
    db.execute(text("""
        UPDATE rol SET nombre_rol = :nombre, descripcion = :desc WHERE id_rol = :id
    """), {"nombre": nombre, "desc": descripcion, "id": id_rol})
    db.commit()


def eliminar_rol(db: Session, id_rol: int):
    db.execute(text("DELETE FROM rol WHERE id_rol = :id"), {"id": id_rol})
    db.commit()


# ── Módulos ───────────────────────────────────────────────────────────────────

def listar_modulos(db: Session):
    rows = db.execute(text("""
        SELECT id_modulo, nombre_modulo, carpeta_modulo
        FROM modulo ORDER BY nombre_modulo
    """)).mappings().all()
    return [dict(r) for r in rows]


# ── Funcionalidades por módulo ────────────────────────────────────────────────

def funcionalidades_disponibles(db: Session, id_rol: int, id_modulo: int):
    """Funcionalidades del módulo que el rol NO tiene asignadas."""
    rows = db.execute(text("""
        SELECT f.id_funcionalidad, f.nombre_funcionalidad,
               f.carpeta_funcionalidad, f.descripcion_funcionalidad
        FROM funcionalidad f
        WHERE f.id_modulo = :id_modulo
          AND f.id_funcionalidad NOT IN (
              SELECT id_funcionalidad FROM rol_funcionalidad WHERE id_rol = :id_rol
          )
        ORDER BY f.nombre_funcionalidad
    """), {"id_modulo": id_modulo, "id_rol": id_rol}).mappings().all()
    return [dict(r) for r in rows]


def funcionalidades_asignadas(db: Session, id_rol: int, id_modulo: int):
    """Funcionalidades del módulo que el rol ya tiene asignadas."""
    rows = db.execute(text("""
        SELECT f.id_funcionalidad, f.nombre_funcionalidad,
               f.carpeta_funcionalidad, f.descripcion_funcionalidad
        FROM funcionalidad f
        JOIN rol_funcionalidad rf ON rf.id_funcionalidad = f.id_funcionalidad
        WHERE rf.id_rol = :id_rol AND f.id_modulo = :id_modulo
        ORDER BY f.nombre_funcionalidad
    """), {"id_rol": id_rol, "id_modulo": id_modulo}).mappings().all()
    return [dict(r) for r in rows]


# ── Asignar / quitar funcionalidad ────────────────────────────────────────────

def asignar_funcionalidad(db: Session, id_rol: int, id_funcionalidad: int):
    db.execute(text("""
        INSERT INTO rol_funcionalidad (id_rol, id_funcionalidad)
        VALUES (:id_rol, :id_func)
        ON CONFLICT DO NOTHING
    """), {"id_rol": id_rol, "id_func": id_funcionalidad})
    db.commit()


def quitar_funcionalidad(db: Session, id_rol: int, id_funcionalidad: int):
    db.execute(text("""
        DELETE FROM rol_funcionalidad
        WHERE id_rol = :id_rol AND id_funcionalidad = :id_func
    """), {"id_rol": id_rol, "id_func": id_funcionalidad})
    db.commit()
