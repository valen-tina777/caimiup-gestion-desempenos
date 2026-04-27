from datetime import date
from typing import Optional, List, Tuple

from sqlalchemy.orm import Session, joinedload
from sqlalchemy import func

from app.core.models import (
    Matricula, Persona, Estudiante, Grupo, AnioEscolar, Grado, Docente
)


def get_anio_activo(db: Session) -> Optional[AnioEscolar]:
    """
    Obtiene el año escolar actualmente activo.
    
    Retorna el registro de AnioEscolar donde es_anio_actual es verdadero.
    """
    return db.query(AnioEscolar).filter(AnioEscolar.es_anio_actual == 1).first()


def buscar_estudiante_por_documento(db: Session, numero_documento: str) -> Optional[Persona]:
    """
    Busca una persona que sea estudiante por su número de documento.
    
    Realiza un JOIN entre Persona y Estudiante para asegurar que la persona
    esté registrada como estudiante.
    """
    return (
        db.query(Persona)
        .join(Estudiante, Persona.id_persona == Estudiante.id_persona)
        .filter(Persona.numero_documento_identidad == numero_documento)
        .first()
    )


def buscar_estudiante_por_id(db: Session, id_persona: int) -> Optional[Persona]:
    """
    Busca una persona que sea estudiante por su ID.
    
    Realiza un JOIN entre Persona y Estudiante para asegurar que la persona
    esté registrada como estudiante.
    """
    return (
        db.query(Persona)
        .join(Estudiante, Persona.id_persona == Estudiante.id_persona)
        .filter(Persona.id_persona == id_persona)
        .first()
    )


def get_grupos_disponibles_anio(db: Session, id_anio_escolar: int) -> List[dict]:
    """
    Obtiene todos los grupos del año actual con información de capacidad.
    
    Retorna lista de diccionarios con datos del grupo y cupos disponibles.
    Solo incluye grupos que tienen al menos un cupo disponible.
    """
    # Query grupos del año con grado y docente
    grupos = (
        db.query(Grupo)
        .options(
            joinedload(Grupo.grado),
            joinedload(Grupo.docente_titular).joinedload(Docente.persona)
        )
        .filter(Grupo.id_anio_escolar == id_anio_escolar)
        .all()
    )

    resultados = []
    for grupo in grupos:
        # Contar matrículas activas en este grupo
        matriculas_count = (
            db.query(func.count(Matricula.id_matricula))
            .filter(
                Matricula.id_grupo == grupo.id_grupo,
                Matricula.estado == "Activa"
            )
            .scalar()
        )

        capacidad_maxima = getattr(grupo, 'capacidad_maxima', 40)  # Default 40 si no existe
        cupos_disponibles = capacidad_maxima - matriculas_count

        # Nombre del docente titular
        nombre_docente = None
        if grupo.docente_titular and grupo.docente_titular.persona:
            nombre_docente = (
                f"{grupo.docente_titular.persona.nombres} {grupo.docente_titular.persona.apellidos}"
            )

        resultados.append({
            "id_grupo": grupo.id_grupo,
            "nombre_grupo": grupo.nombre_grupo,
            "nombre_grado": grupo.grado.nombre_grado if grupo.grado else "N/A",
            "id_grado": grupo.id_grado,
            "capacidad_maxima": capacidad_maxima,
            "matriculas_actuales": matriculas_count,
            "cupos_disponibles": cupos_disponibles,
            "nombre_docente_titular": nombre_docente,
            "tiene_cupos": cupos_disponibles > 0
        })

    # Solo retornar grupos con cupos disponibles
    return [g for g in resultados if g["tiene_cupos"]]


def buscar_acudiente_por_documento(db: Session, numero_documento: str) -> Optional[Persona]:
    """
    Busca una persona por su número de documento para usar como acudiente.
    
    Busca en toda la tabla Persona sin filtrar por tipo (puede ser cualquier persona).
    """
    return (
        db.query(Persona)
        .filter(Persona.numero_documento_identidad == numero_documento)
        .first()
    )


def buscar_acudiente_por_id(db: Session, id_persona: int) -> Optional[Persona]:
    """
    Busca una persona por su ID para usar como acudiente.

    Regla de Negocio #6: El acudiente es opcional pero si se proporciona,
    debe existir en la tabla persona.
    """
    return (
        db.query(Persona)
        .filter(Persona.id_persona == id_persona)
        .first()
    )


def validar_grupo_pertenece_a_anio(db: Session, id_grupo: int, id_anio_escolar: int) -> Optional[Grupo]:
    """
    Valida que un grupo pertenezca a un año escolar específico.

    Regla de Negocio #4: El grupo seleccionado debe pertenecer al año escolar activo.
    No se puede matricular en un grupo de un año anterior o futuro.

    Retorna el Grupo si pertenece al año, None en caso contrario.
    """
    return (
        db.query(Grupo)
        .options(
            joinedload(Grupo.grado),
            joinedload(Grupo.docente_titular).joinedload(Docente.persona)
        )
        .filter(
            Grupo.id_grupo == id_grupo,
            Grupo.id_anio_escolar == id_anio_escolar
        )
        .first()
    )


def validar_fecha_dentro_rango_anio(
    db: Session, id_anio_escolar: int, fecha: date
) -> Optional[AnioEscolar]:
    """
    Valida que una fecha esté dentro del rango del año escolar.

    Regla de Negocio #7: La fecha de matrícula debe estar dentro del rango
    del año escolar (fecha_inicio a fecha_fin).

    Retorna el AnioEscolar si la fecha es válida, None si está fuera de rango.
    """
    return (
        db.query(AnioEscolar)
        .filter(
            AnioEscolar.id_anio_escolar == id_anio_escolar,
            AnioEscolar.fecha_inicio <= fecha,
            AnioEscolar.fecha_fin >= fecha
        )
        .first()
    )


def grupo_tiene_cupos(
    db: Session, id_grupo: int, capacidad_maxima: Optional[int] = None
) -> tuple[bool, int, int]:
    """
    Verifica si un grupo tiene cupos disponibles de forma eficiente.

    Regla de Negocio #2: Cada grupo tiene capacidad máxima (default 40).
    No se puede matricular si el grupo está lleno.

    Retorna una tupla: (tiene_cupos, cupos_disponibles, capacidad_maxima)
    """
    # Contar matrículas activas en este grupo
    matriculas_count = (
        db.query(func.count(Matricula.id_matricula))
        .filter(
            Matricula.id_grupo == id_grupo,
            Matricula.estado == "Activa"
        )
        .scalar()
    )

    # Obtener la capacidad del grupo si no se proporcionó
    if capacidad_maxima is None:
        grupo = db.query(Grupo).filter(Grupo.id_grupo == id_grupo).first()
        if grupo:
            capacidad_maxima = getattr(grupo, 'capacidad_maxima', 40)
        else:
            capacidad_maxima = 40

    cupos_disponibles = capacidad_maxima - matriculas_count
    tiene_cupos = cupos_disponibles > 0

    return tiene_cupos, cupos_disponibles, capacidad_maxima


def estudiante_ya_matriculado_anio(
    db: Session, id_estudiante: int, id_anio_escolar: int
) -> bool:
    """
    Verifica si un estudiante ya está matriculado en el año actual con estado Activa.
    
    Retorna True si ya existe una matrícula activa para ese estudiante en el año.
    """
    matricula = (
        db.query(Matricula)
        .filter(
            Matricula.id_estudiante == id_estudiante,
            Matricula.id_anio_escolar == id_anio_escolar,
            Matricula.estado == "Activa"
        )
        .first()
    )
    return matricula is not None


def create_matricula(
    db: Session,
    id_estudiante: int,
    id_grupo: int,
    id_anio_escolar: int,
    id_acudiente: Optional[int] = None
) -> Matricula:
    """
    Crea una nueva matrícula en la base de datos.
    
    La fecha de matrícula se establece como la fecha actual y el estado como 'Activa'.
    """
    nueva_matricula = Matricula(
        id_estudiante=id_estudiante,
        id_grupo=id_grupo,
        id_anio_escolar=id_anio_escolar,
        id_acudiente=id_acudiente,
        fecha_matricula=date.today(),
        estado="Activa"
    )

    db.add(nueva_matricula)
    db.commit()
    db.refresh(nueva_matricula)

    return nueva_matricula


def create_persona_acudiente(db: Session, datos_acudiente: dict) -> Persona:
    """
    Crea una nueva persona en la base de datos para usar como acudiente.
    
    El estado se establece como 'activo' por defecto.
    """
    nueva_persona = Persona(
        tipo_documento_identidad=datos_acudiente["tipo_documento_identidad"],
        numero_documento_identidad=datos_acudiente["numero_documento_identidad"],
        nombres=datos_acudiente["nombres"],
        apellidos=datos_acudiente["apellidos"],
        fecha_nacimiento=datos_acudiente["fecha_nacimiento"],
        telefono=datos_acudiente.get("telefono"),
        email=datos_acudiente.get("email"),
        estado="activo"
    )

    db.add(nueva_persona)
    db.commit()
    db.refresh(nueva_persona)

    return nueva_persona


def get_matricula_by_id(db: Session, id_matricula: int) -> Optional[Matricula]:
    """
    Obtiene una matrícula por su ID con relaciones cargadas de forma eager.
    
    Carga las relaciones estudiante y grupo con sus datos relacionados.
    """
    return (
        db.query(Matricula)
        .options(
            joinedload(Matricula.estudiante).joinedload(Estudiante.persona),
            joinedload(Matricula.grupo).joinedload(Grupo.grado),
        )
        .filter(Matricula.id_matricula == id_matricula)
        .first()
    )


def get_matriculas_anio(
    db: Session, id_anio_escolar: int, skip: int = 0, limit: int = 100
) -> List[Matricula]:
    """
    Obtiene todas las matrículas de un año escolar con paginación.
    
    Carga las relaciones estudiante y grupo con sus datos relacionados.
    """
    return (
        db.query(Matricula)
        .options(
            joinedload(Matricula.estudiante).joinedload(Estudiante.persona),
            joinedload(Matricula.grupo).joinedload(Grupo.grado),
        )
        .filter(Matricula.id_anio_escolar == id_anio_escolar)
        .offset(skip)
        .limit(limit)
        .all()
    )
