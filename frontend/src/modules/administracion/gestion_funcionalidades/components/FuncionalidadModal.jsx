// frontend/src/modules/administracion/gestion_funcionalidades/components/FuncionalidadModal.jsx
import { useState, useEffect } from 'react'

const VACIO = { carpeta_funcionalidad: '', nombre_funcionalidad: '', descripcion_funcionalidad: '' }

export default function FuncionalidadModal({ show, funcionalidad, idModulo, onGuardar, onCerrar }) {
    const [form, setForm] = useState(VACIO)
    const [error, setError] = useState(null)

    useEffect(() => {
        setForm(funcionalidad ? { ...funcionalidad } : VACIO)
        setError(null)
    }, [funcionalidad, show])

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value })
        setError(null)
    }

    const handleGuardar = async () => {
        if (!form.carpeta_funcionalidad.trim()) {
            setError('La carpeta de la funcionalidad es obligatoria')
            return
        }
        const resultado = await onGuardar({ ...form, id_modulo: idModulo })
        if (resultado?.error) setError(resultado.error)
    }

    if (!show) return null

    return (
        <div className="modal-overlay">
            <div className="modal-caja">
                <div className="modal-header">
                    <h5 className="mb-0">{funcionalidad ? 'Editar funcionalidad' : 'Nueva funcionalidad'}</h5>
                    <button className="btn-cerrar" onClick={onCerrar}>✕</button>
                </div>
                <div className="modal-body">
                    {error && <div className="alert alert-danger py-2">{error}</div>}
                    <div className="mb-3">
                        <label className="form-label">Carpeta <span className="text-danger">*</span></label>
                        <input
                            type="text"
                            name="carpeta_funcionalidad"
                            className="form-control"
                            value={form.carpeta_funcionalidad}
                            onChange={handleChange}
                            placeholder="ej: gestion_usuarios"
                        />
                    </div>
                    <div className="mb-3">
                        <label className="form-label">Nombre</label>
                        <input
                            type="text"
                            name="nombre_funcionalidad"
                            className="form-control"
                            value={form.nombre_funcionalidad || ''}
                            onChange={handleChange}
                            placeholder="ej: Gestión de usuarios"
                        />
                    </div>
                    <div className="mb-3">
                        <label className="form-label">Descripción</label>
                        <textarea
                            name="descripcion_funcionalidad"
                            className="form-control"
                            rows={3}
                            value={form.descripcion_funcionalidad || ''}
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