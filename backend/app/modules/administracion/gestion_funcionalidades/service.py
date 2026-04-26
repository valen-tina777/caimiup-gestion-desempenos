# backend/app/modules/administracion/gestion_funcionalidades/service.py
from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from app.modules.administracion.gestion_funcionalidades import repository
from app.modules.administracion.gestion_funcionalidades.schemas import (
    ModuloCreate, ModuloUpdate, ModulosPaginados,
    FuncionalidadCreate, FuncionalidadUpdate, FuncionalidadesPaginadas
)

# ── Módulos ───────────────────────────────────────────────
def listar_modulos(db: Session, pagina: int, por_pagina: int) -> ModulosPaginados:
    total = repository.contar_modulos(db)
    datos = repository.listar_modulos(db, pagina, por_pagina)
    return ModulosPaginados(total=total, pagina=pagina, por_pagina=por_pagina, datos=datos)

def crear_modulo(db: Session, datos: ModuloCreate):
    return repository.crear_modulo(db, datos.model_dump())

def actualizar_modulo(db: Session, id_modulo: int, datos: ModuloUpdate):
    resultado = repository.actualizar_modulo(db, id_modulo, datos.model_dump())
    if not resultado:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Módulo no encontrado")
    return resultado

def eliminar_modulo(db: Session, id_modulo: int):
    if not repository.eliminar_modulo(db, id_modulo):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Módulo no encontrado")

# ── Funcionalidades ───────────────────────────────────────
def listar_funcionalidades(db: Session, id_modulo: int, pagina: int, por_pagina: int) -> FuncionalidadesPaginadas:
    total = repository.contar_funcionalidades(db, id_modulo)
    datos = repository.listar_funcionalidades(db, id_modulo, pagina, por_pagina)
    return FuncionalidadesPaginadas(total=total, pagina=pagina, por_pagina=por_pagina, datos=datos)

def crear_funcionalidad(db: Session, datos: FuncionalidadCreate):
    return repository.crear_funcionalidad(db, datos.model_dump())

def actualizar_funcionalidad(db: Session, id_funcionalidad: int, datos: FuncionalidadUpdate):
    resultado = repository.actualizar_funcionalidad(db, id_funcionalidad, datos.model_dump())
    if not resultado:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Funcionalidad no encontrada")
    return resultado

def eliminar_funcionalidad(db: Session, id_funcionalidad: int):
    if not repository.eliminar_funcionalidad(db, id_funcionalidad):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Funcionalidad no encontrada")