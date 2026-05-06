import { useState, useEffect } from 'react';
import {
  getPeriodos,
  getDesempeniosVinculacion,
  vincularDesempenio,
  desvincularDesempenio,
  createDesempenio,
  updateDesempenio,
  deleteDesempenio,
} from '../service.api.js';

export default function ModalDesempenios({ show, onClose, grupoAsignatura }) {
  const [periodos,       setPeriodos]       = useState([]);
  const [idPeriodo,      setIdPeriodo]      = useState(null);
  const [desempenios,    setDesempenios]    = useState([]);
  const [cargando,       setCargando]       = useState(false);
  const [procesando,     setProcesando]     = useState(null);
  const [editandoId,     setEditandoId]     = useState(null);
  const [editTexto,      setEditTexto]      = useState('');
  const [nuevoTexto,     setNuevoTexto]     = useState('');
  const [mostrarNuevo,   setMostrarNuevo]   = useState(false);
  const [guardandoNuevo, setGuardandoNuevo] = useState(false);
  const [mensaje,        setMensaje]        = useState({ texto: '', tipo: '' });

  // ── Cargar periodos al abrir ──────────────────────────────────────────────
  useEffect(() => {
    if (show && grupoAsignatura) {
      setIdPeriodo(null);
      setDesempenios([]);
      setMostrarNuevo(false);
      setNuevoTexto('');
      setEditandoId(null);
      getPeriodos(grupoAsignatura.id_anio_escolar)
        .then(r => setPeriodos(r.data))
        .catch(() => mostrarMensaje('Error al cargar periodos', 'danger'));
    }
  }, [show, grupoAsignatura]);

  // ── Cargar desempeños al seleccionar periodo ──────────────────────────────
  useEffect(() => {
    if (idPeriodo && grupoAsignatura) {
      cargarDesempenios();
    }
  }, [idPeriodo]);

  const cargarDesempenios = () => {
    setCargando(true);
    getDesempeniosVinculacion(
      grupoAsignatura.id_asignatura,
      grupoAsignatura.id_grupo,
      idPeriodo
    )
      .then(r => setDesempenios(r.data))
      .catch(() => mostrarMensaje('Error al cargar desempeños', 'danger'))
      .finally(() => setCargando(false));
  };

  const mostrarMensaje = (texto, tipo = 'success') => {
    setMensaje({ texto, tipo });
    setTimeout(() => setMensaje({ texto: '', tipo: '' }), 2500);
  };

  if (!show) return null;

  // ── Vincular / desvincular toggle ─────────────────────────────────────────
  const handleToggleVinculo = async (d) => {
  console.log('payload vincular:', {
    id_desempenio: d.id_desempenio,
    id_grupo: grupoAsignatura.id_grupo,
    id_periodo: idPeriodo,
  });
    setProcesando(d.id_desempenio);
    try {
      const payload = {
        id_desempenio: d.id_desempenio,
        id_grupo:      grupoAsignatura.id_grupo,
        id_periodo:    idPeriodo,
      };
      if (d.vinculado) {
        await desvincularDesempenio(payload);
      } else {
        await vincularDesempenio(payload);
      }
      setDesempenios(prev =>
        prev.map(x => x.id_desempenio === d.id_desempenio ? { ...x, vinculado: !x.vinculado } : x)
      );
    } catch {
      mostrarMensaje('Error al cambiar vinculación', 'danger');
    } finally {
      setProcesando(null);
    }
  };

  // ── Editar desempeño ──────────────────────────────────────────────────────
  const handleIniciarEdicion = (d) => {
    setEditandoId(d.id_desempenio);
    setEditTexto(d.descripcion_desempenio);
  };

  const handleGuardarEdicion = async (id_desempenio) => {
    if (!editTexto.trim()) return;
    setProcesando(id_desempenio);
    try {
      await updateDesempenio(id_desempenio, { descripcion_desempenio: editTexto.trim() });
      setDesempenios(prev =>
        prev.map(x => x.id_desempenio === id_desempenio
          ? { ...x, descripcion_desempenio: editTexto.trim() } : x)
      );
      setEditandoId(null);
      mostrarMensaje('Desempeño actualizado');
    } catch {
      mostrarMensaje('Error al actualizar', 'danger');
    } finally {
      setProcesando(null);
    }
  };

  // ── Eliminar desempeño ────────────────────────────────────────────────────
  const handleEliminar = async (d) => {
    if (!window.confirm(`¿Eliminar el desempeño "${d.descripcion_desempenio.substring(0, 60)}..."?`)) return;
    setProcesando(d.id_desempenio);
    try {
      await deleteDesempenio(d.id_desempenio);
      setDesempenios(prev => prev.filter(x => x.id_desempenio !== d.id_desempenio));
      mostrarMensaje('Desempeño eliminado');
    } catch {
      mostrarMensaje('Error al eliminar', 'danger');
    } finally {
      setProcesando(null);
    }
  };

  // ── Crear nuevo desempeño ─────────────────────────────────────────────────
  const handleCrear = async () => {
    if (!nuevoTexto.trim()) return;
    setGuardandoNuevo(true);
    try {
      await createDesempenio({
        id_asignatura: grupoAsignatura.id_asignatura,
        descripcion_desempenio: nuevoTexto.trim(),
      });
      setNuevoTexto('');
      setMostrarNuevo(false);
      mostrarMensaje('Desempeño creado');
      if (idPeriodo) cargarDesempenios();
    } catch {
      mostrarMensaje('Error al crear desempeño', 'danger');
    } finally {
      setGuardandoNuevo(false);
    }
  };

  const vinculados   = desempenios.filter(d => d.vinculado);
  const noVinculados = desempenios.filter(d => !d.vinculado);

  return (
    <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable">
        <div className="modal-content">

          {/* Header */}
          <div className="modal-header dp-modal-header">
            <div>
              <h5 className="modal-title mb-0">
                <i className="bi bi-clipboard-check me-2"></i>
                {grupoAsignatura?.nombre_asignatura}
                <span className="ms-2 badge bg-light text-dark" style={{ fontSize: '0.72rem' }}>
                  {grupoAsignatura?.nombre_grupo} · {grupoAsignatura?.nombre_grado}
                </span>
              </h5>
              <small className="opacity-75">{grupoAsignatura?.nombre_area}</small>
            </div>
            <button className="btn-close btn-close-white" onClick={onClose}></button>
          </div>

          <div className="modal-body">
            {mensaje.texto && (
              <div className={`alert alert-${mensaje.tipo} py-2 mb-3`}>{mensaje.texto}</div>
            )}

            {/* Selector de periodo */}
            <div className="mb-4">
              <div className="dp-seccion-titulo">
                <i className="bi bi-calendar-range me-1"></i>Seleccione el periodo académico
              </div>
              <div className="d-flex flex-wrap gap-2">
                {periodos.map(p => (
                  <button
                    key={p.id_periodo}
                    className={`dp-periodo-btn ${idPeriodo === p.id_periodo ? 'activo' : ''}`}
                    onClick={() => setIdPeriodo(p.id_periodo)}
                  >
                    <i className="bi bi-calendar3 me-1"></i>
                    Periodo {p.orden_periodo}
                    <span className="ms-1 fw-normal" style={{ fontSize: '0.7rem' }}>
                      ({p.fecha_inicio} → {p.fecha_fin})
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Contenido desempeños */}
            {!idPeriodo ? (
              <div className="dp-empty">
                <i className="bi bi-arrow-up-circle fs-3 d-block mb-2"></i>
                Seleccione un periodo para gestionar los desempeños.
              </div>
            ) : cargando ? (
              <div className="dp-spinner-overlay">
                <div className="spinner-border" style={{ color: '#8b3a8b' }}></div>
              </div>
            ) : (
              <>
                <div className="row g-3">
                  {/* ── Desempeños vinculados ── */}
                  <div className="col-md-6">
                    <div className="dp-seccion-titulo" style={{ color: '#276749' }}>
                      <i className="bi bi-check-circle me-1"></i>
                      Vinculados al periodo ({vinculados.length})
                    </div>
                    {vinculados.length === 0 ? (
                      <div className="dp-empty">Sin desempeños vinculados</div>
                    ) : (
                      vinculados.map(d => (
                        <DesempenioItem
                          key={d.id_desempenio}
                          d={d}
                          editandoId={editandoId}
                          editTexto={editTexto}
                          procesando={procesando}
                          onToggle={handleToggleVinculo}
                          onEditar={handleIniciarEdicion}
                          onCancelarEdicion={() => setEditandoId(null)}
                          onGuardarEdicion={handleGuardarEdicion}
                          onEliminar={handleEliminar}
                          setEditTexto={setEditTexto}
                        />
                      ))
                    )}
                  </div>

                  {/* ── Desempeños no vinculados ── */}
                  <div className="col-md-6">
                    <div className="dp-seccion-titulo" style={{ color: '#744210' }}>
                      <i className="bi bi-circle me-1"></i>
                      Disponibles sin vincular ({noVinculados.length})
                    </div>
                    {noVinculados.length === 0 ? (
                      <div className="dp-empty">Todos los desempeños están vinculados</div>
                    ) : (
                      noVinculados.map(d => (
                        <DesempenioItem
                          key={d.id_desempenio}
                          d={d}
                          editandoId={editandoId}
                          editTexto={editTexto}
                          procesando={procesando}
                          onToggle={handleToggleVinculo}
                          onEditar={handleIniciarEdicion}
                          onCancelarEdicion={() => setEditandoId(null)}
                          onGuardarEdicion={handleGuardarEdicion}
                          onEliminar={handleEliminar}
                          setEditTexto={setEditTexto}
                        />
                      ))
                    )}
                  </div>
                </div>

                {/* ── Nuevo desempeño ── */}
                <div className="dp-nueva-section mt-3">
                  <div className="dp-seccion-titulo">
                    <i className="bi bi-plus-circle me-1"></i>
                    Agregar nuevo desempeño a la asignatura
                  </div>
                  {!mostrarNuevo ? (
                    <button
                      className="btn btn-sm btn-outline-secondary"
                      onClick={() => setMostrarNuevo(true)}
                    >
                      <i className="bi bi-plus me-1"></i>Nuevo desempeño
                    </button>
                  ) : (
                    <div>
                      <textarea
                        className="form-control dp-edit-textarea mb-2"
                        placeholder="Describa el desempeño..."
                        value={nuevoTexto}
                        onChange={e => setNuevoTexto(e.target.value)}
                        autoFocus
                      />
                      <div className="d-flex gap-2">
                        <button
                          className="btn btn-sm btn-success"
                          onClick={handleCrear}
                          disabled={guardandoNuevo || !nuevoTexto.trim()}
                        >
                          {guardandoNuevo
                            ? <span className="spinner-border spinner-border-sm"></span>
                            : <><i className="bi bi-check me-1"></i>Guardar</>}
                        </button>
                        <button
                          className="btn btn-sm btn-secondary"
                          onClick={() => { setMostrarNuevo(false); setNuevoTexto(''); }}
                          disabled={guardandoNuevo}
                        >
                          Cancelar
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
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

// ── Subcomponente item de desempeño ───────────────────────────────────────────
function DesempenioItem({ d, editandoId, editTexto, procesando, onToggle, onEditar,
  onCancelarEdicion, onGuardarEdicion, onEliminar, setEditTexto }) {

  const enEdicion  = editandoId === d.id_desempenio;
  const enProceso  = procesando === d.id_desempenio;

  return (
    <div className={`dp-desempenio-item ${d.vinculado ? 'vinculado' : ''}`}>
      <div className="flex-grow-1">
        {enEdicion ? (
          <>
            <textarea
              className="form-control dp-edit-textarea mb-1"
              value={editTexto}
              onChange={e => setEditTexto(e.target.value)}
              autoFocus
            />
            <div className="d-flex gap-1">
              <button
                className="btn btn-xs btn-success btn-sm py-0 px-2"
                style={{ fontSize: '0.75rem' }}
                onClick={() => onGuardarEdicion(d.id_desempenio)}
                disabled={enProceso}
              >
                {enProceso ? <span className="spinner-border spinner-border-sm"></span> : '✓ Guardar'}
              </button>
              <button
                className="btn btn-xs btn-secondary btn-sm py-0 px-2"
                style={{ fontSize: '0.75rem' }}
                onClick={onCancelarEdicion}
                disabled={enProceso}
              >
                Cancelar
              </button>
            </div>
          </>
        ) : (
          <span className="dp-desempenio-texto">{d.descripcion_desempenio}</span>
        )}
      </div>

      {!enEdicion && (
        <div className="dp-desempenio-acciones">
          {/* Toggle vincular */}
          <button
            className={`btn btn-sm ${d.vinculado ? 'btn-success' : 'btn-outline-success'}`}
            title={d.vinculado ? 'Desvincular del periodo' : 'Vincular al periodo'}
            disabled={enProceso}
            onClick={() => onToggle(d)}
          >
            {enProceso
              ? <span className="spinner-border spinner-border-sm"></span>
              : <i className={`bi ${d.vinculado ? 'bi-check-circle-fill' : 'bi-circle'}`}></i>}
          </button>
          {/* Editar */}
          <button
            className="btn btn-sm btn-outline-primary"
            title="Editar desempeño"
            disabled={enProceso}
            onClick={() => onEditar(d)}
          >
            <i className="bi bi-pencil"></i>
          </button>
          {/* Eliminar */}
          <button
            className="btn btn-sm btn-outline-danger"
            title="Eliminar desempeño"
            disabled={enProceso}
            onClick={() => onEliminar(d)}
          >
            <i className="bi bi-trash"></i>
          </button>
        </div>
      )}
    </div>
  );
}
