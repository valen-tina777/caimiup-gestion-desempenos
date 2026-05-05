from sqlalchemy.orm import Session
from sqlalchemy import text
from typing import List, Optional


# ── Año escolar activo o en planificación ─────────────────────────────────────
def get_anios_activos(db: Session):
    sql = text("""
        SELECT id_anio_escolar, nombre_anio, estado_anio
        FROM anio_escolar
        WHERE estado_anio IN ('Planeado', 'Activo')
          AND fecha_eliminacion IS NULL
        ORDER BY id_anio_escolar DESC
    """)
    return db.execute(sql).mappings().all()


# ── Niveles ───────────────────────────────────────────────────────────────────
def get_niveles(db: Session):
    sql = text("""
        SELECT id_nivel, nombre_nivel
        FROM nivel
        ORDER BY id_nivel
    """)
    return db.execute(sql).mappings().all()


# ── Grados por nivel ──────────────────────────────────────────────────────────
def get_grados_por_nivel(db: Session, id_nivel: int):
    sql = text("""
        SELECT id_grado, nombre_grado, id_nivel
        FROM grado
        WHERE id_nivel = :id_nivel
        ORDER BY id_grado
    """)
    return db.execute(sql, {"id_nivel": id_nivel}).mappings().all()


# ── Docentes vinculados a un año escolar ──────────────────────────────────────
def get_docentes_vinculados(db: Session, id_anio_escolar: int):
    sql = text("""
        SELECT d.id_persona,
               p.nombres || ' ' || p.apellidos AS nombre_completo
        FROM vinculacion_docente vd
        JOIN docente d ON d.id_persona = vd.id_persona
        JOIN persona p ON p.id_persona = d.id_persona
        WHERE vd.id_anio_escolar = :id_anio_escolar
        ORDER BY p.apellidos, p.nombres
    """)
    return db.execute(sql, {"id_anio_escolar": id_anio_escolar}).mappings().all()


# ── Grupos por grado y año ────────────────────────────────────────────────────
def get_grupos(db: Session, id_anio_escolar: int, id_grado: int):
    sql = text("""
        SELECT g.id_grupo, g.id_grado, g.id_anio_escolar, g.nombre_grupo,
               g.jornada, g.capacidad_maxima, g.aula, g.estado_grupo,
               g.observaciones, g.id_docente_titular,
               p.nombres || ' ' || p.apellidos AS nombre_docente_titular
        FROM grupo g
        LEFT JOIN persona p ON p.id_persona = g.id_docente_titular
        WHERE g.id_anio_escolar = :id_anio_escolar
          AND g.id_grado = :id_grado
          AND g.fecha_eliminacion IS NULL
        ORDER BY g.nombre_grupo
    """)
    return db.execute(sql, {"id_anio_escolar": id_anio_escolar, "id_grado": id_grado}).mappings().all()


# ── Todos los grupos de un año escolar (para resumen) ─────────────────────────
def get_grupos_por_anio(db: Session, id_anio_escolar: int):
    sql = text("""
        SELECT g.id_grupo, g.id_grado, g.id_anio_escolar, g.nombre_grupo,
               g.jornada, g.capacidad_maxima, g.aula, g.estado_grupo,
               g.observaciones, g.id_docente_titular,
               p.nombres || ' ' || p.apellidos AS nombre_docente_titular
        FROM grupo g
        LEFT JOIN persona p ON p.id_persona = g.id_docente_titular
        WHERE g.id_anio_escolar = :id_anio_escolar
          AND g.fecha_eliminacion IS NULL
        ORDER BY g.id_grado, g.nombre_grupo
    """)
    return db.execute(sql, {"id_anio_escolar": id_anio_escolar}).mappings().all()


# ── Crear grupo ───────────────────────────────────────────────────────────────
def create_grupo(db: Session, data: dict) -> int:
    sql = text("""
        INSERT INTO grupo (id_grado, id_anio_escolar, nombre_grupo, jornada,
                           capacidad_maxima, aula, estado_grupo, observaciones, id_docente_titular)
        VALUES (:id_grado, :id_anio_escolar, :nombre_grupo, :jornada,
                :capacidad_maxima, :aula, :estado_grupo, :observaciones, :id_docente_titular)
        RETURNING id_grupo
    """)
    result = db.execute(sql, data)
    db.commit()
    return result.scalar()


# ── Llamar procedimiento almacenado ───────────────────────────────────────────
def call_sp_generar_grupo_asignatura(db: Session, id_grupo: int):
    sql = text("CALL sp_generar_grupo_asignatura(:id_grupo)")
    db.execute(sql, {"id_grupo": id_grupo})
    db.commit()


# ── Actualizar grupo ──────────────────────────────────────────────────────────
def update_grupo(db: Session, id_grupo: int, data: dict):
    sets = ", ".join([f"{k} = :{k}" for k in data.keys()])
    sql = text(f"""
        UPDATE grupo SET {sets}
        WHERE id_grupo = :id_grupo AND fecha_eliminacion IS NULL
    """)
    data["id_grupo"] = id_grupo
    db.execute(sql, data)
    db.commit()


# ── Eliminar grupo (soft delete) ──────────────────────────────────────────────
def delete_grupo(db: Session, id_grupo: int):
    sql = text("""
        UPDATE grupo SET fecha_eliminacion = NOW()
        WHERE id_grupo = :id_grupo AND fecha_eliminacion IS NULL
    """)
    db.execute(sql, {"id_grupo": id_grupo})
    db.commit()


# ── Asignaturas de un grupo ───────────────────────────────────────────────────
def get_grupo_asignaturas(db: Session, id_grupo: int):
    sql = text("""
        SELECT ga.id_grupo, ga.id_asignatura,
               asig.nombre_asignatura,
               ar.nombre_area,
               ga.id_docente,
               p.nombres || ' ' || p.apellidos AS nombre_docente
        FROM grupo_asignatura ga
        JOIN asignatura asig ON asig.id_asignatura = ga.id_asignatura
        JOIN area ar ON ar.id_area = asig.id_area
        LEFT JOIN persona p ON p.id_persona = ga.id_docente
        WHERE ga.id_grupo = :id_grupo
          AND asig.fecha_eliminacion IS NULL
          AND ar.fecha_eliminacion IS NULL
        ORDER BY ar.nombre_area, asig.nombre_asignatura
    """)
    return db.execute(sql, {"id_grupo": id_grupo}).mappings().all()


# ── Actualizar docente de una asignatura en el grupo ─────────────────────────
def update_grupo_asignatura_docente(db: Session, id_grupo: int, id_asignatura: int, id_docente: Optional[int]):
    sql = text("""
        UPDATE grupo_asignatura SET id_docente = :id_docente
        WHERE id_grupo = :id_grupo AND id_asignatura = :id_asignatura
    """)
    db.execute(sql, {"id_grupo": id_grupo, "id_asignatura": id_asignatura, "id_docente": id_docente})
    db.commit()
