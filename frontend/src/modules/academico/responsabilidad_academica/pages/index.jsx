import { useState, useEffect, useCallback } from 'react';
import '../estilos_propios.css';
import {
  getAniosActivos,
  getNiveles,
  getGradosPorNivel,
  getDocentesVinculados,
  createGrupo,
  updateGrupo,
  deleteGrupo,
} from '../service.api.js';
import GradoPanel   from '../components/GradoPanel.jsx';
import ModalGrupo   from '../components/ModalGrupo.jsx';
import ModalAsignaturas from '../components/ModalAsignaturas.jsx';

export default function GestionGrupos() {
  // ── Estado de selección ─────────────────────────────────────────────────────
  const [anios,          setAnios]          = useState([]);
  const [niveles,        setNiveles]        = useState([]);
  const [grados,         setGrados]         = useState([]);
  const [docentes,       setDocentes]       = useState([]);

  const [idAnio,         setIdAnio]         = useState('');
  const [anioSelec,      setAnioSelec]      = useState(null);
  const [idNivel,        setIdNivel]        = useState('');

  const [recargarKey,    setRecargarKey]    = useState(0);
  const [cargandoGrados, setCargandoGrados] = useState(false);

  // ── Modales ─────────────────────────────────────────────────────────────────
  const [modalGrupo,     setModalGrupo]     = useState(false);
  const [grupoEdicion,   setGrupoEdicion]   = useState(null);
  const [gradoActivo,    setGradoActivo]    = useState(null);

  const [modalAsig,      setModalAsig]      = useState(false);
  const [grupoAsig,      setGrupoAsig]      = useState(null);

  const [confirmElim,    setConfirmElim]    = useState(null);
  const [eliminando,     setEliminando]     = useState(false);

  const [toast,          setToast]          = useState('');

  // ── Cargar años al montar ────────────────────────────────────────────────────
  useEffect(() => {
    getAniosActivos().then(r => setAnios(r.data));
    getNiveles().then(r => setNiveles(r.data));
  }, []);

  // ── Cuando cambia el año: cargar docentes ────────────────────────────────────
  useEffect(() => {
    if (!idAnio) { setDocentes([]); setAnioSelec(null); return; }
    const a = anios.find(x => x.id_anio_escolar === parseInt(idAnio));
    setAnioSelec(a || null);
    getDocentesVinculados(idAnio).then(r => setDocentes(r.data));
  }, [idAnio, anios]);

  // ── Cuando cambia el nivel: cargar grados ────────────────────────────────────
  useEffect(() => {
    if (!idNivel) { setGrados([]); return; }
    setCargandoGrados(true);
    getGradosPorNivel(idNivel)
      .then(r => setGrados(r.data))
      .finally(() => setCargandoGrados(false));
  }, [idNivel]);

  const mostrarToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3000); };
  const recargar     = ()    => setRecargarKey(k => k + 1);

  // ── Acciones grupo ────────────────────────────────────────────────────────────
  const handleCrear = (grado) => {
    setGradoActivo(grado);
    setGrupoEdicion(null);
    setModalGrupo(true);
  };

  const handleEditar = (grupo) => {
    setGrupoEdicion(grupo);
    setGradoActivo(grados.find(g => g.id_grado === grupo.id_grado) || null);
    setModalGrupo(true);
  };

  const handleGuardar = async (payload) => {
    if (grupoEdicion) {
      await updateGrupo(grupoEdicion.id_grupo, payload);
      mostrarToast('Grupo actualizado correctamente');
    } else {
      await createGrupo(payload);
      mostrarToast('Grupo creado. Asignaturas generadas automáticamente.');
    }
    recargar();
  };

  const handleEliminar = (grupo) => setConfirmElim(grupo);

  const confirmarEliminar = async () => {
    setEliminando(true);
    try {
      await deleteGrupo(confirmElim.id_grupo);
      mostrarToast('Grupo eliminado');
      setConfirmElim(null);
      recargar();
    } catch {
      mostrarToast('Error al eliminar el grupo');
    } finally {
      setEliminando(false);
    }
  };

  const handleAsignaturas = (grupo) => { setGrupoAsig(grupo); setModalAsig(true); };

  // ── Estado badge ──────────────────────────────────────────────────────────────
  const estadoClass = { Planeado: 'bg-warning text-dark', Activo: 'bg-success', Cerrado: 'bg-secondary' };

  const listo = idAnio && idNivel && grados.length > 0;

  return (
    <div className="container-fluid py-3">

      {/* Toast */}
      {toast && (
        <div className="position-fixed top-0 end-0 m-3" style={{ zIndex: 9999 }}>
          <div className="toast show align-items-center text-white bg-success border-0">
            <div className="d-flex">
              <div className="toast-body"><i className="bi bi-check-circle me-2"></i>{toast}</div>
              <button className="btn-close btn-close-white me-2 m-auto" onClick={() => setToast('')}></button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="gg-header-card">
        <div className="d-flex align-items-center justify-content-between flex-wrap gap-2">
          <div>
            <h4 className="mb-0 fw-bold">
              <i className="bi bi-people-fill me-2"></i>
              Gestión de Grupos
            </h4>
            {anioSelec && (
              <small className="opacity-75">
                Año escolar: <strong>{anioSelec.nombre_anio}</strong>
              </small>
            )}
          </div>
          {anioSelec && (
            <span className={`badge-estado badge ${estadoClass[anioSelec.estado_anio] || 'bg-secondary'}`}>
              {anioSelec.estado_anio}
            </span>
          )}
        </div>
      </div>

      {/* Selectores */}
      <div className="gg-selectors">
        <div className="row g-3 align-items-end">
          <div className="col-md-4">
            <label className="form-label fw-semibold mb-1">
              <i className="bi bi-calendar3 me-1 text-primary"></i>Año Escolar
            </label>
            <select
              className="form-select"
              value={idAnio}
              onChange={e => setIdAnio(e.target.value)}
            >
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
              <i className="bi bi-mortarboard me-1 text-primary"></i>Nivel de Educación
            </label>
            <select
              className="form-select"
              value={idNivel}
              onChange={e => setIdNivel(e.target.value)}
              disabled={!idAnio}
            >
              <option value="">— Seleccione nivel —</option>
              {niveles.map(n => (
                <option key={n.id_nivel} value={n.id_nivel}>{n.nombre_nivel}</option>
              ))}
            </select>
          </div>
          <div className="col-md-4">
            <div className="d-flex align-items-center gap-2 mt-1">
              {docentes.length > 0 && (
                <span className="text-muted small">
                  <i className="bi bi-person-badge me-1"></i>
                  {docentes.length} docente{docentes.length !== 1 ? 's' : ''} vinculado{docentes.length !== 1 ? 's' : ''}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Grados y Grupos */}
      {!idAnio || !idNivel ? (
        <div className="text-center text-muted py-5">
          <i className="bi bi-arrow-up-circle fs-2 d-block mb-2"></i>
          Seleccione el año escolar y el nivel para gestionar los grupos.
        </div>
      ) : cargandoGrados ? (
        <div className="gg-spinner-overlay">
          <div className="spinner-border text-primary"></div>
        </div>
      ) : grados.length === 0 ? (
        <div className="gg-empty">
          <i className="bi bi-inbox fs-3 d-block mb-2"></i>
          No hay grados para este nivel.
        </div>
      ) : (
        grados.map(grado => (
          <GradoPanel
            key={grado.id_grado}
            grado={grado}
            idAnioEscolar={parseInt(idAnio)}
            docentes={docentes}
            onCrear={handleCrear}
            onEditar={handleEditar}
            onEliminar={handleEliminar}
            onAsignaturas={handleAsignaturas}
            recargarKey={recargarKey}
          />
        ))
      )}

      {/* Modal crear/editar grupo */}
      <ModalGrupo
        show={modalGrupo}
        onClose={() => setModalGrupo(false)}
        onSave={handleGuardar}
        grupo={grupoEdicion}
        docentes={docentes}
        idAnioEscolar={parseInt(idAnio)}
        idGrado={gradoActivo?.id_grado}
      />

      {/* Modal asignaturas */}
      <ModalAsignaturas
        show={modalAsig}
        onClose={() => setModalAsig(false)}
        grupo={grupoAsig}
        docentes={docentes}
      />

      {/* Modal confirmación eliminación */}
      {confirmElim && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.45)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header bg-danger text-white">
                <h5 className="modal-title"><i className="bi bi-exclamation-triangle me-2"></i>Confirmar eliminación</h5>
                <button className="btn-close btn-close-white" onClick={() => setConfirmElim(null)}></button>
              </div>
              <div className="modal-body">
                ¿Está seguro que desea eliminar el grupo <strong>{confirmElim.nombre_grupo}</strong>?
                <br />
                <small className="text-muted">Esta acción marcará el grupo como eliminado y no podrá revertirse fácilmente.</small>
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setConfirmElim(null)} disabled={eliminando}>Cancelar</button>
                <button className="btn btn-danger" onClick={confirmarEliminar} disabled={eliminando}>
                  {eliminando ? <><span className="spinner-border spinner-border-sm me-1"></span>Eliminando…</> : <><i className="bi bi-trash me-1"></i>Eliminar</>}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
