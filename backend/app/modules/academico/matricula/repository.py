from sqlalchemy.orm import Session
from sqlalchemy import text
from typing import Optional
from datetime import datetime


# ══════════════════════════════════════════════════════════════════════════════
# SELECTORES
# ══════════════════════════════════════════════════════════════════════════════

def anios_activos(db: Session):
    return db.execute(text("""
        SELECT id_anio_escolar, nombre_anio, estado_anio
        FROM anio_escolar
        WHERE estado_anio IN ('Activo','Planeado')
          AND fecha_eliminacion IS NULL
        ORDER BY id_anio_escolar DESC
    """)).mappings().all()


def listar_niveles(db: Session):
    return db.execute(text(
        "SELECT id_nivel, nombre_nivel FROM nivel ORDER BY id_nivel"
    )).mappings().all()


def listar_grados(db: Session):
    return db.execute(text("""
        SELECT g.id_grado, g.id_nivel, g.nombre_grado, n.nombre_nivel
        FROM grado g JOIN nivel n ON n.id_nivel = g.id_nivel
        ORDER BY g.id_nivel, g.id_grado
    """)).mappings().all()


# ══════════════════════════════════════════════════════════════════════════════
# BÚSQUEDA DE PERSONAS / ESTUDIANTES
# ══════════════════════════════════════════════════════════════════════════════

def buscar_personas(db: Session, q: str):
    rows = db.execute(text("""
        SELECT p.id_persona, p.numero_documento_identidad,
               p.nombres, p.apellidos, p.email, p.telefono,
               CASE WHEN e.id_persona IS NOT NULL THEN true ELSE false END AS es_estudiante,
               e.fecha_ingreso
        FROM persona p
        LEFT JOIN estudiante e ON e.id_persona = p.id_persona
        WHERE p.numero_documento_identidad ILIKE :q
           OR p.nombres ILIKE :q OR p.apellidos ILIKE :q OR p.email ILIKE :q
        ORDER BY p.apellidos, p.nombres
        LIMIT 20
    """), {"q": f"%{q}%"}).mappings().all()
    return [dict(r) for r in rows]


def obtener_persona_completa(db: Session, id_persona: int):
    row = db.execute(text("""
        SELECT p.id_persona, p.tipo_documento_identidad, p.numero_documento_identidad,
               p.nombres, p.apellidos, p.fecha_nacimiento, p.estado_civil,
               p.pais_residencia, p.departamento_residencia, p.ciudad_residencia,
               p.direccion, p.telefono, p.email, p.tipo_sangre,
               e.fecha_ingreso, e.apoyo_pedagogico_adicional, e.tipo_apoyo_pedagogico,
               e.discapacidad, e.tipo_discapacidad, e.alergias, e.observaciones_medicas,
               CASE WHEN e.id_persona IS NOT NULL THEN true ELSE false END AS es_estudiante
        FROM persona p
        LEFT JOIN estudiante e ON e.id_persona = p.id_persona
        WHERE p.id_persona = :id
    """), {"id": id_persona}).mappings().first()
    return dict(row) if row else None


def existe_documento(db: Session, numero: str, excluir_id: Optional[int] = None) -> bool:
    extra = " AND id_persona <> :eid" if excluir_id else ""
    params = {"num": numero}
    if excluir_id:
        params["eid"] = excluir_id
    return db.execute(text(
        f"SELECT 1 FROM persona WHERE numero_documento_identidad = :num{extra}"
    ), params).first() is not None


# ══════════════════════════════════════════════════════════════════════════════
# CREAR / ACTUALIZAR PERSONA + ESTUDIANTE
# ══════════════════════════════════════════════════════════════════════════════

CAMPOS_PERSONA = [
    "tipo_documento_identidad","numero_documento_identidad","nombres","apellidos",
    "fecha_nacimiento","estado_civil","pais_residencia","departamento_residencia",
    "ciudad_residencia","direccion","telefono","email","tipo_sangre",
]
CAMPOS_EST = [
    "fecha_ingreso","apoyo_pedagogico_adicional","tipo_apoyo_pedagogico",
    "discapacidad","tipo_discapacidad","alergias","observaciones_medicas",
]


def guardar_estudiante(db: Session, data: dict, id_persona: Optional[int] = None) -> int:
    p_data = {k: data.get(k) for k in CAMPOS_PERSONA}
    e_data = {k: data.get(k) for k in CAMPOS_EST}

    if id_persona:
        db.execute(text("""
            UPDATE persona SET
                tipo_documento_identidad=:tipo_documento_identidad,
                numero_documento_identidad=:numero_documento_identidad,
                nombres=:nombres, apellidos=:apellidos,
                fecha_nacimiento=:fecha_nacimiento, estado_civil=:estado_civil,
                pais_residencia=:pais_residencia,
                departamento_residencia=:departamento_residencia,
                ciudad_residencia=:ciudad_residencia, direccion=:direccion,
                telefono=:telefono, email=:email, tipo_sangre=:tipo_sangre
            WHERE id_persona=:id
        """), {**p_data, "id": id_persona})
    else:
        id_persona = db.execute(text("""
            INSERT INTO persona (
                tipo_documento_identidad,numero_documento_identidad,
                nombres,apellidos,fecha_nacimiento,estado_civil,
                pais_residencia,departamento_residencia,ciudad_residencia,
                direccion,telefono,email,tipo_sangre
            ) VALUES (
                :tipo_documento_identidad,:numero_documento_identidad,
                :nombres,:apellidos,:fecha_nacimiento,:estado_civil,
                :pais_residencia,:departamento_residencia,:ciudad_residencia,
                :direccion,:telefono,:email,:tipo_sangre
            ) RETURNING id_persona
        """), p_data).scalar()

    # Upsert estudiante
    db.execute(text("""
        INSERT INTO estudiante (id_persona,fecha_ingreso,apoyo_pedagogico_adicional,
            tipo_apoyo_pedagogico,discapacidad,tipo_discapacidad,alergias,observaciones_medicas)
        VALUES (:id,:fecha_ingreso,:apoyo_pedagogico_adicional,:tipo_apoyo_pedagogico,
                :discapacidad,:tipo_discapacidad,:alergias,:observaciones_medicas)
        ON CONFLICT (id_persona) DO UPDATE SET
            fecha_ingreso=EXCLUDED.fecha_ingreso,
            apoyo_pedagogico_adicional=EXCLUDED.apoyo_pedagogico_adicional,
            tipo_apoyo_pedagogico=EXCLUDED.tipo_apoyo_pedagogico,
            discapacidad=EXCLUDED.discapacidad,
            tipo_discapacidad=EXCLUDED.tipo_discapacidad,
            alergias=EXCLUDED.alergias,
            observaciones_medicas=EXCLUDED.observaciones_medicas
    """), {"id": id_persona, **e_data})
    db.commit()
    return id_persona


# ══════════════════════════════════════════════════════════════════════════════
# MATRÍCULA
# ══════════════════════════════════════════════════════════════════════════════

def obtener_matricula_por_estudiante_anio(db: Session, id_estudiante: int, id_anio: int):
    row = db.execute(text("""
        SELECT m.*, g.nombre_grado, n.nombre_nivel, a.nombre_anio,
               p.nombres, p.apellidos, p.numero_documento_identidad
        FROM matricula m
        JOIN grado g ON g.id_grado = m.id_grado
        JOIN nivel n ON n.id_nivel = g.id_nivel
        JOIN anio_escolar a ON a.id_anio_escolar = m.id_anio_escolar
        JOIN persona p ON p.id_persona = m.id_estudiante
        WHERE m.id_estudiante = :id_est AND m.id_anio_escolar = :id_anio
          AND m.fecha_eliminacion IS NULL
    """), {"id_est": id_estudiante, "id_anio": id_anio}).mappings().first()
    return dict(row) if row else None


def obtener_matricula(db: Session, id_matricula: int):
    row = db.execute(text("""
        SELECT m.*, g.nombre_grado, n.nombre_nivel, a.nombre_anio,
               p.nombres, p.apellidos, p.numero_documento_identidad
        FROM matricula m
        JOIN grado g ON g.id_grado = m.id_grado
        JOIN nivel n ON n.id_nivel = g.id_nivel
        JOIN anio_escolar a ON a.id_anio_escolar = m.id_anio_escolar
        JOIN persona p ON p.id_persona = m.id_estudiante
        WHERE m.id_matricula = :id AND m.fecha_eliminacion IS NULL
    """), {"id": id_matricula}).mappings().first()
    return dict(row) if row else None


def crear_matricula(db: Session, id_anio: int, id_estudiante: int, data: dict) -> int:
    id_m = db.execute(text("""
        INSERT INTO matricula (
            id_anio_escolar, id_estudiante, id_grado, id_grupo,
            fecha_matricula, tipo_matricula, estado_matricula,
            resultado_final, promovido, observaciones, fecha_estado,
            valor_matricula, estado_pago
        ) VALUES (
            :id_anio, :id_est, :id_grado, :id_grupo,
            :fecha_matricula, :tipo_matricula, :estado_matricula,
            :resultado_final, :promovido, :observaciones, :fecha_estado,
            :valor_matricula, :estado_pago
        ) RETURNING id_matricula
    """), {"id_anio": id_anio, "id_est": id_estudiante, **data}).scalar()
    db.commit()
    return id_m


def actualizar_matricula(db: Session, id_matricula: int, data: dict):
    db.execute(text("""
        UPDATE matricula SET
            id_grado=:id_grado, id_grupo=:id_grupo,
            fecha_matricula=:fecha_matricula, tipo_matricula=:tipo_matricula,
            estado_matricula=:estado_matricula, resultado_final=:resultado_final,
            promovido=:promovido, observaciones=:observaciones,
            fecha_estado=:fecha_estado, valor_matricula=:valor_matricula,
            estado_pago=:estado_pago
        WHERE id_matricula=:id
    """), {**data, "id": id_matricula})
    db.commit()


def eliminar_matricula(db: Session, id_matricula: int):
    db.execute(text("""
        UPDATE matricula SET fecha_eliminacion=:now WHERE id_matricula=:id
    """), {"now": datetime.now(), "id": id_matricula})
    db.commit()


# ══════════════════════════════════════════════════════════════════════════════
# ACUDIENTES
# ══════════════════════════════════════════════════════════════════════════════

def listar_acudientes(db: Session, id_matricula: int):
    rows = db.execute(text("""
        SELECT p.id_persona, p.numero_documento_identidad,
               p.nombres, p.apellidos, p.email, p.telefono,
               ma.parentesco, ma.es_principal
        FROM matricula_acudiente ma
        JOIN persona p ON p.id_persona = ma.id_persona
        WHERE ma.id_matricula = :id
        ORDER BY ma.es_principal DESC, p.apellidos
    """), {"id": id_matricula}).mappings().all()
    return [dict(r) for r in rows]


def esta_vinculado_acudiente(db: Session, id_matricula: int, id_persona: int) -> bool:
    return db.execute(text("""
        SELECT 1 FROM matricula_acudiente
        WHERE id_matricula=:id_m AND id_persona=:id_p
    """), {"id_m": id_matricula, "id_p": id_persona}).first() is not None


def vincular_acudiente(db: Session, id_matricula: int, id_persona: int,
                       parentesco: str, es_principal: bool):
    db.execute(text("""
        INSERT INTO matricula_acudiente (id_matricula, id_persona, parentesco, es_principal)
        VALUES (:id_m, :id_p, :parentesco, :es_principal)
        ON CONFLICT DO NOTHING
    """), {"id_m": id_matricula, "id_p": id_persona,
           "parentesco": parentesco, "es_principal": es_principal})
    db.commit()


def actualizar_acudiente(db: Session, id_matricula: int, id_persona: int,
                         parentesco: str, es_principal: bool):
    db.execute(text("""
        UPDATE matricula_acudiente SET parentesco=:parentesco, es_principal=:es_principal
        WHERE id_matricula=:id_m AND id_persona=:id_p
    """), {"id_m": id_matricula, "id_p": id_persona,
           "parentesco": parentesco, "es_principal": es_principal})
    db.commit()


def desvincular_acudiente(db: Session, id_matricula: int, id_persona: int):
    db.execute(text("""
        DELETE FROM matricula_acudiente
        WHERE id_matricula=:id_m AND id_persona=:id_p
    """), {"id_m": id_matricula, "id_p": id_persona})
    db.commit()


def guardar_persona(db: Session, data: dict, id_persona: Optional[int] = None) -> int:
    campos = [
        "tipo_documento_identidad","numero_documento_identidad","nombres","apellidos",
        "fecha_nacimiento","estado_civil","pais_residencia","departamento_residencia",
        "ciudad_residencia","direccion","telefono","email","tipo_sangre",
    ]
    p = {k: data.get(k) for k in campos}
    if id_persona:
        db.execute(text("""
            UPDATE persona SET
                tipo_documento_identidad=:tipo_documento_identidad,
                numero_documento_identidad=:numero_documento_identidad,
                nombres=:nombres, apellidos=:apellidos,
                fecha_nacimiento=:fecha_nacimiento, estado_civil=:estado_civil,
                pais_residencia=:pais_residencia,
                departamento_residencia=:departamento_residencia,
                ciudad_residencia=:ciudad_residencia, direccion=:direccion,
                telefono=:telefono, email=:email, tipo_sangre=:tipo_sangre
            WHERE id_persona=:id
        """), {**p, "id": id_persona})
        db.commit()
        return id_persona
    else:
        id_p = db.execute(text("""
            INSERT INTO persona (
                tipo_documento_identidad,numero_documento_identidad,
                nombres,apellidos,fecha_nacimiento,estado_civil,
                pais_residencia,departamento_residencia,ciudad_residencia,
                direccion,telefono,email,tipo_sangre
            ) VALUES (
                :tipo_documento_identidad,:numero_documento_identidad,
                :nombres,:apellidos,:fecha_nacimiento,:estado_civil,
                :pais_residencia,:departamento_residencia,:ciudad_residencia,
                :direccion,:telefono,:email,:tipo_sangre
            ) RETURNING id_persona
        """), p).scalar()
        db.commit()
        return id_p
