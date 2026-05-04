import axios from "../../../core/axiosConfig";
const BASE = "/academico/matricula";

// ── Selectores ────────────────────────────────────────────────────────────────
export const listarAnios   = ()    => axios.get(`${BASE}/anios`).then(r => r.data);
export const listarNiveles = ()    => axios.get(`${BASE}/niveles`).then(r => r.data);
export const listarGrados  = ()    => axios.get(`${BASE}/grados`).then(r => r.data);

// ── Personas ──────────────────────────────────────────────────────────────────
export const buscarPersonas    = (q)        => axios.get(`${BASE}/personas/buscar`, { params:{q} }).then(r => r.data);
export const obtenerPersona    = (id)       => axios.get(`${BASE}/personas/${id}`).then(r => r.data);
export const crearPersona      = (body)     => axios.post(`${BASE}/personas`, body).then(r => r.data);
export const actualizarPersona = (id, body) => axios.put(`${BASE}/personas/${id}`, body).then(r => r.data);

// ── Estudiante ────────────────────────────────────────────────────────────────
export const crearEstudiante      = (body)       => axios.post(`${BASE}/estudiantes`, body).then(r => r.data);
export const actualizarEstudiante = (id, body)   => axios.put(`${BASE}/estudiantes/${id}`, body).then(r => r.data);

// ── Matrícula ─────────────────────────────────────────────────────────────────
export const obtenerMatricula    = (id_anio, id_est)        => axios.get(`${BASE}/anios/${id_anio}/estudiantes/${id_est}/matricula`).then(r => r.data);
export const crearMatricula      = (id_anio, id_est, body)  => axios.post(`${BASE}/anios/${id_anio}/estudiantes/${id_est}/matricula`, body).then(r => r.data);
export const actualizarMatricula = (id_m, id_anio, id_est, body) => axios.put(`${BASE}/matriculas/${id_m}`, body, { params:{id_anio, id_estudiante:id_est} }).then(r => r.data);
export const eliminarMatricula   = (id_m)                   => axios.delete(`${BASE}/matriculas/${id_m}`).then(r => r.data);

// ── Acudientes ────────────────────────────────────────────────────────────────
export const listarAcudientes     = (id_m)              => axios.get(`${BASE}/matriculas/${id_m}/acudientes`).then(r => r.data);
export const vincularAcudiente    = (id_m, body)        => axios.post(`${BASE}/matriculas/${id_m}/acudientes`, body).then(r => r.data);
export const actualizarAcudiente  = (id_m, id_p, body)  => axios.put(`${BASE}/matriculas/${id_m}/acudientes/${id_p}`, body).then(r => r.data);
export const desvincularAcudiente = (id_m, id_p)        => axios.delete(`${BASE}/matriculas/${id_m}/acudientes/${id_p}`).then(r => r.data);
