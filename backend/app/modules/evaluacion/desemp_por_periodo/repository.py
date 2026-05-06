from sqlalchemy.orm import Session
from sqlalchemy import text
from typing import Optional


# ── Grupos-asignaturas que orienta el docente en el año activo ────────────────
def get_grupos_asignaturas_docente(db: Session, id_docente: int):
    sql = text("""
        SELECT ga.id_grupo, ga.id_asignatura,
               g.nombre_grupo,
               gr.nombre_grado,
               asig.nombre_asignatura,
               ar.nombre_area,
               g.id_anio_escolar
        FROM grupo_asignatura ga
        JOIN grupo g       ON g.id_grupo = ga.id_grupo
        JOIN grado gr       ON gr.id_grado = g.id_grado
        JOIN asignatura asig ON asig.id_asignatura = ga.id_asignatura
        JOIN area ar         ON ar.id_area = asig.id_area
        JOIN anio_escolar ae ON ae.id_anio_escolar = g.id_anio_escolar
        WHERE ga.id_docente = :id_docente
          AND ae.estado_anio = 'Activo'
          AND ae.fecha_eliminacion IS NULL
          AND g.fecha_eliminacion IS NULL
          AND asig.fecha_eliminacion IS NULL
          AND ar.fecha_eliminacion IS NULL
        ORDER BY gr.nombre_grado, g.nombre_grupo, asig.nombre_asignatura
    """)
    return db.execute(sql, {"id_docente": id_docente}).mappings().all()


# ── Periodos del año escolar activo ───────────────────────────────────────────
def get_periodos_anio(db: Session, id_anio_escolar: int):
    sql = text("""
        SELECT id_periodo, orden_periodo, fecha_inicio, fecha_fin
        FROM periodo
        WHERE id_anio_escolar = :id_anio_escolar
          AND fecha_eliminacion IS NULL
        ORDER BY orden_periodo
    """)
    return db.execute(sql, {"id_anio_escolar": id_anio_escolar}).mappings().all()


# ── Desempeños de una asignatura con estado de vinculación ───────────────────
def get_desempenios_con_vinculacion(db: Session, id_asignatura: int, id_grupo: int, id_periodo: int):
    sql = text("""
        SELECT d.id_desempenio,
               d.descripcion_desempenio,
               CASE WHEN dgp.id_desempenio IS NOT NULL THEN TRUE ELSE FALSE END AS vinculado
        FROM desempenio d
        LEFT JOIN desempenio_grupo_periodo dgp
               ON dgp.id_desempenio = d.id_desempenio
              AND dgp.id_grupo      = :id_grupo
              AND dgp.id_periodo    = :id_periodo
        WHERE d.id_asignatura = :id_asignatura
          AND d.fecha_eliminacion IS NULL
        ORDER BY d.id_desempenio
    """)
    return db.execute(sql, {
        "id_asignatura": id_asignatura,
        "id_grupo": id_grupo,
        "id_periodo": id_periodo,
    }).mappings().all()


# ── Vincular desempeño a grupo-periodo ────────────────────────────────────────
def vincular_desempenio(db: Session, id_desempenio: int, id_grupo: int, id_periodo: int):
    sql = text("""
        INSERT INTO desempenio_grupo_periodo (id_desempenio, id_grupo, id_periodo)
        SELECT :id_desempenio, :id_grupo, :id_periodo
        WHERE NOT EXISTS (
            SELECT 1 FROM desempenio_grupo_periodo
            WHERE id_desempenio = :id_desempenio
              AND id_grupo      = :id_grupo
              AND id_periodo    = :id_periodo
        )
    """)
    db.execute(sql, {"id_desempenio": id_desempenio, "id_grupo": id_grupo, "id_periodo": id_periodo})
    db.commit()


# ── Desvincular desempeño de grupo-periodo ────────────────────────────────────
def desvincular_desempenio(db: Session, id_desempenio: int, id_grupo: int, id_periodo: int):
    sql = text("""
        DELETE FROM desempenio_grupo_periodo
        WHERE id_desempenio = :id_desempenio
          AND id_grupo      = :id_grupo
          AND id_periodo    = :id_periodo
    """)
    db.execute(sql, {"id_desempenio": id_desempenio, "id_grupo": id_grupo, "id_periodo": id_periodo})
    db.commit()


# ── CRUD desempeños ───────────────────────────────────────────────────────────
def get_desempenios_asignatura(db: Session, id_asignatura: int):
    sql = text("""
        SELECT id_desempenio, id_asignatura, descripcion_desempenio
        FROM desempenio
        WHERE id_asignatura = :id_asignatura
          AND fecha_eliminacion IS NULL
        ORDER BY id_desempenio
    """)
    return db.execute(sql, {"id_asignatura": id_asignatura}).mappings().all()


def create_desempenio(db: Session, id_asignatura: int, descripcion: str) -> int:
    sql = text("""
        INSERT INTO desempenio (id_asignatura, descripcion_desempenio)
        VALUES (:id_asignatura, :descripcion)
        RETURNING id_desempenio
    """)
    result = db.execute(sql, {"id_asignatura": id_asignatura, "descripcion": descripcion})
    db.commit()
    return result.scalar()


def update_desempenio(db: Session, id_desempenio: int, descripcion: str):
    sql = text("""
        UPDATE desempenio SET descripcion_desempenio = :descripcion
        WHERE id_desempenio = :id_desempenio
          AND fecha_eliminacion IS NULL
    """)
    db.execute(sql, {"id_desempenio": id_desempenio, "descripcion": descripcion})
    db.commit()


def delete_desempenio(db: Session, id_desempenio: int):
    sql = text("""
        UPDATE desempenio SET fecha_eliminacion = NOW()
        WHERE id_desempenio = :id_desempenio
          AND fecha_eliminacion IS NULL
    """)
    db.execute(sql, {"id_desempenio": id_desempenio})
    db.commit()
