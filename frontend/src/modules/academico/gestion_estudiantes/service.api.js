import axios from "../../../core/axiosConfig";

const BASE = "/academico/gestion_estudiantes";

export const listarPersonas     = (params) => axios.get(`${BASE}/personas`, { params }).then((r) => r.data);
export const obtenerPersona     = (id)     => axios.get(`${BASE}/personas/${id}`).then((r) => r.data);
export const crearEstudiante    = (body)   => axios.post(`${BASE}/estudiantes`, body).then((r) => r.data);
export const vincularEstudiante = (id, body) => axios.post(`${BASE}/personas/${id}/estudiante`, body).then((r) => r.data);
export const actualizarEstudiante = (id, body) => axios.put(`${BASE}/personas/${id}`, body).then((r) => r.data);
export const desvincularEstudiante = (id)  => axios.delete(`${BASE}/personas/${id}/estudiante`).then((r) => r.data);
