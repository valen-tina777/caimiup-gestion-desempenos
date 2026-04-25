// frontend/src/modules/publico/login/services/login.api.js
import api from '../../../../core/axiosConfig'

/**
 * Paso 1: verifica credenciales y retorna los roles del usuario
 * @returns { id_persona, token_temporal, roles: [{id_rol, nombre_rol}] }
 */
export async function loginUsuario(login, password) {
  const res = await api.post('/login/', { login, password })
  return res.data
}

/**
 * Paso 2: selecciona un rol y retorna el token definitivo + menú
 * @returns { access_token, id_persona, id_rol, nombre_rol, menu: [...] }
 */
export async function seleccionarRol(id_persona, id_rol, token_temporal) {
  const res = await api.post(
    `/login/seleccionar-rol?id_persona=${id_persona}`,
    { id_rol },
    { headers: { Authorization: `Bearer ${token_temporal}` } }
  )
  return res.data
}