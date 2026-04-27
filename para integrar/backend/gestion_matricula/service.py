from datetime import date
from typing import Optional, List

from sqlalchemy.orm import Session
from fastapi import HTTPException, status

from app.core.models import Persona, Estudiante
from app.modules.administracion.gestion_matricula import repository
from app.modules.administracion.gestion_matricula.schemas import (
    MatriculaCreate,
    MatriculaResponse,
    AcudienteCreate,
    AcudienteResponse,
    EstudianteInfo,
    GrupoDisponibleResponse,
    AnioActivoResponse,
    ResumenMatricula
)


def servicio_verificar_anio_activo(db: Session) -> AnioActivoResponse:
    """
    Verifica y retorna el año escolar activo.

    Regla de Negocio #1: Solo puede existir UN año escolar con es_anio_actual = 1.
    No se pueden hacer matrículas sin un año activo.

    Lanza un error 400 si no existe un año escolar activo,
    ya que es requisito para realizar matrículas.
    """
    anio = repository.get_anio_activo(db)

    if not anio:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "No hay un año escolar activo. "
                "Debe activar un año escolar antes de realizar matrículas."
            )
        )

    return AnioActivoResponse(
        id_anio_escolar=anio.id_anio_escolar,
        anio=anio.fecha_inicio.year,
        fecha_inicio=anio.fecha_inicio,
        fecha_fin=anio.fecha_fin,
        es_anio_actual=bool(anio.es_anio_actual)
    )


def servicio_buscar_estudiante(db: Session, numero_documento: str) -> EstudianteInfo:
    """
    Busca un estudiante por su número de documento de identidad.

    Regla de Negocio #5: El estudiante debe estar registrado en la tabla estudiante
    y debe tener una persona asociada con datos completos.

    Lanza un error 404 si no se encuentra un estudiante registrado
    con el documento proporcionado.
    """
    estudiante = repository.buscar_estudiante_por_documento(db, numero_documento)

    if not estudiante:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=(
                f"No se encontró un estudiante registrado "
                f"con el documento {numero_documento}."
            )
        )

    return EstudianteInfo(
        id_persona=estudiante.id_persona,
        numero_documento_identidad=estudiante.numero_documento_identidad,
        nombres=estudiante.nombres,
        apellidos=estudiante.apellidos,
        fecha_nacimiento=estudiante.fecha_nacimiento,
        email=estudiante.email,
        fecha_ingreso=estudiante.estudiante.fecha_ingreso if estudiante.estudiante else None,
        alergias=estudiante.estudiante.alergias if estudiante.estudiante else None
    )


def servicio_buscar_estudiante_por_id(db: Session, id_persona: int) -> EstudianteInfo:
    """
    Busca un estudiante por su ID de persona.

    Regla de Negocio #5: El estudiante debe existir en la tabla estudiante
    con una persona asociada.

    Lanza un error 404 si no se encuentra un estudiante registrado
    con el ID proporcionado.
    """
    estudiante = repository.buscar_estudiante_por_id(db, id_persona)

    if not estudiante:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No se encontró un estudiante registrado con el ID {id_persona}."
        )

    return EstudianteInfo(
        id_persona=estudiante.id_persona,
        numero_documento_identidad=estudiante.numero_documento_identidad,
        nombres=estudiante.nombres,
        apellidos=estudiante.apellidos,
        fecha_nacimiento=estudiante.fecha_nacimiento,
        email=estudiante.email,
        fecha_ingreso=estudiante.estudiante.fecha_ingreso if estudiante.estudiante else None,
        alergias=estudiante.estudiante.alergias if estudiante.estudiante else None
    )


def servicio_obtener_grupos_disponibles(
    db: Session, id_anio_escolar: int
) -> List[GrupoDisponibleResponse]:
    """
    Obtiene los grupos con cupos disponibles para un año escolar.

    Regla de Negocio #2: Solo se muestran grupos con cupos disponibles.
    Cupos = capacidad_maxima - matrículas_activas (default 40 si no definida).

    Lanza un error 404 si no hay grupos disponibles con cupos.
    """
    grupos = repository.get_grupos_disponibles_anio(db, id_anio_escolar)

    if not grupos:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=(
                "No hay grupos disponibles con cupos "
                "para el año escolar actual."
            )
        )

    return [GrupoDisponibleResponse(**grupo) for grupo in grupos]


def servicio_buscar_acudiente(
    db: Session, numero_documento: str
) -> Optional[AcudienteResponse]:
    """
    Busca un acudiente por su número de documento.

    Regla de Negocio #6: El acudiente es opcional, pero si se proporciona,
    debe existir como persona en la base de datos.

    Retorna None si no existe una persona con ese documento.
    """
    acudiente = repository.buscar_acudiente_por_documento(db, numero_documento)

    if not acudiente:
        return None

    return AcudienteResponse(
        id_persona=acudiente.id_persona,
        numero_documento_identidad=acudiente.numero_documento_identidad,
        nombres=acudiente.nombres,
        apellidos=acudiente.apellidos,
        telefono=acudiente.telefono,
        email=acudiente.email
    )


def servicio_buscar_acudiente_por_id(
    db: Session, id_persona: int
) -> Optional[AcudienteResponse]:
    """
    Busca un acudiente por su ID de persona.

    Regla de Negocio #6: El acudiente es opcional pero debe ser válido.

    Retorna None si no existe una persona con ese ID.
    """
    acudiente = repository.buscar_acudiente_por_id(db, id_persona)

    if not acudiente:
        return None

    return AcudienteResponse(
        id_persona=acudiente.id_persona,
        numero_documento_identidad=acudiente.numero_documento_identidad,
        nombres=acudiente.nombres,
        apellidos=acudiente.apellidos,
        telefono=acudiente.telefono,
        email=acudiente.email
    )


def servicio_crear_acudiente(db: Session, acudiente_data: AcudienteCreate) -> AcudienteResponse:
    """
    Crea una nueva persona para usar como acudiente.

    Regla de Negocio #6: Si se proporciona un acudiente nuevo, se crea
    como persona en la base de datos.

    Valida que no exista ya una persona con el mismo documento.
    Lanza un error 409 si ya existe.
    """
    # Verificar que no exista ya una persona con ese documento
    existente = repository.buscar_acudiente_por_documento(
        db, acudiente_data.numero_documento_identidad
    )
    if existente:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=(
                f"Ya existe una persona con el documento "
                f"{acudiente_data.numero_documento_identidad}."
            )
        )

    datos_dict = acudiente_data.model_dump()
    persona = repository.create_persona_acudiente(db, datos_dict)

    return AcudienteResponse(
        id_persona=persona.id_persona,
        numero_documento_identidad=persona.numero_documento_identidad,
        nombres=persona.nombres,
        apellidos=persona.apellidos,
        telefono=persona.telefono,
        email=persona.email
    )


def servicio_validar_matricula(
    db: Session,
    id_estudiante: int,
    id_grupo: int,
    id_anio_escolar: int,
    fecha_matricula: Optional[date] = None
) -> dict:
    """
    Valida que se pueda realizar la matrícula con TODAS las reglas de negocio.

    Regla de Negocio #3: Matrícula única por año - Un estudiante NO puede tener
    más de UNA matrícula activa en el mismo año escolar.

    Regla de Negocio #4: Grupo debe pertenecer al año activo - No se puede
    matricular en un grupo de un año anterior.

    Regla de Negocio #2: Capacidad máxima de grupos - No se puede matricular
    si el grupo está lleno.

    Regla de Negocio #7: Fechas coherentes - La fecha de matrícula debe estar
    dentro del rango del año escolar (fecha_inicio a fecha_fin).

    Retorna un diccionario con información del grupo validado si todo es correcto.
    Lanza HTTPException con el código de error correspondiente si alguna validación falla.
    """
    # ==========================================
    # Validación #3: Matrícula Única por Año
    # ==========================================
    if repository.estudiante_ya_matriculado_anio(db, id_estudiante, id_anio_escolar):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=(
                "El estudiante ya se encuentra matriculado "
                "para el año escolar actual con estado Activa. "
                "No se permiten matrículas duplicadas."
            )
        )

    # ==========================================
    # Validación #4: Grupo pertenece al Año Activo
    # ==========================================
    grupo = repository.validar_grupo_pertenece_a_anio(db, id_grupo, id_anio_escolar)

    if not grupo:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                f"El grupo con ID {id_grupo} no pertenece al año escolar activo "
                f"(ID: {id_anio_escolar}). "
                "No se puede matricular en un grupo de un año diferente."
            )
        )

    # ==========================================
    # Validación #2: Capacidad Máxima del Grupo
    # ==========================================
    tiene_cupos, cupos_disponibles, capacidad_maxima = repository.grupo_tiene_cupos(
        db, id_grupo
    )

    if not tiene_cupos:
        # Calcular matrículas actuales para el mensaje de error
        matriculas_actuales = capacidad_maxima - cupos_disponibles
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                f"El grupo '{grupo.nombre_grupo}' está lleno "
                f"({matriculas_actuales}/{capacidad_maxima} cupos). "
                "Seleccione otro grupo con disponibilidad."
            )
        )

    # ==========================================
    # Validación #7: Fecha dentro del Rango del Año Escolar
    # ==========================================
    fecha_a_validar = fecha_matricula or date.today()

    anio_rango = repository.validar_fecha_dentro_rango_anio(
        db, id_anio_escolar, fecha_a_validar
    )

    if not anio_rango:
        anio_activo = repository.get_anio_activo(db)
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                f"La fecha de matrícula ({fecha_a_validar}) está fuera del rango "
                f"del año escolar ({anio_activo.fecha_inicio} a {anio_activo.fecha_fin}). "
                "No se permiten matrículas fuera del período académico activo."
            )
        )

    # Construir información del grupo para retorno
    nombre_docente = None
    if grupo.docente_titular and grupo.docente_titular.persona:
        nombre_docente = (
            f"{grupo.docente_titular.persona.nombres} {grupo.docente_titular.persona.apellidos}"
        )

    return {
        "id_grupo": grupo.id_grupo,
        "nombre_grupo": grupo.nombre_grupo,
        "nombre_grado": grupo.grado.nombre_grado if grupo.grado else "N/A",
        "id_grado": grupo.id_grado,
        "capacidad_maxima": capacidad_maxima,
        "matriculas_actuales": capacidad_maxima - cupos_disponibles,
        "cupos_disponibles": cupos_disponibles,
        "nombre_docente_titular": nombre_docente,
        "tiene_cupos": tiene_cupos
    }


def servicio_registrar_matricula(db: Session, matricula_data: MatriculaCreate) -> MatriculaResponse:
    """
    Registra una nueva matrícula con TODAS las validaciones de negocio.

    Flujo completo de validación:
    1. Verificar que exista un año escolar activo (Regla #1)
    2. Validar que el estudiante existe y está registrado (Regla #5)
    3. Validar matrícula: duplicados, grupo, capacidad, fechas (Reglas #2, #3, #4, #7)
    4. Validar que el acudiente exista si se proporciona (Regla #6)
    5. Crear la matrícula con fecha actual dentro del rango válido

    Retorna la matrícula creada con su ID generado.
    """
    # ==========================================
    # Paso 1: Verificar año escolar activo
    # Regla #1: Año Escolar Activo Único
    # ==========================================
    anio_activo = servicio_verificar_anio_activo(db)

    # ==========================================
    # Paso 2: Validar existencia del estudiante
    # Regla #5: Estudiante debe existir
    # ==========================================
    servicio_buscar_estudiante_por_id(db, matricula_data.id_estudiante)

    # ==========================================
    # Paso 3: Validaciones completas de matrícula
    # Reglas #2, #3, #4, #7
    # ==========================================
    servicio_validar_matricula(
        db,
        matricula_data.id_estudiante,
        matricula_data.id_grupo,
        anio_activo.id_anio_escolar
    )

    # ==========================================
    # Paso 4: Validar acudiente si se proporciona
    # Regla #6: Acudiente opcional pero válido
    # ==========================================
    if matricula_data.id_acudiente is not None:
        acudiente = repository.buscar_acudiente_por_id(db, matricula_data.id_acudiente)
        if not acudiente:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=(
                    f"El acudiente con ID {matricula_data.id_acudiente} no existe. "
                    "Verifique que la persona esté registrada o cree un nuevo acudiente."
                )
            )

    # ==========================================
    # Paso 5: Crear la matrícula
    # La fecha se establece a la fecha actual del sistema.
    # ==========================================
    nueva_matricula = repository.create_matricula(
        db,
        id_estudiante=matricula_data.id_estudiante,
        id_grupo=matricula_data.id_grupo,
        id_anio_escolar=anio_activo.id_anio_escolar,
        id_acudiente=matricula_data.id_acudiente
    )

    return MatriculaResponse(
        id_matricula=nueva_matricula.id_matricula,
        id_estudiante=nueva_matricula.id_estudiante,
        id_grupo=nueva_matricula.id_grupo,
        id_anio_escolar=nueva_matricula.id_anio_escolar,
        fecha_matricula=nueva_matricula.fecha_matricula,
        estado=nueva_matricula.estado,
        id_acudiente=nueva_matricula.id_acudiente
    )


def servicio_obtener_resumen_matricula(
    db: Session,
    id_estudiante: int,
    id_grupo: int,
    id_acudiente: Optional[int] = None
) -> ResumenMatricula:
    """
    Obtiene un resumen de la matrícula antes de confirmar.

    Incluye información completa del estudiante, grupo, acudiente (si aplica)
    y año escolar activo. Útil para mostrar una vista previa al usuario.

    Validaciones:
    - El estudiante debe existir (Regla #5)
    - El grupo debe pertenecer al año activo (Regla #4)
    - El acudiente debe existir si se proporciona (Regla #6)
    """
    # Verificar año activo
    anio_activo = servicio_verificar_anio_activo(db)

    # ==========================================
    # Buscar información del estudiante por ID
    # Regla #5: Estudiante debe existir
    # ==========================================
    estudiante_persona = (
        db.query(Persona)
        .join(Estudiante)
        .filter(Persona.id_persona == id_estudiante)
        .first()
    )

    if not estudiante_persona:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Estudiante no encontrado. Verifique que esté registrado."
        )

    # ==========================================
    # Buscar información del grupo
    # Regla #4: Grupo debe pertenecer al año activo
    # NOTA: Se busca en TODOS los grupos del año, no solo los disponibles,
    # para permitir vista previa incluso si el grupo está lleno (mostrará advertencia).
    # ==========================================
    grupo = repository.validar_grupo_pertenece_a_anio(db, id_grupo, anio_activo.id_anio_escolar)

    if not grupo:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=(
                f"El grupo con ID {id_grupo} no pertenece al año escolar activo. "
                "Seleccione un grupo válido."
            )
        )

    # Calcular cupos del grupo
    tiene_cupos, cupos_disponibles, capacidad_maxima = repository.grupo_tiene_cupos(
        db, id_grupo
    )

    nombre_docente = None
    if grupo.docente_titular and grupo.docente_titular.persona:
        nombre_docente = (
            f"{grupo.docente_titular.persona.nombres} {grupo.docente_titular.persona.apellidos}"
        )

    grupo_info = {
        "id_grupo": grupo.id_grupo,
        "nombre_grupo": grupo.nombre_grupo,
        "nombre_grado": grupo.grado.nombre_grado if grupo.grado else "N/A",
        "id_grado": grupo.id_grado,
        "capacidad_maxima": capacidad_maxima,
        "matriculas_actuales": capacidad_maxima - cupos_disponibles,
        "cupos_disponibles": cupos_disponibles,
        "nombre_docente_titular": nombre_docente,
        "tiene_cupos": tiene_cupos
    }

    # ==========================================
    # Buscar información del acudiente si existe
    # Regla #6: Acudiente opcional pero válido
    # ==========================================
    acudiente_info = None
    if id_acudiente is not None:
        acudiente_persona = repository.buscar_acudiente_por_id(db, id_acudiente)
        if acudiente_persona:
            acudiente_info = AcudienteResponse(
                id_persona=acudiente_persona.id_persona,
                numero_documento_identidad=acudiente_persona.numero_documento_identidad,
                nombres=acudiente_persona.nombres,
                apellidos=acudiente_persona.apellidos,
                telefono=acudiente_persona.telefono,
                email=acudiente_persona.email
            )
        else:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"El acudiente con ID {id_acudiente} no existe."
            )

    # Construir información del estudiante con validación de seguridad
    estudiante_rel = getattr(estudiante_persona, 'estudiante', None)

    return ResumenMatricula(
        estudiante=EstudianteInfo(
            id_persona=estudiante_persona.id_persona,
            numero_documento_identidad=estudiante_persona.numero_documento_identidad,
            nombres=estudiante_persona.nombres,
            apellidos=estudiante_persona.apellidos,
            fecha_nacimiento=estudiante_persona.fecha_nacimiento,
            email=estudiante_persona.email,
            fecha_ingreso=estudiante_rel.fecha_ingreso if estudiante_rel else None,
            alergias=estudiante_rel.alergias if estudiante_rel else None
        ),
        grupo=GrupoDisponibleResponse(**grupo_info),
        acudiente=acudiente_info,
        anio_escolar=anio_activo,
        fecha_matricula=date.today()
    )
