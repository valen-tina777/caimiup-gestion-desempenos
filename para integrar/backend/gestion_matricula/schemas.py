from pydantic import BaseModel, Field
from datetime import date
from typing import Optional, List
from enum import Enum


class EstadoMatriculaEnum(str, Enum):
    """Estados posibles de una matrícula."""
    activa = "Activa"
    cancelada = "Cancelada"
    finalizada = "Finalizada"


# =========================================
# SCHEMAS PARA BÚSQUEDA DE ESTUDIANTE
# =========================================

class BusquedaEstudiante(BaseModel):
    """Schema para buscar estudiante por documento."""
    numero_documento: str = Field(..., description="Número de documento de identidad")


class EstudianteInfo(BaseModel):
    """Información básica de un estudiante."""
    id_persona: int
    numero_documento_identidad: str
    nombres: str
    apellidos: str
    fecha_nacimiento: date
    email: Optional[str] = None
    fecha_ingreso: Optional[date] = None
    alergias: Optional[str] = None

    class Config:
        from_attributes = True


# =========================================
# SCHEMAS PARA ACUDIENTE
# =========================================

class AcudienteCreate(BaseModel):
    """Schema para crear un nuevo acudiente."""
    tipo_documento_identidad: str = Field(..., description="Tipo de documento: CC, TI, CE, PA")
    numero_documento_identidad: str = Field(..., max_length=20, description="Número de documento")
    nombres: str = Field(..., max_length=50)
    apellidos: str = Field(..., max_length=50)
    fecha_nacimiento: date
    telefono: Optional[str] = None
    email: Optional[str] = None


class AcudienteResponse(BaseModel):
    """Información de un acudiente."""
    id_persona: int
    numero_documento_identidad: str
    nombres: str
    apellidos: str
    telefono: Optional[str] = None
    email: Optional[str] = None

    class Config:
        from_attributes = True


# =========================================
# SCHEMAS PARA GRUPO DISPONIBLE
# =========================================

class GrupoDisponibleResponse(BaseModel):
    """Información de un grupo con cupos disponibles."""
    id_grupo: int
    nombre_grupo: str
    nombre_grado: str
    id_grado: int
    capacidad_maxima: Optional[int] = 40
    matriculas_actuales: int
    cupos_disponibles: int
    nombre_docente_titular: Optional[str] = None

    class Config:
        from_attributes = True


# =========================================
# SCHEMAS PARA MATRÍCULA
# =========================================

class MatriculaCreate(BaseModel):
    """Schema para crear una nueva matrícula."""
    id_estudiante: int = Field(..., description="ID del estudiante (persona.id_persona)")
    id_grupo: int = Field(..., description="ID del grupo")
    id_acudiente: Optional[int] = Field(None, description="ID del acudiente (persona.id_persona) - opcional")


class MatriculaResponse(BaseModel):
    """Respuesta con información de una matrícula."""
    id_matricula: int
    id_estudiante: int
    id_grupo: int
    id_anio_escolar: int
    fecha_matricula: date
    estado: str
    id_acudiente: Optional[int] = None

    # Datos relacionados (opcionales en respuesta)
    estudiante: Optional[EstudianteInfo] = None
    grupo: Optional[GrupoDisponibleResponse] = None
    acudiente: Optional[AcudienteResponse] = None

    class Config:
        from_attributes = True


# =========================================
# SCHEMAS PARA AÑO ESCOLAR ACTIVO
# =========================================

class AnioActivoResponse(BaseModel):
    """Información del año escolar actualmente activo."""
    id_anio_escolar: int
    anio: int
    fecha_inicio: date
    fecha_fin: date
    es_anio_actual: bool

    class Config:
        from_attributes = True


# =========================================
# SCHEMA PARA RESUMEN DE MATRÍCULA
# =========================================

class ResumenMatricula(BaseModel):
    """Resumen completo de una matrícula antes de confirmar."""
    estudiante: EstudianteInfo
    grupo: GrupoDisponibleResponse
    acudiente: Optional[AcudienteResponse] = None
    anio_escolar: AnioActivoResponse
    fecha_matricula: date
