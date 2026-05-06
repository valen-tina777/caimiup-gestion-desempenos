from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from app.core.security import verificar_token

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/publico/login")

def get_current_user(token: str = Depends(oauth2_scheme)) -> dict:
    """
    Extrae y valida el token JWT del header Authorization.
    Retorna el payload con id_persona e id_rol.
    """
    payload = verificar_token(token)

    if payload is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token inválido o expirado",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if payload.get("etapa") != "autenticado":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token de sesión incompleto",
            headers={"WWW-Authenticate": "Bearer"},
        )

    id_persona = payload.get("sub")
    id_rol     = payload.get("id_rol")

    if not id_persona or not id_rol:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token sin datos de usuario",
            headers={"WWW-Authenticate": "Bearer"},
        )

    return {
        "id_persona": int(id_persona),
        "id_rol": int(id_rol),
    }
