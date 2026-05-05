//import axios from "../../../core/axiosConfig";
//const BASE = "/academico/anio_escolar";

import axios, { getModuleBase } from '../../../core/axiosConfig';

// Se autogenera como "/administracion/gestion_grupos"
const BASE = getModuleBase(import.meta.url);

// ── Años ──────────────────────────────────────────────────────────────────────
export const listarAnios    = (params)       => axios.get(`${BASE}/anios`, { params }).then(r => r.data);
export const crearAnio      = (body)         => axios.post(`${BASE}/anios`, body).then(r => r.data);
export const actualizarAnio = (id, body)     => axios.put(`${BASE}/anios/${id}`, body).then(r => r.data);
export const eliminarAnio   = (id)           => axios.delete(`${BASE}/anios/${id}`).then(r => r.data);
export const activarAnio    = (id)           => axios.patch(`${BASE}/anios/${id}/activar`).then(r => r.data);

// ── Periodos ──────────────────────────────────────────────────────────────────
export const listarPeriodos    = (id_anio)        => axios.get(`${BASE}/anios/${id_anio}/periodos`).then(r => r.data);
export const crearPeriodo      = (id_anio, body)  => axios.post(`${BASE}/anios/${id_anio}/periodos`, body).then(r => r.data);
export const actualizarPeriodo = (id, body)       => axios.put(`${BASE}/periodos/${id}`, body).then(r => r.data);
export const eliminarPeriodo   = (id)             => axios.delete(`${BASE}/periodos/${id}`).then(r => r.data);

// ── Docentes vinculados ───────────────────────────────────────────────────────
export const listarDocentesVinculados = (id_anio)              => axios.get(`${BASE}/anios/${id_anio}/docentes`).then(r => r.data);
export const vincularDocente          = (id_anio, body)        => axios.post(`${BASE}/anios/${id_anio}/docentes`, body).then(r => r.data);
export const desvincularDocente       = (id_anio, id_persona)  => axios.delete(`${BASE}/anios/${id_anio}/docentes/${id_persona}`).then(r => r.data);

// ── Personas ──────────────────────────────────────────────────────────────────
export const buscarPersonas    = (q)          => axios.get(`${BASE}/personas/buscar`, { params: { q } }).then(r => r.data);
export const crearPersona      = (body)       => axios.post(`${BASE}/personas`, body).then(r => r.data);
export const actualizarPersona = (id, body)   => axios.put(`${BASE}/personas/${id}`, body).then(r => r.data);
