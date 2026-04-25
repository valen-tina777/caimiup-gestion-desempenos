# backend/app/modules/publico/login/repository.py
from sqlalchemy.orm import Session
from sqlalchemy import text

def buscar_usuario_por_login(db: Session, login: str) -> dict | None:
    sql = text("""
        SELECT u.id_persona, u.login, u.password, u.estado
        FROM usuario u
        WHERE u.login = :login
    """)
    row = db.execute(sql, {"login": login}).mappings().first()
    return dict(row) if row else None

def obtener_roles_de_usuario(db: Session, id_persona: int) -> list:
    sql = text("""
        SELECT r.id_rol, r.nombre_rol, r.descripcion
        FROM rol r
        INNER JOIN usuario_rol ur ON ur.id_rol = r.id_rol
        WHERE ur.id_persona = :id_persona
        ORDER BY r.nombre_rol
    """)
    rows = db.execute(sql, {"id_persona": id_persona}).mappings().all()
    return [dict(r) for r in rows]

def obtener_menu_por_rol(db: Session, id_rol: int) -> list:
    sql = text("""
        SELECT
            m.id_modulo,
            m.nombre_corto_modulo     AS nombre_corto_modulo,
            m.nombre_modulo,
            f.id_funcionalidad,
            f.nombre_corto_funcionalidad AS nombre_corto,
            f.nombre_funcionalidad,
            f.ruta
        FROM modulo m
        INNER JOIN funcionalidad f      ON f.id_modulo = m.id_modulo
        INNER JOIN rol_funcionalidad rf ON rf.id_funcionalidad = f.id_funcionalidad
        WHERE rf.id_rol = :id_rol
        ORDER BY m.nombre_modulo, f.nombre_funcionalidad
    """)
    rows = db.execute(sql, {"id_rol": id_rol}).mappings().all()
    return [dict(r) for r in rows]