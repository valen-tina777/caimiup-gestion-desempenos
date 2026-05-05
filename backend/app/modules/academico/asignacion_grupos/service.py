from sqlalchemy.orm import Session
from fastapi import HTTPException
from . import repository as repo
from .schemas import AsignarEstudianteIn, AsignacionAutoIn


def get_anios_activos(db: Session):
    return repo.get_anios_activos(db)


def get_niveles(db: Session):
    return repo.get_niveles(db)


def get_grados_por_nivel(db: Session, id_nivel: int):
    return repo.get_grados_por_nivel(db, id_nivel)


def get_grupos_por_nivel(db: Session, id_anio_escolar: int, id_nivel: int):
    return repo.get_grupos_por_nivel(db, id_anio_escolar, id_nivel)


def get_estudiantes_grupo(db: Session, id_grupo: int, id_anio_escolar: int):
    return repo.get_estudiantes_en_grupo(db, id_grupo, id_anio_escolar)


def get_estudiantes_disponibles(db: Session, id_grado: int, id_anio_escolar: int):
    return repo.get_estudiantes_sin_grupo(db, id_grado, id_anio_escolar)


def asignar_estudiante(db: Session, payload: AsignarEstudianteIn):
    try:
        repo.set_grupo_matricula(db, payload.id_matricula, payload.id_grupo)
        accion = "asignado al" if payload.id_grupo else "retirado del"
        return {"mensaje": f"Estudiante {accion} grupo correctamente"}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))


def asignacion_automatica(db: Session, payload: AsignacionAutoIn):
    """
    Distribuye aleatoriamente todos los estudiantes sin grupo
    a los grupos disponibles con cupo, por grado.
    """
    try:
        matriculas = repo.get_matriculas_sin_grupo(db, payload.id_anio_escolar)
        if not matriculas:
            return {
                "mensaje": "No hay estudiantes sin grupo para asignar",
                "total_asignados": 0,
                "sin_cupo": 0,
                "detalle": []
            }

        # Agrupar matrículas por grado
        por_grado: dict = {}
        for m in matriculas:
            por_grado.setdefault(m["id_grado"], []).append(m["id_matricula"])

        asignaciones = []
        sin_cupo = []

        for id_grado, ids_matricula in por_grado.items():
            # Obtener grupos con cupo para este grado (ya ordenados aleatoriamente)
            grupos = list(repo.get_grupos_con_cupo(db, payload.id_anio_escolar, id_grado))

            if not grupos:
                sin_cupo.extend(ids_matricula)
                continue

            # Calcular cupos disponibles por grupo
            cupos = {}
            for g in grupos:
                cap = g["capacidad_maxima"]
                asig = g["asignados"]
                cupos[g["id_grupo"]] = (cap - asig) if cap is not None else 9999

            idx_grupo = 0
            for id_matricula in ids_matricula:
                # Avanzar al siguiente grupo con cupo
                while idx_grupo < len(grupos) and cupos[grupos[idx_grupo]["id_grupo"]] <= 0:
                    idx_grupo += 1

                if idx_grupo >= len(grupos):
                    sin_cupo.append(id_matricula)
                    continue

                id_grupo = grupos[idx_grupo]["id_grupo"]
                asignaciones.append((id_matricula, id_grupo))
                cupos[id_grupo] -= 1

        repo.asignar_grupo_matricula_bulk(db, asignaciones)

        resumen = [dict(r) for r in repo.get_resumen_asignacion(db, payload.id_anio_escolar)]

        return {
            "mensaje": f"Asignación completada",
            "total_asignados": len(asignaciones),
            "sin_cupo": len(sin_cupo),
            "detalle": resumen
        }
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))


def get_resumen(db: Session, id_anio_escolar: int):
    return repo.get_resumen_asignacion(db, id_anio_escolar)
