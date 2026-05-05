import { useState, useEffect, useMemo } from 'react';
import { getGrupoAsignaturas, updateGrupoAsignaturaDocente, generarGrupoAsignaturas } from '../service.api.js';

export default function ModalAsignaturas({ show, onClose, grupo, docentes }) {
  const [asignaturas, setAsignaturas]   = useState([]);
  const [cargando, setCargando]         = useState(false);
  const [guardandoId, setGuardandoId]   = useState(null);
  const [mensaje, setMensaje]           = useState('');

  useEffect(() => {
    if (show && grupo) {
      setCargando(true);
      setMensaje('');
      generarGrupoAsignaturas(grupo.id_grupo)
        .then(() => getGrupoAsignaturas(grupo.id_grupo))
        .then(r => setAsignaturas(r.data))
        .catch(() => setMensaje('Error al cargar asignaturas'))
        .finally(() => setCargando(false));
    }
  }, [show, grupo]);

  // Agrupar por área
  const porArea = useMemo(() => {
    const mapa = {};
    asignaturas.forEach(a => {
      if (!mapa[a.nombre_area]) mapa[a.nombre_area] = [];
      mapa[a.nombre_area].push(a);
    });
    return mapa;
  }, [asignaturas]);

  const handleDocente = async (idAsignatura, idDocente) => {
    setGuardandoId(idAsignatura);
    setMensaje('');
    try {
      await updateGrupoAsignaturaDocente(grupo.id_grupo, idAsignatura, {
        id_docente: idDocente ? parseInt(idDocente) : null,
      });
      setAsignaturas(prev =>
        prev.map(a =>
          a.id_asignatura === idAsignatura
            ? {
                ...a,
                id_docente: idDocente ? parseInt(idDocente) : null,
                nombre_docente: docentes.find(d => d.id_persona === parseInt(idDocente))?.nombre_completo || null,
              }
            : a
        )
      );
      setMensaje('✓ Guardado');
      setTimeout(() => setMensaje(''), 2000);
    } catch {
      setMensaje('Error al guardar');
    } finally {
      setGuardandoId(null);
    }
  };

  if (!show) return null;

  return (
    <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.45)' }}>
      <div className="modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable">
        <div className="modal-content">
          <div className="modal-header" style={{ background: '#1e3a5f', color: '#fff' }}>
            <h5 className="modal-title">
              <i className="bi bi-journal-bookmark me-2"></i>
              Asignaturas — Grupo <strong>{grupo?.nombre_grupo}</strong>
            </h5>
            <button type="button" className="btn-close btn-close-white" onClick={onClose}></button>
          </div>

          <div className="modal-body">
            {mensaje && (
              <div className={`alert py-2 ${mensaje.startsWith('✓') ? 'alert-success' : 'alert-danger'}`}>
                {mensaje}
              </div>
            )}

            {cargando ? (
              <div className="gg-spinner-overlay">
                <div className="spinner-border text-primary"></div>
              </div>
            ) : Object.keys(porArea).length === 0 ? (
              <div className="gg-empty">
                <i className="bi bi-inbox fs-3 d-block mb-2"></i>
                No hay asignaturas registradas para este grupo.
              </div>
            ) : (
              Object.entries(porArea).map(([area, items]) => (
                <div key={area}>
                  <div className="gg-asignatura-area-title">
                    <i className="bi bi-folder2 me-1"></i>{area}
                  </div>
                  {items.map(item => (
                    <div className="gg-asignatura-row" key={item.id_asignatura}>
                      <span className="gg-asignatura-nombre">{item.nombre_asignatura}</span>
                      <select
                        className="form-select gg-asignatura-select"
                        value={item.id_docente ?? ''}
                        disabled={guardandoId === item.id_asignatura}
                        onChange={e => handleDocente(item.id_asignatura, e.target.value || null)}
                      >
                        <option value="">— Sin docente —</option>
                        {docentes.map(d => (
                          <option key={d.id_persona} value={d.id_persona}>{d.nombre_completo}</option>
                        ))}
                      </select>
                      {guardandoId === item.id_asignatura && (
                        <span className="spinner-border spinner-border-sm text-primary ms-1"></span>
                      )}
                    </div>
                  ))}
                </div>
              ))
            )}
          </div>

          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={onClose}>Cerrar</button>
          </div>
        </div>
      </div>
    </div>
  );
}
