// frontend/src/modules/administracion/gestion_funcionalidades/service.api.js
import api from '../../../core/axiosConfig'

const BASE = '/administracion/gestion_funcionalidades'

// ── Módulos ───────────────────────────────────────────────
export async function listarModulos(pagina = 1, porPagina = 10) {
    const res = await api.get(`${BASE}/modulos`, {
        params: { pagina, por_pagina: porPagina }
    })
    return res.data
}

export async function crearModulo(datos) {
    const res = await api.post(`${BASE}/modulos`, datos)
    return res.data
}

export async function actualizarModulo(id, datos) {
    const res = await api.put(`${BASE}/modulos/${id}`, datos)
    return res.data
}

export async function eliminarModulo(id) {
    await api.delete(`${BASE}/modulos/${id}`)
}

// ── Funcionalidades ───────────────────────────────────────
export async function listarFuncionalidades(idModulo, pagina = 1, porPagina = 10) {
    const res = await api.get(`${BASE}/modulos/${idModulo}/funcionalidades`, {
        params: { pagina, por_pagina: porPagina }
    })
    return res.data
}

export async function crearFuncionalidad(datos) {
    const res = await api.post(`${BASE}/funcionalidades`, datos)
    return res.data
}

export async function actualizarFuncionalidad(id, datos) {
    const res = await api.put(`${BASE}/funcionalidades/${id}`, datos)
    return res.data
}

export async function eliminarFuncionalidad(id) {
    await api.delete(`${BASE}/funcionalidades/${id}`)
}