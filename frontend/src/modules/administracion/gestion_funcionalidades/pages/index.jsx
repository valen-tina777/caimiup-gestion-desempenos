// frontend/src/modules/administracion/gestion_funcionalidades/pages/index.jsx
import { useState, useEffect, useCallback } from 'react'
import ModuloModal from '../components/ModuloModal'
import FuncionalidadModal from '../components/FuncionalidadModal'
import ConfirmarEliminar from '../components/ConfirmarEliminar'
import Paginador from '../components/Paginador'
import '../estilos_propios.css'
import {
    listarModulos, crearModulo, actualizarModulo, eliminarModulo,
    listarFuncionalidades, crearFuncionalidad, actualizarFuncionalidad, eliminarFuncionalidad
} from '../service.api'

export default function GestionFuncionalidades() {

    // ── Módulos ───────────────────────────────────────────
    const [modulos, setModulos] = useState([])
    const [totalModulos, setTotalModulos] = useState(0)
    const [paginaModulos, setPaginaModulos] = useState(1)
    const [moduloSeleccionado, setModuloSeleccionado] = useState(null)

    // ── Funcionalidades ───────────────────────────────────
    const [funcionalidades, setFuncionalidades] = useState([])
    const [totalFuncionalidades, setTotalFuncionalidades] = useState(0)
    const [paginaFuncionalidades, setPaginaFuncionalidades] = useState(1)

    // ── Modales ───────────────────────────────────────────
    const [modalModulo, setModalModulo] = useState({ show: false, modulo: null })
    const [modalFunc, setModalFunc] = useState({ show: false, func: null })
    const [confirmar, setConfirmar] = useState({ show: false, mensaje: '', onConfirmar: null })

    const POR_PAGINA = 8

    // ── Cargar módulos ────────────────────────────────────
    const cargarModulos = useCallback(async (pagina = 1) => {
        try {
            const data = await listarModulos(pagina, POR_PAGINA)
            setModulos(data.datos)
            setTotalModulos(data.total)
            setPaginaModulos(pagina)
        } catch (err) {
            console.error('Error cargando módulos', err)
        }
    }, [])

    // ── Cargar funcionalidades ────────────────────────────
    const cargarFuncionalidades = useCallback(async (idModulo, pagina = 1) => {
        try {
            const data = await listarFuncionalidades(idModulo, pagina, POR_PAGINA)
            setFuncionalidades(data.datos)
            setTotalFuncionalidades(data.total)
            setPaginaFuncionalidades(pagina)
        } catch (err) {
            console.error('Error cargando funcionalidades', err)
        }
    }, [])

    useEffect(() => { cargarModulos() }, [cargarModulos])

    // ── Seleccionar módulo ────────────────────────────────
    const handleSeleccionarModulo = (modulo) => {
        setModuloSeleccionado(modulo)
        setFuncionalidades([])
        setTotalFuncionalidades(0)
        cargarFuncionalidades(modulo.id_modulo)
    }

    // ── Guardar módulo ────────────────────────────────────
    const handleGuardarModulo = async (form) => {
        try {
            if (modalModulo.modulo) {
                await actualizarModulo(modalModulo.modulo.id_modulo, form)
            } else {
                await crearModulo(form)
            }
            setModalModulo({ show: false, modulo: null })
            cargarModulos(paginaModulos)
        } catch (err) {
            return { error: err.response?.data?.detail || 'Error al guardar' }
        }
    }

    // ── Eliminar módulo ───────────────────────────────────
    const handleEliminarModulo = (modulo) => {
        setConfirmar({
            show: true,
            mensaje: `¿Eliminar el módulo "${modulo.nombre_modulo || modulo.carpeta_modulo}"? También se eliminarán sus funcionalidades.`,
            onConfirmar: async () => {
                await eliminarModulo(modulo.id_modulo)
                setConfirmar({ show: false, mensaje: '', onConfirmar: null })
                if (moduloSeleccionado?.id_modulo === modulo.id_modulo) {
                    setModuloSeleccionado(null)
                    setFuncionalidades([])
                }
                cargarModulos(paginaModulos)
            }
        })
    }

    // ── Guardar funcionalidad ─────────────────────────────
    const handleGuardarFunc = async (form) => {
        try {
            if (modalFunc.func) {
                await actualizarFuncionalidad(modalFunc.func.id_funcionalidad, form)
            } else {
                await crearFuncionalidad(form)
            }
            setModalFunc({ show: false, func: null })
            cargarFuncionalidades(moduloSeleccionado.id_modulo, paginaFuncionalidades)
        } catch (err) {
            return { error: err.response?.data?.detail || 'Error al guardar' }
        }
    }

    // ── Eliminar funcionalidad ────────────────────────────
    const handleEliminarFunc = (func) => {
        setConfirmar({
            show: true,
            mensaje: `¿Eliminar la funcionalidad "${func.nombre_funcionalidad || func.carpeta_funcionalidad}"?`,
            onConfirmar: async () => {
                await eliminarFuncionalidad(func.id_funcionalidad)
                setConfirmar({ show: false, mensaje: '', onConfirmar: null })
                cargarFuncionalidades(moduloSeleccionado.id_modulo, paginaFuncionalidades)
            }
        })
    }

    // ── Render ────────────────────────────────────────────
    return (
        <div className="gf-contenedor">

            {/* ── Tabla módulos ── */}
            <div className="gf-panel">
                <div className="gf-panel-header">
                    <span className="fw-bold">Módulos</span>
                    <button
                        className="btn btn-success btn-sm"
                        onClick={() => setModalModulo({ show: true, modulo: null })}
                    >
                        <i className="bi bi-plus-lg me-1" />Nuevo
                    </button>
                </div>
                <table className="table table-hover table-sm mb-0">
                    <thead className="table-dark">
                        <tr>
                            <th>Carpeta</th>
                            <th>Nombre</th>
                            <th style={{ width: 80 }}></th>
                        </tr>
                    </thead>
                    <tbody>
                        {modulos.length === 0 && (
                            <tr><td colSpan={3} className="text-center text-muted py-3">Sin módulos</td></tr>
                        )}
                        {modulos.map(m => (
                            <tr
                                key={m.id_modulo}
                                className={moduloSeleccionado?.id_modulo === m.id_modulo ? 'table-success' : ''}
                                style={{ cursor: 'pointer' }}
                                onClick={() => handleSeleccionarModulo(m)}
                            >
                                <td>{m.carpeta_modulo}</td>
                                <td>{m.nombre_modulo}</td>
                                <td onClick={e => e.stopPropagation()}>
                                    <button
                                        className="btn btn-outline-primary btn-sm me-1"
                                        onClick={() => setModalModulo({ show: true, modulo: m })}
                                    ><i className="bi bi-pencil" /></button>
                                    <button
                                        className="btn btn-outline-danger btn-sm"
                                        onClick={() => handleEliminarModulo(m)}
                                    ><i className="bi bi-trash" /></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                <Paginador
                    pagina={paginaModulos}
                    total={totalModulos}
                    porPagina={POR_PAGINA}
                    onCambiar={cargarModulos}
                />
            </div>

            {/* ── Tabla funcionalidades ── */}
            <div className="gf-panel">
                <div className="gf-panel-header">
                    <span className="fw-bold">
                        Funcionalidades
                        {moduloSeleccionado && (
                            <span className="text-muted fw-normal ms-2">
                                — {moduloSeleccionado.nombre_modulo || moduloSeleccionado.carpeta_modulo}
                            </span>
                        )}
                    </span>
                    <button
                        className="btn btn-success btn-sm"
                        disabled={!moduloSeleccionado}
                        onClick={() => setModalFunc({ show: true, func: null })}
                    >
                        <i className="bi bi-plus-lg me-1" />Nueva
                    </button>
                </div>
                <table className="table table-hover table-sm mb-0">
                    <thead className="table-dark">
                        <tr>
                            <th>Carpeta</th>
                            <th>Nombre</th>
                            <th style={{ width: 80 }}></th>
                        </tr>
                    </thead>
                    <tbody>
                        {!moduloSeleccionado && (
                            <tr><td colSpan={3} className="text-center text-muted py-3">Seleccione un módulo</td></tr>
                        )}
                        {moduloSeleccionado && funcionalidades.length === 0 && (
                            <tr><td colSpan={3} className="text-center text-muted py-3">Sin funcionalidades</td></tr>
                        )}
                        {funcionalidades.map(f => (
                            <tr key={f.id_funcionalidad}>
                                <td>{f.carpeta_funcionalidad}</td>
                                <td>{f.nombre_funcionalidad}</td>
                                <td>
                                    <button
                                        className="btn btn-outline-primary btn-sm me-1"
                                        onClick={() => setModalFunc({ show: true, func: f })}
                                    ><i className="bi bi-pencil" /></button>
                                    <button
                                        className="btn btn-outline-danger btn-sm"
                                        onClick={() => handleEliminarFunc(f)}
                                    ><i className="bi bi-trash" /></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                <Paginador
                    pagina={paginaFuncionalidades}
                    total={totalFuncionalidades}
                    porPagina={POR_PAGINA}
                    onCambiar={(p) => cargarFuncionalidades(moduloSeleccionado.id_modulo, p)}
                />
            </div>

            {/* ── Modales ── */}
            <ModuloModal
                show={modalModulo.show}
                modulo={modalModulo.modulo}
                onGuardar={handleGuardarModulo}
                onCerrar={() => setModalModulo({ show: false, modulo: null })}
            />
            <FuncionalidadModal
                show={modalFunc.show}
                funcionalidad={modalFunc.func}
                idModulo={moduloSeleccionado?.id_modulo}
                onGuardar={handleGuardarFunc}
                onCerrar={() => setModalFunc({ show: false, func: null })}
            />
            <ConfirmarEliminar
                show={confirmar.show}
                mensaje={confirmar.mensaje}
                onConfirmar={confirmar.onConfirmar}
                onCancelar={() => setConfirmar({ show: false, mensaje: '', onConfirmar: null })}
            />
        </div>
    )
}