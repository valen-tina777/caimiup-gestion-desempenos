import api, { getModuleBase } from '../../../core/axiosConfig';
const BASE = getModuleBase(import.meta.url);

// ── Datos auxiliares ──────────────────────────────────────────────────────────
export const getAniosActivos       = ()                       => api.get(`${BASE}/anios_activos`);
export const getNiveles            = ()                       => api.get(`${BASE}/niveles`);
export const getGradosPorNivel     = (id_nivel)               => api.get(`${BASE}/grados/${id_nivel}`);
export const getDocentesVinculados = (id_anio_escolar)        => api.get(`${BASE}/docentes_vinculados/${id_anio_escolar}`);

// ── Grupos ─────────────────────────────────────────────────────────────────────
export const getGrupos       = (id_anio_escolar, id_grado)   => api.get(`${BASE}/grupos/${id_anio_escolar}/${id_grado}`);
export const getGruposAnio   = (id_anio_escolar)              => api.get(`${BASE}/grupos_anio/${id_anio_escolar}`);
export const createGrupo     = (data)                         => api.post(`${BASE}/grupos`, data);
export const updateGrupo     = (id_grupo, data)               => api.put(`${BASE}/grupos/${id_grupo}`, data);
export const deleteGrupo     = (id_grupo)                     => api.delete(`${BASE}/grupos/${id_grupo}`);

// ── Asignaturas del grupo ──────────────────────────────────────────────────────
export const generarGrupoAsignaturas      = (id_grupo)                      => api.post(`${BASE}/grupo_asignatura/generar/${id_grupo}`);
export const getGrupoAsignaturas          = (id_grupo)                      => api.get(`${BASE}/grupo_asignatura/${id_grupo}`);
export const updateGrupoAsignaturaDocente = (id_grupo, id_asignatura, data) => api.put(`${BASE}/grupo_asignatura/${id_grupo}/${id_asignatura}`, data);
