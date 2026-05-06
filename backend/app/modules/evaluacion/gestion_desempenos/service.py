from sqlalchemy.orm import Session
from fastapi import HTTPException
from .repository import DesempenioRepository
from . import schemas

class DesempenioService:
    def __init__(self):
        self.repo = DesempenioRepository()

    def listar_por_asignatura(self, db: Session, id_asignatura: int):
        # Aquí podríamos validar si la asignatura existe, por ahora directo al repo
        return self.repo.get_by_asignatura(db, id_asignatura)

    def crear_desempenio(self, db: Session, desempenio: schemas.DesempenioCreate):
        if not desempenio.descripcion_desempenio:
            raise HTTPException(status_code=400, detail="La descripción no puede estar vacía")
        return self.repo.create(db, desempenio)

    def actualizar_desempenio(self, db: Session, id: int, desempenio: schemas.DesempenioUpdate):
        resultado = self.repo.update(db, id, desempenio)
        if not resultado:
            raise HTTPException(status_code=404, detail="Desempeño no encontrado")
        return resultado

    def eliminar_desempenio(self, db: Session, id: int):
        resultado = self.repo.soft_delete(db, id)
        if not resultado:
            raise HTTPException(status_code=404, detail="Desempeño no encontrado")
        return {"mensaje": "Eliminado correctamente"}
    