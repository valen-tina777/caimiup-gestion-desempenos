export default function ModalDesvincular({ persona, onConfirmar, onCerrar, cargando }) {
  return (
    <div className="modal fade show d-block" style={{ background: "rgba(0,0,0,.45)" }} tabIndex="-1">
      <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: 420 }}>
        <div className="modal-content">
          <div className="modal-header bg-warning py-2">
            <h6 className="modal-title mb-0">
              <i className="bi bi-exclamation-triangle me-2" />Desvincular Docente
            </h6>
            <button className="btn-close btn-sm" onClick={onCerrar} />
          </div>
          <div className="modal-body text-center py-4">
            <i className="bi bi-mortarboard text-warning" style={{ fontSize: "2.5rem" }} />
            <p className="mt-3 mb-1">
              ¿Deseas desvincular a <strong>{persona.nombres} {persona.apellidos}</strong> como docente?
            </p>
            <p className="text-muted small mb-0">
              La persona seguirá registrada en el sistema. Solo se eliminará su vínculo docente.
            </p>
          </div>
          <div className="modal-footer py-2 justify-content-center gap-2">
            <button className="btn btn-sm btn-secondary" onClick={onCerrar}>Cancelar</button>
            <button className="btn btn-sm btn-warning" onClick={onConfirmar} disabled={cargando}>
              {cargando
                ? <><span className="spinner-border spinner-border-sm me-1" />Desvinculando…</>
                : <><i className="bi bi-x-circle me-1" />Desvincular</>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
