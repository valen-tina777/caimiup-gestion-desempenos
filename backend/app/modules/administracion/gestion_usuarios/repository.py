from sqlalchemy.orm import Session
from sqlalchemy import text
from typing import Optional


# ── Listar personas paginado ──────────────────────────────────────────────────

def listar_personas(
    db: Session,
    busqueda: Optional[str],
    estado: Optional[str],      # Activo | Inactivo | SinAcceso
    pagina: int,
    por_pagina: int,
):
    filtros = []
    params: dict = {}

    if busqueda:
        filtros.append(
            """(
                p.nombres        ILIKE :busqueda OR
                p.apellidos      ILIKE :busqueda OR
                p.numero_documento_identidad ILIKE :busqueda OR
                u.login          ILIKE :busqueda OR
                p.email          ILIKE :busqueda
            )"""
        )
        params["busqueda"] = f"%{busqueda}%"

    if estado == "SinAcceso":
        filtros.append("u.id_persona IS NULL")
    elif estado == "Activo":
        filtros.append("u.estado = 'Activo'")
    elif estado == "Inactivo":
        filtros.append("u.estado = 'Inactivo'")

    where = ("WHERE " + " AND ".join(filtros)) if filtros else ""

    sql_count = text(f"""
        SELECT COUNT(*)
        FROM persona p
        LEFT JOIN usuario u ON u.id_persona = p.id_persona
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
            u.login,
            u.estado
        FROM persona p
        LEFT JOIN usuario u ON u.id_persona = p.id_persona
        {where}
        ORDER BY p.apellidos, p.nombres
        LIMIT :limit OFFSET :offset
    """)
    personas = db.execute(sql_lista, params).mappings().all()

    ids = [row["id_persona"] for row in personas]
    roles_map: dict = {i: [] for i in ids}

    if ids:
        sql_roles = text("""
            SELECT ur.id_persona, ur.fecha_asignacion, r.id_rol, r.nombre_rol
            FROM usuario_rol ur
            JOIN rol r ON r.id_rol = ur.id_rol
            WHERE ur.id_persona = ANY(:ids)
            ORDER BY r.nombre_rol
        """)
        for rrow in db.execute(sql_roles, {"ids": ids}).mappings().all():
            roles_map[rrow["id_persona"]].append(dict(rrow))

    resultado = []
    for row in personas:
        d = dict(row)
        d["roles"] = roles_map.get(d["id_persona"], [])
        resultado.append(d)

    return total, resultado


# ── Obtener persona completa (con o sin usuario) ──────────────────────────────

def obtener_persona(db: Session, id_persona: int):
    sql = text("""
        SELECT
            p.id_persona, p.tipo_documento_identidad, p.numero_documento_identidad,
            p.nombres, p.apellidos, p.fecha_nacimiento, p.estado_civil,
            p.pais_residencia, p.departamento_residencia, p.ciudad_residencia,
            p.direccion, p.telefono, p.email, p.tipo_sangre,
            u.login, u.estado
        FROM persona p
        LEFT JOIN usuario u ON u.id_persona = p.id_persona
        WHERE p.id_persona = :id
    """)
    row = db.execute(sql, {"id": id_persona}).mappings().first()
    if not row:
        return None

    d = dict(row)
    sql_roles = text("""
        SELECT ur.id_persona, ur.fecha_asignacion, r.id_rol, r.nombre_rol
        FROM usuario_rol ur
        JOIN rol r ON r.id_rol = ur.id_rol
        WHERE ur.id_persona = :id
        ORDER BY r.nombre_rol
    """)
    d["roles"] = [dict(r) for r in db.execute(sql_roles, {"id": id_persona}).mappings().all()]
    return d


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


def existe_login(db: Session, login: str, excluir_id: Optional[int] = None):
    sql = text(
        "SELECT 1 FROM usuario WHERE login = :login"
        + (" AND id_persona <> :eid" if excluir_id else "")
    )
    params = {"login": login}
    if excluir_id:
        params["eid"] = excluir_id
    return db.execute(sql, params).first() is not None


def tiene_usuario(db: Session, id_persona: int) -> bool:
    return db.execute(
        text("SELECT 1 FROM usuario WHERE id_persona = :id"), {"id": id_persona}
    ).first() is not None


# ── Crear persona sola ────────────────────────────────────────────────────────

def crear_persona(db: Session, data: dict) -> int:
    sql = text("""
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
    id_persona = db.execute(sql, data).scalar()
    db.commit()
    return id_persona


# ── Crear usuario para persona existente ─────────────────────────────────────

def crear_usuario_para_persona(db: Session, id_persona: int, login: str,
                                hashed_password: str, estado: str):
    db.execute(text("""
        INSERT INTO usuario (id_persona, login, password, estado)
        VALUES (:id_persona, :login, :password, :estado)
    """), {"id_persona": id_persona, "login": login,
           "password": hashed_password, "estado": estado})
    db.commit()


# ── Crear persona + usuario en una transacción ────────────────────────────────

def crear_persona_y_usuario(db: Session, data: dict, hashed_password: str) -> int:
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
    id_persona = db.execute(sql_p, data).scalar()
    db.execute(text("""
        INSERT INTO usuario (id_persona, login, password, estado)
        VALUES (:id_persona, :login, :password, :estado)
    """), {"id_persona": id_persona, "login": data["login"],
           "password": hashed_password, "estado": data.get("estado", "Activo")})
    db.commit()
    return id_persona


# ── Actualizar persona ────────────────────────────────────────────────────────

def actualizar_persona(db: Session, id_persona: int, data: dict):
    sql = text("""
        UPDATE persona SET
            tipo_documento_identidad  = :tipo_documento_identidad,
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
    """)
    db.execute(sql, {**data, "id_persona": id_persona})
    db.commit()


# ── Actualizar usuario ────────────────────────────────────────────────────────

def actualizar_usuario(db: Session, id_persona: int, login: str,
                       estado: str, hashed_password: Optional[str]):
    if hashed_password:
        db.execute(text("""
            UPDATE usuario SET login=:login, password=:password, estado=:estado
            WHERE id_persona=:id
        """), {"login": login, "password": hashed_password,
               "estado": estado, "id": id_persona})
    else:
        db.execute(text("""
            UPDATE usuario SET login=:login, estado=:estado
            WHERE id_persona=:id
        """), {"login": login, "estado": estado, "id": id_persona})
    db.commit()


# ── Eliminar solo el acceso (usuario_rol + usuario, persona intacta) ──────────

def eliminar_usuario(db: Session, id_persona: int):
    db.execute(text("DELETE FROM usuario WHERE id_persona = :id"), {"id": id_persona})
    db.commit()

# ── Roles ─────────────────────────────────────────────────────────────────────

def listar_todos_roles(db: Session):
    return db.execute(
        text("SELECT id_rol, nombre_rol, descripcion FROM rol ORDER BY nombre_rol")
    ).mappings().all()


def asignar_rol(db: Session, id_persona: int, id_rol: int):
    db.execute(text("""
        INSERT INTO usuario_rol (id_persona, id_rol)
        VALUES (:id_persona, :id_rol)
        ON CONFLICT DO NOTHING
    """), {"id_persona": id_persona, "id_rol": id_rol})
    db.commit()


def quitar_rol(db: Session, id_persona: int, id_rol: int):
    db.execute(
        text("DELETE FROM usuario_rol WHERE id_persona=:id_persona AND id_rol=:id_rol"),
        {"id_persona": id_persona, "id_rol": id_rol},
    )
    db.commit()
