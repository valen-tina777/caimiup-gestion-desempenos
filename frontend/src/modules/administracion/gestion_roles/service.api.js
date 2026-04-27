import axios from "../../../core/axiosConfig";

const BASE = "/administracion/gestion_roles";

// ── Roles ─────────────────────────────────────────────────────────────────────
export const listarRoles    = (params) => axios.get(`${BASE}/roles`, { params }).then((r) => r.data);
export const obtenerRol     = (id)     => axios.get(`${BASE}/roles/${id}`).then((r) => r.data);
export const crearRol       = (body)   => axios.post(`${BASE}/roles`, body).then((r) => r.data);
export const actualizarRol  = (id, body) => axios.put(`${BASE}/roles/${id}`, body).then((r) => r.data);
export const eliminarRol    = (id)     => axios.delete(`${BASE}/roles/${id}`).then((r) => r.data);

// ── Módulos ───────────────────────────────────────────────────────────────────
export const listarModulos  = ()       => axios.get(`${BASE}/modulos`).then((r) => r.data);

// ── Funcionalidades ───────────────────────────────────────────────────────────
export const listarFuncionalidades = (id_rol, id_modulo) =>
  axios.get(`${BASE}/roles/${id_rol}/funcionalidades`, { params: { id_modulo } }).then((r) => r.data);

export const asignarFuncionalidad = (id_rol, id_funcionalidad) =>
  axios.post(`${BASE}/roles/${id_rol}/funcionalidades`, { id_funcionalidad }).then((r) => r.data);

export const quitarFuncionalidad = (id_rol, id_funcionalidad) =>
  axios.delete(`${BASE}/roles/${id_rol}/funcionalidades/${id_funcionalidad}`).then((r) => r.data);
