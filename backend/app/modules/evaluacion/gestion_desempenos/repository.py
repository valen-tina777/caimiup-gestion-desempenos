from sqlalchemy.orm import Session
from . import schemas
from app.core.models import Desempenio, DesempenioGrupoPeriodo, Asignatura, GrupoAsignatura

class DesempenioRepository:
    
    def get_by_asignatura(self, db: Session, id_asignatura: int):
        return db.query(Desempenio).filter(
            Desempenio.id_asignatura == id_asignatura,
            Desempenio.estado == 'Activo'
        ).all()

    def create(self, db: Session, desempenio: schemas.DesempenioCreate):
        nuevo_desempenio = Desempenio(
            id_asignatura=desempenio.id_asignatura,
            descripcion_desempenio=desempenio.descripcion_desempenio,
            estado="Activo"
        )
        db.add(nuevo_desempenio)
        db.commit()
        db.refresh(nuevo_desempenio)
        return nuevo_desempenio

    def update(self, db: Session, id_desempenio: int, datos: schemas.DesempenioUpdate):
        db_desempenio = db.query(Desempenio).filter(Desempenio.id_desempenio == id_desempenio).first()
        if db_desempenio:
            db_desempenio.descripcion_desempenio = datos.descripcion_desempenio
            if datos.estado:
                db_desempenio.estado = datos.estado
            db.commit()
            db.refresh(db_desempenio)
        return db_desempenio

    def soft_delete(self, db: Session, id_desempenio: int):
        # Borrado lógico: cambiamos estado a Inactivo
        db_desempenio = db.query(Desempenio).filter(Desempenio.id_desempenio == id_desempenio).first()
        if db_desempenio:
            db_desempenio.estado = 'Inactivo'
            db.commit()
            return True
        return False
    

    def asignar_periodo(self, db: Session, datos: schemas.AsignacionCreate):
        # Verificar si ya existe para no duplicar
        existe = db.query(DesempenioGrupoPeriodo).filter_by(
            id_desempenio=datos.id_desempenio,
            id_grupo=datos.id_grupo,
            id_periodo=datos.id_periodo
        ).first()
        
        if not existe:
            nueva_asignacion = DesempenioGrupoPeriodo(
                id_desempenio=datos.id_desempenio,
                id_grupo=datos.id_grupo,
                id_periodo=datos.id_periodo
            )
            db.add(nueva_asignacion)
            db.commit()
            return True
        return False

    def quitar_asignacion(self, db: Session, datos: schemas.AsignacionCreate):
        db.query(DesempenioGrupoPeriodo).filter_by(
            id_desempenio=datos.id_desempenio,
            id_grupo=datos.id_grupo,
            id_periodo=datos.id_periodo
        ).delete()
        db.commit()
        return True

    def get_asignados(self, db: Session, id_grupo: int, id_periodo: int):
        # Join para traer la descripción del desempeño, no solo el ID
        return db.query(Desempenio).join(
            DesempenioGrupoPeriodo, 
            Desempenio.id_desempenio == DesempenioGrupoPeriodo.id_desempenio
        ).filter(
            DesempenioGrupoPeriodo.id_grupo == id_grupo,
            DesempenioGrupoPeriodo.id_periodo == id_periodo
        ).all()
        
    # def get_asignaturas(self, db: Session):
    #     return db.query(Asignatura).all()
    
    def get_asignaturas(self, profesor_id: int, db: Session):
        # Hacemos un JOIN entre Asignatura y GrupoAsignatura
        # y filtramos por el id_docente
        return db.query(Asignatura).join(
            GrupoAsignatura, 
            Asignatura.id_asignatura == GrupoAsignatura.id_asignatura
        ).filter(
            GrupoAsignatura.id_docente == profesor_id
        ).all()
    
    
    