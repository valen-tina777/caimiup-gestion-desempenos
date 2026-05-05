from sqlalchemy.orm import Session
from sqlalchemy import text
from typing import Optional


# ── Años escolares activos o en planificación ─────────────────────────────────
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


# ── Grupos con conteo de asignados, de un nivel en un año escolar ─────────────
def get_grupos_por_nivel(db: Session, id_anio_escolar: int, id_nivel: int):
    sql = text("""
        SELECT g.id_grupo, g.id_grado, g.nombre_grupo, g.jornada,
               g.capacidad_maxima, g.aula, g.estado_grupo,
               gr.nombre_grado,
               COUNT(m.id_matricula) FILTER (
                   WHERE m.id_grupo = g.id_grupo
                     AND m.fecha_eliminacion IS NULL
                     AND m.estado_matricula = 'Activa'
               ) AS total_asignados
        FROM grupo g
        JOIN grado gr ON gr.id_grado = g.id_grado
        LEFT JOIN matricula m ON m.id_grupo = g.id_grupo
                              AND m.id_anio_escolar = g.id_anio_escolar
        WHERE g.id_anio_escolar = :id_anio_escolar
          AND gr.id_nivel = :id_nivel
          AND g.fecha_eliminacion IS NULL
        GROUP BY g.id_grupo, g.id_grado, g.nombre_grupo, g.jornada,
                 g.capacidad_maxima, g.aula, g.estado_grupo, gr.nombre_grado
        ORDER BY gr.nombre_grado, g.nombre_grupo
    """)
    return db.execute(sql, {"id_anio_escolar": id_anio_escolar, "id_nivel": id_nivel}).mappings().all()


# ── Estudiantes asignados a un grupo ─────────────────────────────────────────
def get_estudiantes_en_grupo(db: Session, id_grupo: int, id_anio_escolar: int):
    sql = text("""
        SELECT m.id_matricula, m.id_estudiante,
               p.nombres || ' ' || p.apellidos AS nombre_completo,
               p.numero_documento_identidad AS numero_documento,
               m.id_grupo
        FROM matricula m
        JOIN estudiante e ON e.id_persona = m.id_estudiante
        JOIN persona p ON p.id_persona = e.id_persona
        WHERE m.id_grupo = :id_grupo
          AND m.id_anio_escolar = :id_anio_escolar
          AND m.fecha_eliminacion IS NULL
          AND m.estado_matricula = 'Activa'
        ORDER BY p.apellidos, p.nombres
    """)
    return db.execute(sql, {"id_grupo": id_grupo, "id_anio_escolar": id_anio_escolar}).mappings().all()


# ── Estudiantes sin grupo de un grado en un año escolar ───────────────────────
def get_estudiantes_sin_grupo(db: Session, id_grado: int, id_anio_escolar: int):
    sql = text("""
        SELECT m.id_matricula, m.id_estudiante,
               p.nombres || ' ' || p.apellidos AS nombre_completo,
               p.numero_documento_identidad AS numero_documento,
               m.id_grupo
        FROM matricula m
        JOIN estudiante e ON e.id_persona = m.id_estudiante
        JOIN persona p ON p.id_persona = e.id_persona
        WHERE m.id_grado = :id_grado
          AND m.id_anio_escolar = :id_anio_escolar
          AND m.id_grupo IS NULL
          AND m.fecha_eliminacion IS NULL
          AND m.estado_matricula = 'Activa'
        ORDER BY p.apellidos, p.nombres
    """)
    return db.execute(sql, {"id_grado": id_grado, "id_anio_escolar": id_anio_escolar}).mappings().all()


# ── Asignar o retirar estudiante de un grupo ──────────────────────────────────
def set_grupo_matricula(db: Session, id_matricula: int, id_grupo: Optional[int]):
    sql = text("""
        UPDATE matricula SET id_grupo = :id_grupo
        WHERE id_matricula = :id_matricula
          AND fecha_eliminacion IS NULL
    """)
    db.execute(sql, {"id_matricula": id_matricula, "id_grupo": id_grupo})
    db.commit()


# ── Asignación automática ─────────────────────────────────────────────────────
def get_matriculas_sin_grupo(db: Session, id_anio_escolar: int):
    """Retorna todas las matrículas activas sin grupo asignado del año escolar."""
    sql = text("""
        SELECT m.id_matricula, m.id_grado
        FROM matricula m
        WHERE m.id_anio_escolar = :id_anio_escolar
          AND m.id_grupo IS NULL
          AND m.fecha_eliminacion IS NULL
          AND m.estado_matricula = 'Activa'
        ORDER BY m.id_grado, RANDOM()
    """)
    return db.execute(sql, {"id_anio_escolar": id_anio_escolar}).mappings().all()


def get_grupos_con_cupo(db: Session, id_anio_escolar: int, id_grado: int):
    """Retorna grupos del grado con cupo disponible (capacidad_maxima - asignados)."""
    sql = text("""
        SELECT g.id_grupo, g.capacidad_maxima,
               COALESCE(COUNT(m.id_matricula), 0) AS asignados
        FROM grupo g
        LEFT JOIN matricula m ON m.id_grupo = g.id_grupo
                              AND m.id_anio_escolar = g.id_anio_escolar
                              AND m.fecha_eliminacion IS NULL
                              AND m.estado_matricula = 'Activa'
        WHERE g.id_anio_escolar = :id_anio_escolar
          AND g.id_grado = :id_grado
          AND g.fecha_eliminacion IS NULL
          AND (g.capacidad_maxima IS NULL OR
               (SELECT COUNT(*) FROM matricula mx
                WHERE mx.id_grupo = g.id_grupo
                  AND mx.id_anio_escolar = g.id_anio_escolar
                  AND mx.fecha_eliminacion IS NULL
                  AND mx.estado_matricula = 'Activa'
               ) < g.capacidad_maxima)
        GROUP BY g.id_grupo, g.capacidad_maxima
        ORDER BY RANDOM()
    """)
    return db.execute(sql, {"id_anio_escolar": id_anio_escolar, "id_grado": id_grado}).mappings().all()


def asignar_grupo_matricula_bulk(db: Session, asignaciones: list):
    """Asigna grupos en lote: lista de (id_matricula, id_grupo)."""
    if not asignaciones:
        return
    sql = text("""
        UPDATE matricula SET id_grupo = :id_grupo
        WHERE id_matricula = :id_matricula
    """)
    db.execute(sql, [{"id_matricula": a[0], "id_grupo": a[1]} for a in asignaciones])
    db.commit()


def get_resumen_asignacion(db: Session, id_anio_escolar: int):
    sql = text("""
        SELECT gr.nombre_grado,
               COUNT(m.id_matricula) AS total,
               COUNT(m.id_grupo)     AS asignados,
               COUNT(m.id_matricula) - COUNT(m.id_grupo) AS sin_grupo
        FROM matricula m
        JOIN grado gr ON gr.id_grado = m.id_grado
        WHERE m.id_anio_escolar = :id_anio_escolar
          AND m.fecha_eliminacion IS NULL
          AND m.estado_matricula = 'Activa'
        GROUP BY gr.nombre_grado, m.id_grado
        ORDER BY m.id_grado
    """)
    return db.execute(sql, {"id_anio_escolar": id_anio_escolar}).mappings().all()
