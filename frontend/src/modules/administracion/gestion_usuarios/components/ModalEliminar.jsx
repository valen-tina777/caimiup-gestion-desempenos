export default function ModalEliminar({ usuario, onConfirmar, onCerrar, cargando }) {
  return (
    <div
      className="modal fade show d-block"
      style={{ background: "rgba(0,0,0,.45)" }}
      tabIndex="-1"
    >
      <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: 420 }}>
        <div className="modal-content">
          <div className="modal-header bg-danger text-white py-2">
            <h6 className="modal-title mb-0">
              <i className="bi bi-exclamation-triangle me-2" />
              Eliminar Usuario
            </h6>
            <button className="btn-close btn-close-white btn-sm" onClick={onCerrar} />
          </div>
          <div className="modal-body text-center py-4">
            <i className="bi bi-person-x text-danger" style={{ fontSize: "2.5rem" }} />
         
            <p className="mt-3 mb-1">
              ¿Deseas eliminar el acceso de <strong>{usuario.nombres} {usuario.apellidos}</strong>?
            </p>
            <p className="text-muted small">Login: <strong>{usuario.login}</strong></p>
            <p className="text-muted small mb-0">
              La persona seguirá registrada en el sistema. Solo se eliminarán sus credenciales y roles.
            </p>
          
          </div>
          <div className="modal-footer py-2 justify-content-center gap-2">
            <button className="btn btn-sm btn-secondary" onClick={onCerrar}>
              Cancelar
            </button>
            <button
              className="btn btn-sm btn-danger"
              onClick={onConfirmar}
              disabled={cargando}
            >
              {cargando ? (
                <><span className="spinner-border spinner-border-sm me-1" />Eliminando…</>
              ) : (
                <><i className="bi bi-trash me-1" />Eliminar</>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
