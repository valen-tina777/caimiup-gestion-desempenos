import axios from "../../../core/axiosConfig";

const BASE = "/academico/gestion_docentes";

// ── Personas / Docentes ───────────────────────────────────────────────────────

export const listarPersonas = (params) =>
  axios.get(`${BASE}/personas`, { params }).then((r) => r.data);

export const obtenerPersona = (id) =>
  axios.get(`${BASE}/personas/${id}`).then((r) => r.data);

// Crear persona nueva + vincular como docente
export const crearDocente = (body) =>
  axios.post(`${BASE}/docentes`, body).then((r) => r.data);

// Vincular persona existente como docente
export const vincularDocente = (id, body) =>
  axios.post(`${BASE}/personas/${id}/docente`, body).then((r) => r.data);

// Actualizar datos personales + docente
export const actualizarDocente = (id, body) =>
  axios.put(`${BASE}/personas/${id}`, body).then((r) => r.data);

// Desvincular (elimina solo registro docente)
export const desvincularDocente = (id) =>
  axios.delete(`${BASE}/personas/${id}/docente`).then((r) => r.data);
