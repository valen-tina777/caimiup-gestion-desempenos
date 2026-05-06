from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from .service import DesempenioService
from . import schemas

# Prefijo de la URL: /api/v1/evaluacion/desempenos
router = APIRouter(prefix="/evaluacion/desempenos", tags=["Evaluacion - Desempeños"])
service = DesempenioService()

@router.get("/asignatura/{id_asignatura}", response_model=List[schemas.DesempenioResponse])
def obtener_por_asignatura(id_asignatura: int, db: Session = Depends(get_db)):
    return service.listar_por_asignatura(db, id_asignatura)

@router.post("/", response_model=schemas.DesempenioResponse, status_code=status.HTTP_201_CREATED)
def crear_nuevo(desempenio: schemas.DesempenioCreate, db: Session = Depends(get_db)):
    return service.crear_desempenio(db, desempenio)

@router.put("/{id_desempenio}", response_model=schemas.DesempenioResponse)
def editar(id_desempenio: int, desempenio: schemas.DesempenioUpdate, db: Session = Depends(get_db)):
    return service.actualizar_desempenio(db, id_desempenio, desempenio)

@router.delete("/{id_desempenio}")
def eliminar(id_desempenio: int, db: Session = Depends(get_db)):
    return service.eliminar_desempenio(db, id_desempenio)


@router.post("/asignar")
def asignar_a_periodo(datos: schemas.AsignacionCreate, db: Session = Depends(get_db)):
    service.repo.asignar_periodo(db, datos) # Llamamos directo al repo por simplicidad en este paso
    return {"mensaje": "Asignado correctamente"}

@router.post("/quitar")
def quitar_de_periodo(datos: schemas.AsignacionCreate, db: Session = Depends(get_db)):
    service.repo.quitar_asignacion(db, datos)
    return {"mensaje": "Removido correctamente"}

@router.get("/asignados/")
def listar_asignados(grupo: int, periodo: int, db: Session = Depends(get_db)):
    # URL ejemplo: /asignados/?grupo=10&periodo=1
    return service.repo.get_asignados(db, grupo, periodo)

# @router.get("/asignaturas")
# def listar_asignaturas(db: Session = Depends(get_db)):
#     return service.repo.get_asignaturas(db)

@router.get("/asignaturas")
def listar_asignaturas(profesor_id: int, db: Session = Depends(get_db)):
    # Se lo pasamos al repository
    return service.repo.get_asignaturas(profesor_id, db)