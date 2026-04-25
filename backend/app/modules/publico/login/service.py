# backend/app/modules/publico/login/service.py
from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from app.core.security import verificar_password, crear_token
from app.modules.publico.login import repository
from app.modules.publico.login.schemas import (
    LoginRolesResponse, TokenFinalResponse,
    RolResponse, ModuloMenu, FuncionalidadMenu
)

def autenticar_usuario(db: Session, login: str, password: str) -> LoginRolesResponse:
    # 1. Verificar que el usuario existe
    usuario = repository.buscar_usuario_por_login(db, login)
    if not usuario:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Usuario o contraseña incorrectos"
        )

    # 2. Verificar estado
    if usuario["estado"] != "Activo":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Usuario inactivo. Contacte al administrador"
        )

    # 3. Verificar password
    #if not verificar_password(password, usuario["password"]):
    # AHORA (texto plano)
    if password != usuario["password"]:    
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Usuario o contraseña incorrectos"
        )

    # 4. Obtener roles
    roles = repository.obtener_roles_de_usuario(db, usuario["id_persona"])
    if not roles:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="El usuario no tiene roles asignados"
        )

    # 5. Token temporal (sin rol aún, solo para el paso 2)
    token_temporal = crear_token({
        "sub": str(usuario["id_persona"]),
        "etapa": "seleccion_rol"
    })

    return LoginRolesResponse(
        id_persona=usuario["id_persona"],
        token_temporal=token_temporal,
        roles=[RolResponse(**r) for r in roles]
    )


def seleccionar_rol(db: Session, id_persona: int, id_rol: int) -> TokenFinalResponse:
    # 1. Verificar que el rol pertenece al usuario
    roles = repository.obtener_roles_de_usuario(db, id_persona)
    rol_valido = next((r for r in roles if r["id_rol"] == id_rol), None)
    if not rol_valido:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="El rol seleccionado no pertenece a este usuario"
        )

    # 2. Construir menú agrupado por módulo
    filas = repository.obtener_menu_por_rol(db, id_rol)
    modulos: dict[int, ModuloMenu] = {}
    for fila in filas:
        mid = fila["id_modulo"]
        if mid not in modulos:
            modulos[mid] = ModuloMenu(
                id_modulo=mid,
                nombre_corto=fila["nombre_corto_modulo"],
                nombre_modulo=fila["nombre_modulo"],
                funcionalidades=[]
            )
        modulos[mid].funcionalidades.append(FuncionalidadMenu(
            id_funcionalidad=fila["id_funcionalidad"],
            nombre_corto=fila["nombre_corto"],
            nombre_funcionalidad=fila["nombre_funcionalidad"],
            ruta=fila["ruta"]
        ))

    # 3. Token definitivo con rol incluido
    token_final = crear_token({
        "sub": str(id_persona),
        "id_rol": id_rol,
        "etapa": "autenticado"
    })

    return TokenFinalResponse(
        access_token=token_final,
        id_persona=id_persona,
        id_rol=id_rol,
        nombre_rol=rol_valido["nombre_rol"],
        menu=list(modulos.values())
    )