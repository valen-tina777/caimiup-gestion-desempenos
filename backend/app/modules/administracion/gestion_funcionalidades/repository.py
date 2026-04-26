# backend/app/modules/administracion/gestion_funcionalidades/repository.py
from sqlalchemy.orm import Session
from sqlalchemy import text

# ── Módulos ───────────────────────────────────────────────
def contar_modulos(db: Session) -> int:
    return db.execute(text("SELECT COUNT(*) FROM modulo")).scalar()

def listar_modulos(db: Session, pagina: int, por_pagina: int) -> list:
    offset = (pagina - 1) * por_pagina
    sql = text("""
        SELECT id_modulo, carpeta_modulo, nombre_modulo, descripcion_modulo
        FROM modulo
        ORDER BY nombre_modulo
        LIMIT :limit OFFSET :offset
    """)
    rows = db.execute(sql, {"limit": por_pagina, "offset": offset}).mappings().all()
    return [dict(r) for r in rows]

def obtener_modulo(db: Session, id_modulo: int) -> dict | None:
    sql = text("""
        SELECT id_modulo, carpeta_modulo, nombre_modulo, descripcion_modulo
        FROM modulo WHERE id_modulo = :id
    """)
    row = db.execute(sql, {"id": id_modulo}).mappings().first()
    return dict(row) if row else None

def crear_modulo(db: Session, datos: dict) -> dict:
    sql = text("""
        INSERT INTO modulo (carpeta_modulo, nombre_modulo, descripcion_modulo)
        VALUES (:carpeta_modulo, :nombre_modulo, :descripcion_modulo)
        RETURNING id_modulo, carpeta_modulo, nombre_modulo, descripcion_modulo
    """)
    row = db.execute(sql, datos).mappings().first()
    db.commit()
    return dict(row)

def actualizar_modulo(db: Session, id_modulo: int, datos: dict) -> dict | None:
    sql = text("""
        UPDATE modulo
        SET carpeta_modulo = :carpeta_modulo,
            nombre_modulo = :nombre_modulo,
            descripcion_modulo = :descripcion_modulo
        WHERE id_modulo = :id_modulo
        RETURNING id_modulo, carpeta_modulo, nombre_modulo, descripcion_modulo
    """)
    datos["id_modulo"] = id_modulo
    row = db.execute(sql, datos).mappings().first()
    db.commit()
    return dict(row) if row else None

def eliminar_modulo(db: Session, id_modulo: int) -> bool:
    sql = text("DELETE FROM modulo WHERE id_modulo = :id")
    result = db.execute(sql, {"id": id_modulo})
    db.commit()
    return result.rowcount > 0

# ── Funcionalidades ───────────────────────────────────────
def contar_funcionalidades(db: Session, id_modulo: int) -> int:
    return db.execute(
        text("SELECT COUNT(*) FROM funcionalidad WHERE id_modulo = :id"),
        {"id": id_modulo}
    ).scalar()

def listar_funcionalidades(db: Session, id_modulo: int, pagina: int, por_pagina: int) -> list:
    offset = (pagina - 1) * por_pagina
    sql = text("""
        SELECT id_funcionalidad, carpeta_funcionalidad,
               nombre_funcionalidad, descripcion_funcionalidad, id_modulo
        FROM funcionalidad
        WHERE id_modulo = :id_modulo
        ORDER BY nombre_funcionalidad
        LIMIT :limit OFFSET :offset
    """)
    rows = db.execute(sql, {"id_modulo": id_modulo, "limit": por_pagina, "offset": offset}).mappings().all()
    return [dict(r) for r in rows]

def obtener_funcionalidad(db: Session, id_funcionalidad: int) -> dict | None:
    sql = text("""
        SELECT id_funcionalidad, carpeta_funcionalidad,
               nombre_funcionalidad, descripcion_funcionalidad, id_modulo
        FROM funcionalidad WHERE id_funcionalidad = :id
    """)
    row = db.execute(sql, {"id": id_funcionalidad}).mappings().first()
    return dict(row) if row else None

def crear_funcionalidad(db: Session, datos: dict) -> dict:
    sql = text("""
        INSERT INTO funcionalidad
            (carpeta_funcionalidad, nombre_funcionalidad, descripcion_funcionalidad, id_modulo)
        VALUES
            (:carpeta_funcionalidad, :nombre_funcionalidad, :descripcion_funcionalidad, :id_modulo)
        RETURNING id_funcionalidad, carpeta_funcionalidad,
                  nombre_funcionalidad, descripcion_funcionalidad, id_modulo
    """)
    row = db.execute(sql, datos).mappings().first()
    db.commit()
    return dict(row)

def actualizar_funcionalidad(db: Session, id_funcionalidad: int, datos: dict) -> dict | None:
    sql = text("""
        UPDATE funcionalidad
        SET carpeta_funcionalidad = :carpeta_funcionalidad,
            nombre_funcionalidad = :nombre_funcionalidad,
            descripcion_funcionalidad = :descripcion_funcionalidad,
            id_modulo = :id_modulo
        WHERE id_funcionalidad = :id_funcionalidad
        RETURNING id_funcionalidad, carpeta_funcionalidad,
                  nombre_funcionalidad, descripcion_funcionalidad, id_modulo
    """)
    datos["id_funcionalidad"] = id_funcionalidad
    row = db.execute(sql, datos).mappings().first()
    db.commit()
    return dict(row) if row else None

def eliminar_funcionalidad(db: Session, id_funcionalidad: int) -> bool:
    sql = text("DELETE FROM funcionalidad WHERE id_funcionalidad = :id")
    result = db.execute(sql, {"id": id_funcionalidad})
    db.commit()
    return result.rowcount > 0