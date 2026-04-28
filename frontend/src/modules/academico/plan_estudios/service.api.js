import axios from "../../../core/axiosConfig";

const BASE = "/academico/plan_estudios";

// ── Niveles / Grados ──────────────────────────────────────────────────────────
export const listarNiveles = ()         => axios.get(`${BASE}/niveles`).then(r => r.data);
export const listarGrados  = (id_nivel) => axios.get(`${BASE}/niveles/${id_nivel}/grados`).then(r => r.data);

// ── Plan ──────────────────────────────────────────────────────────────────────
export const obtenerPlan = (id_grado)   => axios.get(`${BASE}/grados/${id_grado}/plan`).then(r => r.data);

// ── Áreas ─────────────────────────────────────────────────────────────────────
export const crearArea      = (id_grado, body) => axios.post(`${BASE}/grados/${id_grado}/areas`, body).then(r => r.data);
export const actualizarArea = (id_area, body)  => axios.put(`${BASE}/areas/${id_area}`, body).then(r => r.data);
export const eliminarArea   = (id_area)        => axios.delete(`${BASE}/areas/${id_area}`).then(r => r.data);

// ── Asignaturas ───────────────────────────────────────────────────────────────
export const crearAsignatura      = (id_area, body)       => axios.post(`${BASE}/areas/${id_area}/asignaturas`, body).then(r => r.data);
export const actualizarAsignatura = (id_asignatura, body) => axios.put(`${BASE}/asignaturas/${id_asignatura}`, body).then(r => r.data);
export const eliminarAsignatura   = (id_asignatura)       => axios.delete(`${BASE}/asignaturas/${id_asignatura}`).then(r => r.data);

// ── Desempeños ────────────────────────────────────────────────────────────────
export const listarDesempenios    = (id_asignatura)        => axios.get(`${BASE}/asignaturas/${id_asignatura}/desempenios`).then(r => r.data);
export const crearDesempenio      = (id_asignatura, body)  => axios.post(`${BASE}/asignaturas/${id_asignatura}/desempenios`, body).then(r => r.data);
export const actualizarDesempenio = (id_desempenio, body)  => axios.put(`${BASE}/desempenios/${id_desempenio}`, body).then(r => r.data);
export const eliminarDesempenio   = (id_desempenio)        => axios.delete(`${BASE}/desempenios/${id_desempenio}`).then(r => r.data);
