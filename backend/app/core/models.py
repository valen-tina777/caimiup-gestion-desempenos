from sqlalchemy import Column, Integer, String, Text, ForeignKey
from sqlalchemy.orm import relationship
from app.core.database import Base

# Tabla principal de Desempeños
class Desempenio(Base):
    __tablename__ = "desempenio"

    id_desempenio = Column(Integer, primary_key=True, index=True)
    id_asignatura = Column(Integer, nullable=False)
    descripcion_desempenio = Column(Text, nullable=False)
    estado = Column(String(20), default="Activo")

# Tabla intermedia para asignación (Relación Muchos a Muchos)
class DesempenioGrupoPeriodo(Base):
    __tablename__ = "desempenio_grupo_periodo"

    # Llave compuesta: ID del desempeño + Grupo + Periodo
    id_desempenio = Column(Integer, ForeignKey("desempenio.id_desempenio"), primary_key=True)
    id_grupo = Column(Integer, primary_key=True)
    id_periodo = Column(Integer, primary_key=True)
    
    
class Asignatura(Base):
    __tablename__ = "asignatura"  

    id_asignatura = Column(Integer, primary_key=True, index=True)
    nombre_asignatura = Column(String, nullable=False)
    
# Tabla que vincula al Profesor con la Asignatura y el Grupo
class GrupoAsignatura(Base):
    __tablename__ = "grupo_asignatura"

    id_grupo = Column(Integer, primary_key=True)
    id_asignatura = Column(Integer, primary_key=True)
    id_docente = Column(Integer)