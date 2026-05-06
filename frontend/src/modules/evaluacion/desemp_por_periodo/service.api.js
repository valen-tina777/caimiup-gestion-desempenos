import api, { getModuleBase } from '../../../core/axiosConfig';
const BASE = getModuleBase(import.meta.url);

// ── Grupos-asignaturas del docente logueado ───────────────────────────────────
export const getMisGruposAsignaturas     = ()                                          => api.get(`${BASE}/mis_grupos_asignaturas`);

// ── Periodos ──────────────────────────────────────────────────────────────────
export const getPeriodos                 = (id_anio_escolar)                           => api.get(`${BASE}/periodos/${id_anio_escolar}`);

// ── Desempeños con vinculación ────────────────────────────────────────────────
export const getDesempeniosVinculacion   = (id_asignatura, id_grupo, id_periodo)       => api.get(`${BASE}/desempenios/${id_asignatura}/${id_grupo}/${id_periodo}`);

// ── Vincular / desvincular ────────────────────────────────────────────────────
export const vincularDesempenio          = (data)                                      => api.post(`${BASE}/vincular`, data);
export const desvincularDesempenio       = (data)                                      => api.post(`${BASE}/desvincular`, data);

// ── CRUD desempeños ───────────────────────────────────────────────────────────
export const createDesempenio            = (data)                                      => api.post(`${BASE}/desempenios`, data);
export const updateDesempenio            = (id_desempenio, data)                       => api.put(`${BASE}/desempenios/${id_desempenio}`, data);
export const deleteDesempenio            = (id_desempenio)                             => api.delete(`${BASE}/desempenios/${id_desempenio}`);
