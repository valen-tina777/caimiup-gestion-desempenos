from pydantic import BaseModel
from typing import Optional, List
from datetime import date, datetime


# ── Año escolar (solo para el combo selector) ─────────────────────────────────

class AnioSelectorItem(BaseModel):
    id_anio_escolar: int
    nombre_anio: str
    estado_anio: str


# ── Nivel / Grado ─────────────────────────────────────────────────────────────

class NivelItem(BaseModel):
    id_nivel: int
    nombre_nivel: str

class GradoItem(BaseModel):
    id_grado: int
    id_nivel: int
    nombre_grado: str


# ── Búsqueda de estudiante ────────────────────────────────────────────────────

class EstudianteBusqueda(BaseModel):
    id_persona: int
    numero_documento_identidad: str
    nombres: str
    apellidos: str
    email: Optional[str]
    telefono: Optional[str]
    es_estudiante: bool = False
    fecha_ingreso: Optional[date] = None


# ── Estudiante completo (tabs 1) ──────────────────────────────────────────────

class EstudianteCompleto(BaseModel):
    # persona
    id_persona: Optional[int] = None
    tipo_documento_identidad: Optional[str] = "CC"
    numero_documento_identidad: str
    nombres: str
    apellidos: str
    fecha_nacimiento: date
    estado_civil: Optional[str] = None
    pais_residencia: Optional[str] = None
    departamento_residencia: Optional[str] = None
    ciudad_residencia: Optional[str] = None
    direccion: Optional[str] = None
    telefono: Optional[str] = None
    email: Optional[str] = None
    tipo_sangre: Optional[str] = None
    # estudiante
    fecha_ingreso: Optional[date] = None
    apoyo_pedagogico_adicional: Optional[bool] = False
    tipo_apoyo_pedagogico: Optional[str] = None
    discapacidad: Optional[bool] = False
    tipo_discapacidad: Optional[str] = "Ninguna"
    alergias: Optional[str] = None
    observaciones_medicas: Optional[str] = None


# ── Matrícula (tab 2) ─────────────────────────────────────────────────────────

class MatriculaGuardar(BaseModel):
    id_grado: int
    id_grupo: Optional[int] = None
    fecha_matricula: date
    tipo_matricula: Optional[str] = "Nueva"
    estado_matricula: Optional[str] = "Activa"
    resultado_final: Optional[str] = None
    promovido: Optional[bool] = None
    observaciones: Optional[str] = None
    fecha_estado: Optional[date] = None
    valor_matricula: Optional[float] = None
    estado_pago: Optional[str] = None


class MatriculaItem(BaseModel):
    id_matricula: int
    id_anio_escolar: int
    nombre_anio: str
    id_estudiante: int
    nombres: str
    apellidos: str
    numero_documento_identidad: str
    id_grado: int
    nombre_grado: str
    nombre_nivel: str
    id_grupo: Optional[int]
    fecha_matricula: date
    tipo_matricula: Optional[str]
    estado_matricula: Optional[str]
    resultado_final: Optional[str]
    promovido: Optional[bool]
    valor_matricula: Optional[float]
    estado_pago: Optional[str]
    observaciones: Optional[str]


# ── Acudiente (tab 3) ─────────────────────────────────────────────────────────

class AcudienteBusqueda(BaseModel):
    id_persona: int
    numero_documento_identidad: str
    nombres: str
    apellidos: str
    email: Optional[str]
    telefono: Optional[str]


class VincularAcudiente(BaseModel):
    id_persona: int
    parentesco: Optional[str] = "Acudiente"
    es_principal: Optional[bool] = False


class AcudienteItem(BaseModel):
    id_persona: int
    numero_documento_identidad: str
    nombres: str
    apellidos: str
    email: Optional[str]
    telefono: Optional[str]
    parentesco: Optional[str]
    es_principal: bool


class PersonaGuardar(BaseModel):
    tipo_documento_identidad: Optional[str] = "CC"
    numero_documento_identidad: str
    nombres: str
    apellidos: str
    fecha_nacimiento: date
    estado_civil: Optional[str] = None
    telefono: Optional[str] = None
    email: Optional[str] = None
    tipo_sangre: Optional[str] = None
    pais_residencia: Optional[str] = None
    departamento_residencia: Optional[str] = None
    ciudad_residencia: Optional[str] = None
    direccion: Optional[str] = None


class Mensaje(BaseModel):
    mensaje: str
