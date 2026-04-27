import axios from "../../../core/axiosConfig";

const BASE = "/administracion/gestion_usuarios";

// ── Personas ──────────────────────────────────────────────────────────────────

export const listarPersonas = (params) =>
  axios.get(`${BASE}/personas`, { params }).then((r) => r.data);

export const obtenerPersona = (id) =>
  axios.get(`${BASE}/personas/${id}`).then((r) => r.data);

export const crearPersona = (body) =>
  axios.post(`${BASE}/personas`, body).then((r) => r.data);

export const crearPersonaYUsuario = (body) =>
  axios.post(`${BASE}/personas-con-acceso`, body).then((r) => r.data);

export const crearAcceso = (id, body) =>
  axios.post(`${BASE}/personas/${id}/acceso`, body).then((r) => r.data);

export const actualizarPersona = (id, body) =>
  axios.put(`${BASE}/personas/${id}`, body).then((r) => r.data);

export const eliminarAcceso = (id) =>
  axios.delete(`${BASE}/personas/${id}/acceso`).then((r) => r.data);

// ── Roles ─────────────────────────────────────────────────────────────────────

export const listarRoles = () =>
  axios.get(`${BASE}/roles`).then((r) => r.data);

export const asignarRol = (id_persona, id_rol) =>
  axios.post(`${BASE}/personas/${id_persona}/roles`, { id_rol }).then((r) => r.data);

export const quitarRol = (id_persona, id_rol) =>
  axios.delete(`${BASE}/personas/${id_persona}/roles/${id_rol}`).then((r) => r.data);
