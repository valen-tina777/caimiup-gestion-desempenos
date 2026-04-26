import axios from "../../../core/axiosConfig";

const BASE = "/administracion/gestion_usuarios";

// ── Usuarios ──────────────────────────────────────────────────────────────────

export const listarUsuarios = (params) =>
  axios.get(`${BASE}/usuarios`, { params }).then((r) => r.data);

export const obtenerUsuario = (id) =>
  axios.get(`${BASE}/usuarios/${id}`).then((r) => r.data);

export const crearUsuario = (body) =>
  axios.post(`${BASE}/usuarios`, body).then((r) => r.data);

export const actualizarUsuario = (id, body) =>
  axios.put(`${BASE}/usuarios/${id}`, body).then((r) => r.data);

export const eliminarUsuario = (id) =>
  axios.delete(`${BASE}/usuarios/${id}`).then((r) => r.data);

// ── Roles ─────────────────────────────────────────────────────────────────────

export const listarRoles = () =>
  axios.get(`${BASE}/roles`).then((r) => r.data);

export const asignarRol = (id_persona, id_rol) =>
  axios.post(`${BASE}/usuarios/${id_persona}/roles`, { id_rol }).then((r) => r.data);

export const quitarRol = (id_persona, id_rol) =>
  axios.delete(`${BASE}/usuarios/${id_persona}/roles/${id_rol}`).then((r) => r.data);