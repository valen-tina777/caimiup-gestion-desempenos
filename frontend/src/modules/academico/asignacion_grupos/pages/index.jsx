import { useState, useEffect } from 'react';
import '../estilos_propios.css';
import { getAniosActivos, getNiveles, getGruposPorNivel } from '../service.api.js';
import PanelAutomatico        from '../components/PanelAutomatico.jsx';
import ModalAsignacionManual  from '../components/ModalAsignacionManual.jsx';

export default function AsignacionGrupos() {
  // ── Selección ────────────────────────────────────────────────────────────────
  const [anios,          setAnios]          = useState([]);
  const [niveles,        setNiveles]        = useState([]);
  const [grupos,         setGrupos]         = useState([]);

  const [idAnio,         setIdAnio]         = useState('');
  const [anioSelec,      setAnioSelec]      = useState(null);
  const [idNivel,        setIdNivel]        = useState('');

  const [cargandoGrupos, setCargandoGrupos] = useState(false);
  const [recargarKey,    setRecargarKey]    = useState(0);

  // ── Modal manual ─────────────────────────────────────────────────────────────
  const [modalManual,    setModalManual]    = useState(false);
  const [grupoSelec,     setGrupoSelec]     = useState(null);

  // ── Carga inicial ─────────────────────────────────────────────────────────────
  useEffect(() => {
    getAniosActivos().then(r => setAnios(r.data));
    getNiveles().then(r => setNiveles(r.data));
  }, []);

  useEffect(() => {
    if (!idAnio) { setAnioSelec(null); return; }
    setAnioSelec(anios.find(a => a.id_anio_escolar === parseInt(idAnio)) || null);
  }, [idAnio, anios]);

  useEffect(() => {
    if (!idAnio || !idNivel) { setGrupos([]); return; }
    setCargandoGrupos(true);
    getGruposPorNivel(idAnio, idNivel)
      .then(r => setGrupos(r.data))
      .catch(() => setGrupos([]))
      .finally(() => setCargandoGrupos(false));
  }, [idAnio, idNivel, recargarKey]);

  const recargar = () => setRecargarKey(k => k + 1);

  // ── Agrupar grupos por grado ──────────────────────────────────────────────────
  const porGrado = grupos.reduce((acc, g) => {
    const key = `${g.id_grado}__${g.nombre_grado}`;
    if (!acc[key]) acc[key] = { id_grado: g.id_grado, nombre_grado: g.nombre_grado, grupos: [] };
    acc[key].grupos.push(g);
    return acc;
  }, {});

  const handleAbrirGrupo = (grupo) => {
    setGrupoSelec({ ...grupo, nombre_grado: grupo.nombre_grado });
    setModalManual(true);
  };

  // ── Barra de cupo ─────────────────────────────────────────────────────────────
  const CupoBar = ({ asignados, maxima }) => {
    if (!maxima) return <div className="ag-cupo-texto text-muted">{asignados} estudiantes</div>;
    const pct   = Math.min(100, Math.round((asignados / maxima) * 100));
    const clase = pct >= 100 ? 'ag-cupo-lleno' : pct >= 75 ? 'ag-cupo-medio' : 'ag-cupo-ok';
    return (
      <>
        <div className="ag-cupo-bar">
          <div className={`ag-cupo-fill ${clase}`} style={{ width: `${pct}%` }}></div>
        </div>
        <div className="ag-cupo-texto">{asignados} / {maxima} ({pct}%)</div>
      </>
    );
  };

  const estadoClass = { Planeado: 'bg-warning text-dark', Activo: 'bg-success', Cerrado: 'bg-secondary' };

  return (
    <div className="container-fluid py-3">

      {/* Header */}
      <div className="ag-header-card">
        <div className="d-flex align-items-center justify-content-between flex-wrap gap-2">
          <div>
            <h4 className="mb-0 fw-bold">
              <i className="bi bi-diagram-3 me-2"></i>
              Asignación de Estudiantes a Grupos
            </h4>
            {anioSelec && (
              <small className="opacity-75">Año escolar: <strong>{anioSelec.nombre_anio}</strong></small>
            )}
          </div>
          {anioSelec && (
            <span className={`badge ${estadoClass[anioSelec.estado_anio] || 'bg-secondary'}`}>
              {anioSelec.estado_anio}
            </span>
          )}
        </div>
      </div>

      {/* Selectores */}
      <div className="ag-selectors">
        <div className="row g-3 align-items-end">
          <div className="col-md-4">
            <label className="form-label fw-semibold mb-1">
              <i className="bi bi-calendar3 me-1 text-success"></i>Año Escolar
            </label>
            <select className="form-select" value={idAnio} onChange={e => { setIdAnio(e.target.value); setIdNivel(''); }}>
              <option value="">— Seleccione año escolar —</option>
              {anios.map(a => (
                <option key={a.id_anio_escolar} value={a.id_anio_escolar}>
                  {a.nombre_anio} ({a.estado_anio})
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-4">
            <label className="form-label fw-semibold mb-1">
              <i className="bi bi-mortarboard me-1 text-success"></i>Nivel de Educación
            </label>
            <select className="form-select" value={idNivel} onChange={e => setIdNivel(e.target.value)} disabled={!idAnio}>
              <option value="">— Seleccione nivel —</option>
              {niveles.map(n => (
                <option key={n.id_nivel} value={n.id_nivel}>{n.nombre_nivel}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Panel automático */}
      {idAnio && (
        <PanelAutomatico
          idAnioEscolar={parseInt(idAnio)}
          nombreAnio={anioSelec?.nombre_anio}
          onAsignado={recargar}
        />
      )}

      {/* Sección manual */}
      {idAnio && idNivel && (
        <>
          <h6 className="fw-bold text-success mb-3">
            <i className="bi bi-hand-index me-2"></i>
            Asignación Manual — haga clic en un grupo para gestionar sus estudiantes
          </h6>

          {cargandoGrupos ? (
            <div className="ag-spinner-overlay">
              <div className="spinner-border text-success"></div>
            </div>
          ) : Object.keys(porGrado).length === 0 ? (
            <div className="text-center text-muted py-4">
              <i className="bi bi-inbox fs-3 d-block mb-2"></i>
              No hay grupos para este nivel y año escolar.
            </div>
          ) : (
            Object.values(porGrado).map(({ id_grado, nombre_grado, grupos: grs }) => (
              <GradoPanel key={id_grado} nombreGrado={nombre_grado}>
                {grs.map(g => (
                  <div
                    key={g.id_grupo}
                    className="ag-grupo-card"
                    onClick={() => handleAbrirGrupo(g)}
                    title="Clic para gestionar estudiantes"
                  >
                    <div className="d-flex justify-content-between align-items-start">
                      <span className="ag-grupo-nombre">{g.nombre_grupo}</span>
                      <span className={`badge ${estadoClass[g.estado_grupo] || 'bg-secondary'}`} style={{ fontSize: '0.7rem' }}>
                        {g.estado_grupo}
                      </span>
                    </div>
                    {g.jornada && (
                      <div className="ag-grupo-info">
                        <i className="bi bi-clock me-1"></i>{g.jornada}
                        {g.aula && <span className="ms-2"><i className="bi bi-door-open me-1"></i>{g.aula}</span>}
                      </div>
                    )}
                    <CupoBar asignados={g.total_asignados} maxima={g.capacidad_maxima} />
                    <div className="mt-2">
                      <small className="text-success fw-semibold">
                        <i className="bi bi-pencil-square me-1"></i>Gestionar estudiantes
                      </small>
                    </div>
                  </div>
                ))}
              </GradoPanel>
            ))
          )}
        </>
      )}

      {!idAnio && (
        <div className="text-center text-muted py-5">
          <i className="bi bi-arrow-up-circle fs-2 d-block mb-2"></i>
          Seleccione el año escolar para comenzar.
        </div>
      )}

      {/* Modal asignación manual */}
      <ModalAsignacionManual
        show={modalManual}
        onClose={() => { setModalManual(false); recargar(); }}
        grupo={grupoSelec}
        idAnioEscolar={parseInt(idAnio)}
      />
    </div>
  );
}

// ── Subcomponente GradoPanel ──────────────────────────────────────────────────
function GradoPanel({ nombreGrado, children }) {
  const [abierto, setAbierto] = useState(true);
  return (
    <div className="ag-grado-panel">
      <div className="ag-grado-header" onClick={() => setAbierto(!abierto)}>
        <span className="ag-grado-title">
          <i className={`bi bi-chevron-${abierto ? 'down' : 'right'}`}></i>
          {nombreGrado}
        </span>
      </div>
      {abierto && (
        <div className="ag-grado-body">
          <div className="ag-grupo-list">{children}</div>
        </div>
      )}
    </div>
  );
}
