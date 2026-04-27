from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.modules.administracion.gestion_matricula.schemas import (
    MatriculaCreate,
    MatriculaResponse,
    EstudianteInfo,
    AcudienteCreate,
    AcudienteResponse,
    GrupoDisponibleResponse,
    AnioActivoResponse,
    ResumenMatricula
)
from app.modules.administracion.gestion_matricula import service
from app.modules.administracion.gestion_matricula import repository

router = APIRouter()

# Sub-router para matrículas
matricula_router = APIRouter(prefix="/matricula", tags=["Matrícula"])

# Sub-router para acudientes
acudiente_router = APIRouter(prefix="/matricula/acudiente", tags=["Acudientes"])


def _construir_matricula_response(mat) -> MatriculaResponse:
    """
    Construye un MatriculaResponse completo poblando los campos relacionados
    si están disponibles (joinedload los carga automáticamente).
    """
    # Datos básicos
    response_data = {
        "id_matricula": mat.id_matricula,
        "id_estudiante": mat.id_estudiante,
        "id_grupo": mat.id_grupo,
        "id_anio_escolar": mat.id_anio_escolar,
        "fecha_matricula": mat.fecha_matricula,
        "estado": mat.estado,
        "id_acudiente": mat.id_acudiente
    }

    # Poblar estudiante si está cargado (joinedload)
    estudiante_data = None
    if hasattr(mat, 'estudiante') and mat.estudiante:
        persona_est = getattr(mat.estudiante, 'persona', None)
        if persona_est:
            estudiante_rel = getattr(mat.estudiante, 'estudiante', None)
            estudiante_data = EstudianteInfo(
                id_persona=persona_est.id_persona,
                numero_documento_identidad=persona_est.numero_documento_identidad,
                nombres=persona_est.nombres,
                apellidos=persona_est.apellidos,
                fecha_nacimiento=persona_est.fecha_nacimiento,
                email=persona_est.email,
                fecha_ingreso=estudiante_rel.fecha_ingreso if estudiante_rel else None,
                alergias=estudiante_rel.alergias if estudiante_rel else None
            )
    response_data["estudiante"] = estudiante_data

    # Poblar grupo si está cargado (joinedload)
    grupo_data = None
    if hasattr(mat, 'grupo') and mat.grupo:
        grupo = mat.grupo
        nombre_docente = None
        if hasattr(grupo, 'docente_titular') and grupo.docente_titular:
            docente = grupo.docente_titular
            if hasattr(docente, 'persona') and docente.persona:
                nombre_docente = f"{docente.persona.nombres} {docente.persona.apellidos}"

        capacidad_maxima = getattr(grupo, 'capacidad_maxima', 40)
        grupo_data = GrupoDisponibleResponse(
            id_grupo=grupo.id_grupo,
            nombre_grupo=grupo.nombre_grupo,
            nombre_grado=grupo.grado.nombre_grado if grupo.grado else "N/A",
            id_grado=grupo.id_grado,
            capacidad_maxima=capacidad_maxima,
            matriculas_actuales=0,  # No disponible en este contexto sin query adicional
            cupos_disponibles=0,
            nombre_docente_titular=nombre_docente
        )
    response_data["grupo"] = grupo_data

    # Poblar acudiente si está cargado y existe
    acudiente_data = None
    if mat.id_acudiente and hasattr(mat, 'acudiente') and mat.acudiente:
        acud = mat.acudiente
        acudiente_data = AcudienteResponse(
            id_persona=acud.id_persona,
            numero_documento_identidad=acud.numero_documento_identidad,
            nombres=acud.nombres,
            apellidos=acud.apellidos,
            telefono=acud.telefono,
            email=acud.email
        )
    response_data["acudiente"] = acudiente_data

    return MatriculaResponse(**response_data)


# =========================
# ENDPOINTS DE MATRÍCULA
# =========================

@matricula_router.get(
    "/anio-activo",
    response_model=AnioActivoResponse,
    summary="Verificar año escolar activo"
)
def verificar_anio_activo(db: Session = Depends(get_db)):
    """
    Verifica si existe un año escolar activo para permitir matrículas.
    
    Debe llamarse antes de iniciar el proceso de matrícula para obtener
    el ID del año escolar actual y validar que se permiten inscripciones.
    
    - **Retorna**: Información del año escolar activo
    - **Error 400**: Si no hay un año escolar activo configurado
    """
    return service.servicio_verificar_anio_activo(db)


@matricula_router.get(
    "/buscar-estudiante/{numero_documento}",
    response_model=EstudianteInfo,
    summary="Buscar estudiante por documento"
)
def buscar_estudiante(numero_documento: str, db: Session = Depends(get_db)):
    """
    Busca un estudiante por su número de documento de identidad.
    
    Si el estudiante existe, retorna su información completa incluyendo
    datos de su registro como estudiante (fecha de ingreso, alergias).
    
    - **numero_documento**: Número de documento de identidad
    - **Retorna**: Información del estudiante encontrado
    - **Error 404**: Si no existe un estudiante con ese documento
    """
    return service.servicio_buscar_estudiante(db, numero_documento)


@matricula_router.get(
    "/grupos-disponibles",
    response_model=List[GrupoDisponibleResponse],
    summary="Obtener grupos con cupos disponibles"
)
def obtener_grupos_disponibles(
    id_anio_escolar: Optional[int] = None,
    db: Session = Depends(get_db)
):
    """
    Obtiene los grupos con cupos disponibles.
    
    Si no se proporciona `id_anio_escolar`, automáticamente usa el año activo.
    Cada grupo incluye información de capacidad, matrículas actuales y docente titular.
    
    - **id_anio_escolar**: ID del año escolar (opcional, usa el activo si no se proporciona)
    - **Retorna**: Lista de grupos con cupos disponibles
    - **Error 404**: Si no hay grupos con cupos disponibles
    """
    if id_anio_escolar is None:
        anio_activo = service.servicio_verificar_anio_activo(db)
        id_anio_escolar = anio_activo.id_anio_escolar

    return service.servicio_obtener_grupos_disponibles(db, id_anio_escolar)


@matricula_router.post(
    "/",
    response_model=MatriculaResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Registrar nueva matrícula"
)
def registrar_matricula(matricula: MatriculaCreate, db: Session = Depends(get_db)):
    """
    Registra una nueva matrícula para un estudiante en un grupo del año escolar activo.
    
    Realiza las siguientes validaciones:
    - Que exista un año escolar activo
    - Que el estudiante no esté ya matriculado en el año actual
    - Que el grupo tenga cupos disponibles
    - Que el acudiente exista (si se proporciona id_acudiente)
    
    - **matricula**: Datos de la matrícula (id_estudiante, id_grupo, id_acudiente opcional)
    - **Retorna**: La matrícula creada con su ID generado
    - **Error 400**: Si no hay año activo o el grupo no tiene cupos
    - **Error 404**: Si el estudiante o acudiente no existen
    - **Error 409**: Si el estudiante ya está matriculado en el año actual
    """
    return service.servicio_registrar_matricula(db, matricula)


@matricula_router.get(
    "/resumen",
    response_model=ResumenMatricula,
    summary="Obtener resumen de matrícula"
)
def obtener_resumen_matricula(
    id_estudiante: int,
    id_grupo: int,
    id_acudiente: Optional[int] = None,
    db: Session = Depends(get_db)
):
    """
    Obtiene un resumen de la matrícula antes de confirmar.
    
    Incluye información completa del estudiante, grupo, acudiente (si aplica)
    y año escolar activo. Útil para mostrar una vista previa al usuario
    antes de confirmar la matrícula.
    
    - **id_estudiante**: ID del estudiante (persona.id_persona)
    - **id_grupo**: ID del grupo seleccionado
    - **id_acudiente**: ID del acudiente (opcional)
    - **Retorna**: Resumen completo de la matrícula
    - **Error 404**: Si el estudiante o grupo no existen
    """
    return service.servicio_obtener_resumen_matricula(
        db, id_estudiante, id_grupo, id_acudiente
    )


@matricula_router.get(
    "/",
    response_model=List[MatriculaResponse],
    summary="Listar matrículas del año activo"
)
def listar_matriculas(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """
    Lista todas las matrículas del año escolar activo con paginación.
    
    - **skip**: Cantidad de registros a saltar (para paginación)
    - **limit**: Cantidad máxima de registros a retornar
    - **Retorna**: Lista de matrículas con información básica
    - **Error 400**: Si no hay un año escolar activo
    """
    anio_activo = service.servicio_verificar_anio_activo(db)

    matriculas = repository.get_matriculas_anio(
        db, anio_activo.id_anio_escolar, skip, limit
    )

    return [_construir_matricula_response(mat) for mat in matriculas]


# =========================
# ENDPOINTS DE ACUDIENTES
# =========================

@acudiente_router.get(
    "/{numero_documento}",
    response_model=AcudienteResponse,
    summary="Buscar acudiente por documento",
    responses={404: {"description": "Acudiente no encontrado"}}
)
def buscar_acudiente(numero_documento: str, db: Session = Depends(get_db)):
    """
    Busca una persona por su documento para usar como acudiente.
    
    Retorna la información de la persona si existe. Esta ruta se usa
    para verificar si un acudiente ya está registrado antes de crearlo.
    
    - **numero_documento**: Número de documento de identidad del acudiente
    - **Retorna**: Información del acudiente encontrado
    - **Error 404**: Si no existe una persona con ese documento
    """
    resultado = service.servicio_buscar_acudiente(db, numero_documento)

    if resultado is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No se encontró una persona con el documento {numero_documento}."
        )

    return resultado


@acudiente_router.post(
    "/",
    response_model=AcudienteResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Crear nuevo acudiente"
)
def crear_acudiente(acudiente: AcudienteCreate, db: Session = Depends(get_db)):
    """
    Crea una nueva persona para usar como acudiente en el proceso de matrícula.
    
    Registra una nueva persona en la base de datos con los datos proporcionados.
    Se usa cuando el acudiente del estudiante no está registrado en el sistema.
    
    - **acudiente**: Datos del acudiente (documento, nombres, apellidos, etc.)
    - **Retorna**: El acudiente creado con su ID generado
    - **Error 409**: Si ya existe una persona con ese documento
    """
    return service.servicio_crear_acudiente(db, acudiente)


# =========================
# REGISTRO DE SUB-ROUTERS
# =========================
router.include_router(matricula_router)
router.include_router(acudiente_router)
