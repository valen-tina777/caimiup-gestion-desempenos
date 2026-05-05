import api, { getModuleBase } from '../../../core/axiosConfig';
const BASE = getModuleBase(import.meta.url);

// ── Auxiliares ────────────────────────────────────────────────────────────────
export const getAniosActivos       = ()                              => api.get(`${BASE}/anios_activos`);
export const getNiveles            = ()                              => api.get(`${BASE}/niveles`);
export const getGradosPorNivel     = (id_nivel)                     => api.get(`${BASE}/grados/${id_nivel}`);

// ── Grupos ────────────────────────────────────────────────────────────────────
export const getGruposPorNivel     = (id_anio_escolar, id_nivel)    => api.get(`${BASE}/grupos/${id_anio_escolar}/${id_nivel}`);

// ── Estudiantes ───────────────────────────────────────────────────────────────
export const getEstudiantesGrupo       = (id_grupo, id_anio_escolar)  => api.get(`${BASE}/estudiantes_grupo/${id_grupo}/${id_anio_escolar}`);
export const getEstudiantesDisponibles = (id_grado, id_anio_escolar)  => api.get(`${BASE}/estudiantes_disponibles/${id_grado}/${id_anio_escolar}`);
export const asignarEstudiante         = (data)                       => api.put(`${BASE}/asignar`, data);

// ── Asignación automática ─────────────────────────────────────────────────────
export const asignacionAutomatica  = (data)                          => api.post(`${BASE}/asignacion_automatica`, data);
export const getResumen            = (id_anio_escolar)               => api.get(`${BASE}/resumen/${id_anio_escolar}`);
