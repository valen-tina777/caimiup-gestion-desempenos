from pydantic import BaseModel
from typing import Optional

# Base: Campos comunes
class DesempenioBase(BaseModel):
    descripcion_desempenio: str

# Create: Lo que necesitamos para crear uno nuevo
class DesempenioCreate(DesempenioBase):
    id_asignatura: int

# Update: Lo que permitimos editar
class DesempenioUpdate(DesempenioBase):
    estado: Optional[str] = None

# Response: Lo que devolvemos al frontend (incluye el ID)
class DesempenioResponse(DesempenioBase):
    id_desempenio: int
    id_asignatura: int
    estado: str

    class Config:
        from_attributes = True # Importante para que lea de SQLAlchemy
        

class AsignacionCreate(BaseModel):
    id_desempenio: int
    id_grupo: int
    id_periodo: int