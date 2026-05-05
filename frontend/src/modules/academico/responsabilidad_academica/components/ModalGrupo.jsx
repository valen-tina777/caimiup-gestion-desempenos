import { useState, useEffect } from 'react';

const JORNADAS = ['Mañana', 'Tarde', 'Noche', 'Unica', 'Fin de semana'];
const ESTADOS  = ['Planeado', 'Activo', 'Cerrado'];

export default function ModalGrupo({ show, onClose, onSave, grupo, docentes, idAnioEscolar, idGrado }) {
  const esEdicion = !!grupo;

  const inicial = {
    nombre_grupo: '',
    jornada: '',
    capacidad_maxima: '',
    aula: '',
    estado_grupo: 'Planeado',
    observaciones: '',
    id_docente_titular: '',
  };

  const [form, setForm] = useState(inicial);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (show) {
      setError('');
      setForm(
        grupo
          ? {
              nombre_grupo:       grupo.nombre_grupo       ?? '',
              jornada:            grupo.jornada            ?? '',
              capacidad_maxima:   grupo.capacidad_maxima   ?? '',
              aula:               grupo.aula               ?? '',
              estado_grupo:       grupo.estado_grupo       ?? 'Planeado',
              observaciones:      grupo.observaciones      ?? '',
              id_docente_titular: grupo.id_docente_titular ?? '',
            }
          : inicial
      );
    }
  }, [show, grupo]);

  if (!show) return null;

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.nombre_grupo.trim()) { setError('El nombre del grupo es obligatorio'); return; }
    setGuardando(true);
    try {
      const payload = {
        ...form,
        id_grado: idGrado,
        id_anio_escolar: idAnioEscolar,
        capacidad_maxima:   form.capacidad_maxima   ? parseInt(form.capacidad_maxima)   : null,
        id_docente_titular: form.id_docente_titular ? parseInt(form.id_docente_titular) : null,
        jornada:            form.jornada || null,
        aula:               form.aula || null,
        observaciones:      form.observaciones || null,
      };
      await onSave(payload);
      onClose();
    } catch (err) {
      setError(err?.response?.data?.detail || 'Error al guardar el grupo');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.45)' }}>
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header" style={{ background: '#1e3a5f', color: '#fff' }}>
            <h5 className="modal-title">
              <i className={`bi ${esEdicion ? 'bi-pencil-square' : 'bi-plus-circle'} me-2`}></i>
              {esEdicion ? 'Editar Grupo' : 'Nuevo Grupo'}
            </h5>
            <button type="button" className="btn-close btn-close-white" onClick={onClose}></button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="modal-body">
              {error && <div className="alert alert-danger py-2">{error}</div>}

              <div className="row g-3">
                <div className="col-md-4">
                  <label className="form-label fw-semibold">Nombre del grupo *</label>
                  <input
                    className="form-control"
                    name="nombre_grupo"
                    value={form.nombre_grupo}
                    onChange={handle}
                    maxLength={4}
                    placeholder="Ej: A, B, 01"
                    autoFocus
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label fw-semibold">Jornada</label>
                  <select className="form-select" name="jornada" value={form.jornada} onChange={handle}>
                    <option value="">— Sin definir —</option>
                    {JORNADAS.map(j => <option key={j} value={j}>{j}</option>)}
                  </select>
                </div>
                <div className="col-md-4">
                  <label className="form-label fw-semibold">Estado</label>
                  <select className="form-select" name="estado_grupo" value={form.estado_grupo} onChange={handle}>
                    {ESTADOS.map(e => <option key={e} value={e}>{e}</option>)}
                  </select>
                </div>
                <div className="col-md-4">
                  <label className="form-label fw-semibold">Aula</label>
                  <input className="form-control" name="aula" value={form.aula} onChange={handle} maxLength={20} placeholder="Ej: Salón 101" />
                </div>
                <div className="col-md-4">
                  <label className="form-label fw-semibold">Capacidad máxima</label>
                  <input className="form-control" type="number" name="capacidad_maxima" value={form.capacidad_maxima} onChange={handle} min={1} max={99} />
                </div>
                <div className="col-md-12">
                  <label className="form-label fw-semibold">Docente titular</label>
                  <select className="form-select" name="id_docente_titular" value={form.id_docente_titular} onChange={handle}>
                    <option value="">— Sin asignar —</option>
                    {docentes.map(d => (
                      <option key={d.id_persona} value={d.id_persona}>{d.nombre_completo}</option>
                    ))}
                  </select>
                </div>
                <div className="col-12">
                  <label className="form-label fw-semibold">Observaciones</label>
                  <textarea className="form-control" name="observaciones" value={form.observaciones} onChange={handle} rows={2}></textarea>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={onClose} disabled={guardando}>Cancelar</button>
              <button type="submit" className="btn btn-primary" disabled={guardando}>
                {guardando ? <><span className="spinner-border spinner-border-sm me-1"></span> Guardando…</> : <><i className="bi bi-check-lg me-1"></i>{esEdicion ? 'Actualizar' : 'Crear grupo'}</>}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
