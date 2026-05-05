import { useState } from 'react';
import { asignacionAutomatica } from '../service.api.js';

export default function PanelAutomatico({ idAnioEscolar, nombreAnio, onAsignado }) {
  const [ejecutando,  setEjecutando]  = useState(false);
  const [resultado,   setResultado]   = useState(null);
  const [confirmando, setConfirmando] = useState(false);

  const handleEjecutar = async () => {
    setEjecutando(true);
    setResultado(null);
    try {
      const r = await asignacionAutomatica({ id_anio_escolar: idAnioEscolar });
      setResultado(r.data);
      onAsignado && onAsignado();
    } catch (err) {
      setResultado({ error: err?.response?.data?.detail || 'Error en la asignación automática' });
    } finally {
      setEjecutando(false);
      setConfirmando(false);
    }
  };

  return (
    <div className="ag-auto-card">
      <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
        <div>
          <h6 className="mb-0">
            <i className="bi bi-lightning-charge me-2"></i>
            Asignación Automática
          </h6>
          <small className="text-muted">
            Distribuye aleatoriamente los estudiantes sin grupo a los grupos disponibles con cupo.
          </small>
        </div>
        {!confirmando ? (
          <button
            className="btn btn-success"
            onClick={() => setConfirmando(true)}
            disabled={ejecutando || !idAnioEscolar}
          >
            <i className="bi bi-magic me-1"></i> Ejecutar
          </button>
        ) : (
          <div className="d-flex gap-2 align-items-center">
            <span className="text-warning fw-semibold small">
              <i className="bi bi-exclamation-triangle me-1"></i>
              ¿Confirmar asignación para <strong>{nombreAnio}</strong>?
            </span>
            <button className="btn btn-sm btn-success" onClick={handleEjecutar} disabled={ejecutando}>
              {ejecutando
                ? <><span className="spinner-border spinner-border-sm me-1"></span>Procesando…</>
                : <><i className="bi bi-check-lg me-1"></i>Sí, ejecutar</>}
            </button>
            <button className="btn btn-sm btn-secondary" onClick={() => setConfirmando(false)} disabled={ejecutando}>
              Cancelar
            </button>
          </div>
        )}
      </div>

      {/* Resultado */}
      {resultado && (
        resultado.error ? (
          <div className="alert alert-danger py-2">{resultado.error}</div>
        ) : (
          <div>
            <div className="d-flex gap-3 mb-3 flex-wrap">
              <div className="badge bg-success fs-6 px-3 py-2">
                <i className="bi bi-check-circle me-1"></i>
                {resultado.total_asignados} asignados
              </div>
              {resultado.sin_cupo > 0 && (
                <div className="badge bg-warning text-dark fs-6 px-3 py-2">
                  <i className="bi bi-exclamation-circle me-1"></i>
                  {resultado.sin_cupo} sin cupo disponible
                </div>
              )}
            </div>
            {resultado.detalle?.length > 0 && (
              <table className="table table-sm ag-resumen-table">
                <thead>
                  <tr>
                    <th>Grado</th>
                    <th className="text-center">Total</th>
                    <th className="text-center">Asignados</th>
                    <th className="text-center">Sin grupo</th>
                  </tr>
                </thead>
                <tbody>
                  {resultado.detalle.map((d, i) => (
                    <tr key={i}>
                      <td>{d.nombre_grado}</td>
                      <td className="text-center">{d.total}</td>
                      <td className="text-center">
                        <span className="badge bg-success">{d.asignados}</span>
                      </td>
                      <td className="text-center">
                        {d.sin_grupo > 0
                          ? <span className="badge bg-warning text-dark">{d.sin_grupo}</span>
                          : <span className="badge bg-light text-muted">0</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )
      )}
    </div>
  );
}
