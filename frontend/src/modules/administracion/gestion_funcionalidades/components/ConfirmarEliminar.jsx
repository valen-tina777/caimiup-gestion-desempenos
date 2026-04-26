// frontend/src/modules/administracion/gestion_funcionalidades/components/ConfirmarEliminar.jsx
export default function ConfirmarEliminar({ show, mensaje, onConfirmar, onCancelar }) {
    if (!show) return null
    return (
        <div className="modal-overlay">
            <div className="modal-caja" style={{ maxWidth: 400 }}>
                <div className="modal-header">
                    <h5 className="mb-0">Confirmar eliminación</h5>
                    <button className="btn-cerrar" onClick={onCancelar}>✕</button>
                </div>
                <div className="modal-body">
                    <p>{mensaje || '¿Está seguro que desea eliminar este registro?'}</p>
                </div>
                <div className="modal-footer">
                    <button className="btn btn-secondary" onClick={onCancelar}>Cancelar</button>
                    <button className="btn btn-danger" onClick={onConfirmar}>Eliminar</button>
                </div>
            </div>
        </div>
    )
}