import { useEffect, useState } from "react";

export default function ModalArea({ area, onGuardar, onCerrar, cargando, error }) {
  const [form, setForm] = useState({ nombre_area: "", descripcion_area: "" });
  const esEdicion = Boolean(area?.id_area);

  useEffect(() => {
    setForm(area
      ? { nombre_area: area.nombre_area, descripcion_area: area.descripcion_area || "" }
      : { nombre_area: "", descripcion_area: "" }
    );
  }, [area]);

  const enviar = (e) => { e.preventDefault(); onGuardar(form); };

  return (
    <div className="modal fade show d-block" style={{ background: "rgba(0,0,0,.45)" }} tabIndex="-1">
      <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: 480 }}>
        <div className="modal-content">
          <div className="modal-header py-2" style={{ background: "#4f46e5", color: "#fff" }}>
            <h6 className="modal-title mb-0">
              <i className={`bi bi-folder${esEdicion ? "-symlink" : "-plus"} me-2`} />
              {esEdicion ? "Editar Área" : "Nueva Área"}
            </h6>
            <button className="btn-close btn-close-white btn-sm" onClick={onCerrar} />
          </div>
          <form onSubmit={enviar}>
            <div className="modal-body">
              {error && <div className="alert alert-danger py-2 small mb-3">{error}</div>}
              <div className="mb-3">
                <label className="form-label small mb-1">Nombre del área *</label>
                <input className="form-control form-control-sm"
                  value={form.nombre_area} required
                  onChange={e => setForm(f => ({ ...f, nombre_area: e.target.value }))}
                  placeholder="Ej: Ciencias Naturales" />
              </div>
              <div>
                <label className="form-label small mb-1">Descripción</label>
                <textarea className="form-control form-control-sm" rows={3}
                  value={form.descripcion_area}
                  onChange={e => setForm(f => ({ ...f, descripcion_area: e.target.value }))}
                  placeholder="Descripción del área de conocimiento…" />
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
