export default function ModalConfirmar({ titulo, mensaje, detalle, onConfirmar, onCerrar, cargando, variante = "danger" }) {
  return (
    <div className="modal fade show d-block" style={{ background: "rgba(0,0,0,.45)" }} tabIndex="-1">
      <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: 420 }}>
        <div className="modal-content">
          <div className={`modal-header bg-${variante} text-white py-2`}>
            <h6 className="modal-title mb-0">
              <i className="bi bi-exclamation-triangle me-2" />{titulo}
            </h6>
            <button className="btn-close btn-close-white btn-sm" onClick={onCerrar} />
          </div>
          <div className="modal-body text-center py-4">
            <i className={`bi bi-trash text-${variante}`} style={{ fontSize: "2.2rem" }} />
            <p className="mt-3 mb-1">{mensaje}</p>
            {detalle && <p className="text-muted small mb-0">{detalle}</p>}
          </div>
          <div className="modal-footer py-2 justify-content-center gap-2">
            <button className="btn btn-sm btn-secondary" onClick={onCerrar}>Cancelar</button>
            <button className={`btn btn-sm btn-${variante}`} onClick={onConfirmar} disabled={cargando}>
              {cargando
                ? <><span className="spinner-border spinner-border-sm me-1" />Eliminando…</>
                : <><i className="bi bi-trash me-1" />Eliminar</>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
