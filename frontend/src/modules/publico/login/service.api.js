// frontend/src/modules/publico/login/service.api.js
import api from '../../../core/axiosConfig'

export async function loginUsuario(login, password) {
  const res = await api.post('/publico/login/', { login, password })
  return res.data
}

export async function seleccionarRol(id_persona, id_rol, token_temporal) {
  const res = await api.post(
    `/publico/login/seleccionar-rol?id_persona=${id_persona}`,
    { id_rol },
    { headers: { Authorization: `Bearer ${token_temporal}` } }
  )
  return res.data
}