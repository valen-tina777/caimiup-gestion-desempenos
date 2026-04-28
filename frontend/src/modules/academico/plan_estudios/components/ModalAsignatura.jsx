import { useEffect, useState } from "react";

const VACIO = {
  nombre_asignatura: "", descripcion_asignatura: "",
  objetivos_asignatura: "", contenidos_asignatura: "",
  competencias_asignatura: "", intensidad_horaria_semanal: "",
};

export default function ModalAsignatura({ asignatura, areaNombre, onGuardar, onCerrar, cargando, error }) {
  const [form, setForm] = useState(VACIO);
  const esEdicion = Boolean(asignatura?.id_asignatura);

  useEffect(() => {
    setForm(asignatura ? {
      nombre_asignatura:         asignatura.nombre_asignatura        || "",
      descripcion_asignatura:    asignatura.descripcion_asignatura   || "",
      objetivos_asignatura:      asignatura.objetivos_asignatura     || "",
      contenidos_asignatura:     asignatura.contenidos_asignatura    || "",
      competencias_asignatura:   asignatura.competencias_asignatura  || "",
      intensidad_horaria_semanal: asignatura.intensidad_horaria_semanal ?? "",
    } : VACIO);
  }, [asignatura]);

  const cambiar = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const enviar = (e) => {
    e.preventDefault();
    const payload = { ...form };
    payload.intensidad_horaria_semanal = payload.intensidad_horaria_semanal
      ? parseInt(payload.intensidad_horaria_semanal) : null;
    onGuardar(payload);
  };

  return (
    <div className="modal fade show d-block" style={{ background: "rgba(0,0,0,.45)" }} tabIndex="-1">
      <div className="modal-dialog modal-xl modal-dialog-scrollable">
        <div className="modal-content">
          <div className="modal-header py-2" style={{ background: "#4f46e5", color: "#fff" }}>
            <h6 className="modal-title mb-0">
              <i className={`bi bi-journal-${esEdicion ? "check" : "plus"} me-2`} />
              {esEdicion ? "Editar Asignatura" : "Nueva Asignatura"}
              {areaNombre && <span className="fw-normal ms-2 opacity-75">— {areaNombre}</span>}
            </h6>
            <button className="btn-close btn-close-white btn-sm" onClick={onCerrar} />
          </div>
          <form onSubmit={enviar}>
            <div className="modal-body">
              {error && <div className="alert alert-danger py-2 small mb-3">{error}</div>}
              <div className="row g-2">
                <div className="col-md-8">
                  <label className="form-label small mb-1">Nombre de la asignatura *</label>
                  <input className="form-control form-control-sm"
                    name="nombre_asignatura" value={form.nombre_asignatura}
                    onChange={cambiar} required placeholder="Ej: Matemáticas" />
                </div>
                <div className="col-md-4">
                  <label className="form-label small mb-1">Intensidad horaria semanal</label>
                  <div className="input-group input-group-sm">
                    <input type="number" min={1} max={40}
                      className="form-control form-control-sm"
                      name="intensidad_horaria_semanal"
                      value={form.intensidad_horaria_semanal} onChange={cambiar}
                      placeholder="Horas" />
                    <span className="input-group-text">h/sem</span>
                  </div>
                </div>
                <div className="col-12">
                  <label className="form-label small mb-1">Descripción</label>
                  <textarea className="form-control form-control-sm" rows={2}
                    name="descripcion_asignatura" value={form.descripcion_asignatura}
                    onChange={cambiar} placeholder="Descripción general de la asignatura…" />
                </div>
                <div className="col-md-6">
                  <label className="form-label small mb-1">Objetivos</label>
                  <textarea className="form-control form-control-sm" rows={3}
                    name="objetivos_asignatura" value={form.objetivos_asignatura}
                    onChange={cambiar} placeholder="Objetivos de aprendizaje…" />
                </div>
                <div className="col-md-6">
                  <label className="form-label small mb-1">Contenidos</label>
                  <textarea className="form-control form-control-sm" rows={3}
                    name="contenidos_asignatura" value={form.contenidos_asignatura}
                    onChange={cambiar} placeholder="Temas y contenidos curriculares…" />
                </div>
                <div className="col-12">
                  <label className="form-label small mb-1">Competencias</label>
                  <textarea className="form-control form-control-sm" rows={2}
                    name="competencias_asignatura" value={form.competencias_asignatura}
                    onChange={cambiar} placeholder="Competencias a desarrollar…" />
                </div>
              </div>
            </div>
            <div className="modal-footer py-2">
              <button type="button" className="btn btn-sm btn-secondary" onClick={onCerrar}>Cancelar</button>
              <button type="submit" className="btn btn-sm text-white" disabled={cargando}
                style={{ background: "#4f46e5", borderColor: "#4f46e5" }}>
                {cargando ? <><span className="spinner-border spinner-border-sm me-1" />Guardando…</> : <><i className="bi bi-check-lg me-1" />Guardar</>}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
