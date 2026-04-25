# backend/app/modules/publico/login/router.py
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.modules.publico.login.schemas import (
    LoginRequest, RolSeleccionado,
    LoginRolesResponse, TokenFinalResponse
)
from app.modules.publico.login import service

router = APIRouter()

@router.post("/", response_model=LoginRolesResponse)
def login(datos: LoginRequest, db: Session = Depends(get_db)):
    """
    Paso 1: recibe login+password, verifica credenciales
    y retorna los roles disponibles del usuario.
    """
    return service.autenticar_usuario(db, datos.login, datos.password)


@router.post("/seleccionar-rol", response_model=TokenFinalResponse)
def seleccionar_rol(
    datos: RolSeleccionado,
    id_persona: int,                  # por query param por simplicidad
    db: Session = Depends(get_db)
):
    """
    Paso 2: recibe el rol elegido y retorna
    el token definitivo + menú del rol.
    """
    return service.seleccionar_rol(db, id_persona, datos.id_rol)