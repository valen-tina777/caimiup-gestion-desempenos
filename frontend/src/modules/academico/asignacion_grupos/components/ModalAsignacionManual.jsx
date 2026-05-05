import { useState, useEffect, useMemo } from 'react';
import {
  getEstudiantesGrupo,
  getEstudiantesDisponibles,
  asignarEstudiante,
} from '../service.api.js';

export default function ModalAsignacionManual({ show, onClose, grupo, idAnioEscolar }) {
  const [asignados,    setAsignados]    = useState([]);
  const [disponibles,  setDisponibles]  = useState([]);
  const [cargando,     setCargando]     = useState(false);
  const [procesando,   setProcesando]   = useState(null);
  const [busqAsig,     setBusqAsig]     = useState('');
  const [busqDisp,     setBusqDisp]     = useState('');
  const [mensaje,      setMensaje]      = useState('');

  const cargar = () => {
    if (!grupo || !idAnioEscolar) return;
    setCargando(true);
    Promise.all([
      getEstudiantesGrupo(grupo.id_grupo, idAnioEscolar),
      getEstudiantesDisponibles(grupo.id_grado, idAnioEscolar),
    ])
      .then(([rAsig, rDisp]) => {
        setAsignados(rAsig.data);
        setDisponibles(rDisp.data);
      })
      .catch(() => setMensaje('Error al cargar estudiantes'))
      .finally(() => setCargando(false));
  };

  useEffect(() => {
    if (show) { setBusqAsig(''); setBusqDisp(''); setMensaje(''); cargar(); }
  }, [show, grupo]);

  const mostrarMensaje = (msg) => { setMensaje(msg); setTimeout(() => setMensaje(''), 2500); };

  const handleAsignar = async (estudiante) => {
    if (grupo.capacidad_maxima && asignados.length >= grupo.capacidad_maxima) {
      mostrarMensaje(`⚠️ El grupo ${grupo.nombre_grupo} ya alcanzó su capacidad máxima (${grupo.capacidad_maxima})`);
      return;
    }
    setProcesando(estudiante.id_matricula);
    try {
      await asignarEstudiante({ id_matricula: estudiante.id_matricula, id_grupo: grupo.id_grupo });
      setDisponibles(prev => prev.filter(e => e.id_matricula !== estudiante.id_matricula));
      setAsignados(prev => [...prev, { ...estudiante, id_grupo: grupo.id_grupo }]);
    } catch {
      mostrarMensaje('Error al asignar estudiante');
    } finally {
      setProcesando(null);
    }
  };

  const handleRetirar = async (estudiante) => {
    setProcesando(estudiante.id_matricula);
    try {
      await asignarEstudiante({ id_matricula: estudiante.id_matricula, id_grupo: null });
      setAsignados(prev => prev.filter(e => e.id_matricula !== estudiante.id_matricula));
      setDisponibles(prev => [...prev, { ...estudiante, id_grupo: null }].sort((a, b) =>
        a.nombre_completo.localeCompare(b.nombre_completo)
      ));
    } catch {
      mostrarMensaje('Error al retirar estudiante');
    } finally {
      setProcesando(null);
    }
  };

  const asignadosFiltrados = useMemo(() =>
    asignados.filter(e => e.nombre_completo.toLowerCase().includes(busqAsig.toLowerCase())),
    [asignados, busqAsig]
  );

  const disponiblesFiltrados = useMemo(() =>
    disponibles.filter(e => e.nombre_completo.toLowerCase().includes(busqDisp.toLowerCase())),
    [disponibles, busqDisp]
  );

  const pctOcupado = grupo?.capacidad_maxima
    ? Math.min(100, Math.round((asignados.length / grupo.capacidad_maxima) * 100))
    : null;

  // ── Todos los hooks antes del return condicional ──────────────────────────
  if (!show) return null;

  return (
    <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable">
        <div className="modal-content">

          <div className="modal-header" style={{ background: '#1a4731', color: '#fff' }}>
            <div>
              <h5 className="modal-title mb-0">
                <i className="bi bi-people me-2"></i>
                Asignación Manual — Grupo <strong>{grupo?.nombre_grupo}</strong>
                <span className="ms-2 badge bg-light text-dark" style={{ fontSize: '0.75rem' }}>
                  {grupo?.nombre_grado}
                </span>
              </h5>
              {grupo?.capacidad_maxima && (
                <small className="opacity-75">
                  {asignados.length} / {grupo.capacidad_maxima} estudiantes asignados
                </small>
              )}
            </div>
            <button className="btn-close btn-close-white" onClick={onClose}></button>
          </div>

          <div className="modal-body">
            {mensaje && (
              <div className={`alert py-2 mb-3 ${mensaje.startsWith('⚠️') ? 'alert-warning' : mensaje.startsWith('Error') ? 'alert-danger' : 'alert-info'}`}>
                {mensaje}
              </div>
            )}

            {pctOcupado !== null && (
              <div className="mb-3">
                <div className="ag-cupo-bar">
                  <div
                    className={`ag-cupo-fill ${pctOcupado >= 100 ? 'ag-cupo-lleno' : pctOcupado >= 75 ? 'ag-cupo-medio' : 'ag-cupo-ok'}`}
                    style={{ width: `${pctOcupado}%` }}
                  ></div>
                </div>
                <small className="text-muted">
                  Ocupación: {pctOcupado}% ({asignados.length}/{grupo.capacidad_maxima})
                </small>
              </div>
            )}

            {cargando ? (
              <div className="ag-spinner-overlay">
                <div className="spinner-border text-success"></div>
              </div>
            ) : (
              <div className="row g-3">

                <div className="col-md-6">
                  <div className="ag-col-header ag-col-header-asignados">
                    <i className="bi bi-check-circle me-1"></i>
                    Asignados al grupo ({asignados.length})
                  </div>
                  <input
                    className="form-control form-control-sm ag-search-input"
                    placeholder="Buscar estudiante..."
                    value={busqAsig}
                    onChange={e => setBusqAsig(e.target.value)}
                  />
                  <div className="ag-student-list">
                    {asignadosFiltrados.length === 0 ? (
                      <div className="ag-empty-list">
                        <i className="bi bi-inbox d-block fs-4 mb-1"></i>
                        Sin estudiantes asignados
                      </div>
                    ) : (
                      asignadosFiltrados.map(e => (
                        <div className="ag-student-item" key={e.id_matricula}>
                          <div>
                            <div className="ag-student-nombre">{e.nombre_completo}</div>
                            <div className="ag-student-doc">{e.numero_documento}</div>
                          </div>
                          <button
                            className="btn btn-sm btn-outline-danger"
                            title="Retirar del grupo"
                            disabled={procesando === e.id_matricula}
                            onClick={() => handleRetirar(e)}
                          >
                            {procesando === e.id_matricula
                              ? <span className="spinner-border spinner-border-sm"></span>
                              : <i className="bi bi-arrow-right"></i>}
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="col-md-6">
                  <div className="ag-col-header ag-col-header-disponibles">
                    <i className="bi bi-person-plus me-1"></i>
                    Disponibles sin grupo ({disponibles.length})
                  </div>
                  <input
                    className="form-control form-control-sm ag-search-input"
                    placeholder="Buscar estudiante..."
                    value={busqDisp}
                    onChange={e => setBusqDisp(e.target.value)}
                  />
                  <div className="ag-student-list">
                    {disponiblesFiltrados.length === 0 ? (
                      <div className="ag-empty-list">
                        <i className="bi bi-check-all d-block fs-4 mb-1"></i>
                        Todos los estudiantes están asignados
                      </div>
                    ) : (
                      disponiblesFiltrados.map(e => (
                        <div className="ag-student-item" key={e.id_matricula}>
                          <button
                            className="btn btn-sm btn-outline-success"
                            title="Asignar a este grupo"
                            disabled={procesando === e.id_matricula}
                            onClick={() => handleAsignar(e)}
                          >
                            {procesando === e.id_matricula
                              ? <span className="spinner-border spinner-border-sm"></span>
                              : <i className="bi bi-arrow-left"></i>}
                          </button>
                          <div>
                            <div className="ag-student-nombre">{e.nombre_completo}</div>
                            <div className="ag-student-doc">{e.numero_documento}</div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

              </div>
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
