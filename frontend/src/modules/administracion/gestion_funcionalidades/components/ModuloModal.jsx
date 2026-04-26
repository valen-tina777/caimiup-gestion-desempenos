// frontend/src/modules/administracion/gestion_funcionalidades/components/ModuloModal.jsx
import { useState, useEffect } from 'react'

const VACIO = { carpeta_modulo: '', nombre_modulo: '', descripcion_modulo: '' }

export default function ModuloModal({ show, modulo, onGuardar, onCerrar }) {
    const [form, setForm] = useState(VACIO)
    const [error, setError] = useState(null)

    useEffect(() => {
        setForm(modulo ? { ...modulo } : VACIO)
        setError(null)
    }, [modulo, show])

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value })
        setError(null)
    }

    const handleGuardar = async () => {
        if (!form.carpeta_modulo.trim()) {
            setError('La carpeta del módulo es obligatoria')
            return
        }
        const resultado = await onGuardar(form)
        if (resultado?.error) setError(resultado.error)
    }

    if (!show) return null

    return (
        <div className="modal-overlay">
            <div className="modal-caja">
                <div className="modal-header">
                    <h5 className="mb-0">{modulo ? 'Editar módulo' : 'Nuevo módulo'}</h5>
                    <button className="btn-cerrar" onClick={onCerrar}>✕</button>
                </div>
                <div className="modal-body">
                    {error && <div className="alert alert-danger py-2">{error}</div>}
                    <div className="mb-3">
                        <label className="form-label">Carpeta <span className="text-danger">*</span></label>
                        <input
                            type="text"
                            name="carpeta_modulo"
                            className="form-control"
                            value={form.carpeta_modulo}
                            onChange={handleChange}
                            placeholder="ej: administracion"
                        />
                    </div>
                    <div className="mb-3">
                        <label className="form-label">Nombre</label>
                        <input
                            type="text"
                            name="nombre_modulo"
                            className="form-control"
                            value={form.nombre_modulo || ''}
                            onChange={handleChange}
                            placeholder="ej: Administración"
                        />
                    </div>
                    <div className="mb-3">
                        <label className="form-label">Descripción</label>
                        <textarea
                            name="descripcion_modulo"
                            className="form-control"
                            rows={3}
                            value={form.descripcion_modulo || ''}
                            onChange={handleChange}
                        />
                    </div>
                </div>
                <div className="modal-footer">
                    <button className="btn btn-secondary" onClick={onCerrar}>Cancelar</button>
                    <button className="btn btn-success" onClick={handleGuardar}>Guardar</button>
                </div>
            </div>
        </div>
    )
}
