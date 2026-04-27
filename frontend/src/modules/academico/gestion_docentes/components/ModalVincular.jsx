import { useState } from "react";

export default function ModalVincular({ persona, onGuardar, onCerrar, cargando, error }) {
  const [form, setForm] = useState({
    ultimo_titulo_profesional: "",
    actual_cargo: "",
    fecha_contratacion: "",
  });

  const cambiar = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const enviar = (e) => {
    e.preventDefault();
    const payload = { ...form };
    if (!payload.fecha_contratacion) payload.fecha_contratacion = null;
    onGuardar(payload);
  };

  return (
    <div className="modal fade show d-block" style={{ background: "rgba(0,0,0,.45)" }} tabIndex="-1">
      <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: 500 }}>
        <div className="modal-content">
          <div className="modal-header py-2" style={{ background: "#166534", color: "#fff" }}>
            <h6 className="modal-title mb-0">
              <i className="bi bi-mortarboard me-2" />
              Vincular como Docente — {persona.nombres} {persona.apellidos}
            </h6>
            <button className="btn-close btn-close-white btn-sm" onClick={onCerrar} />
          </div>
          <form onSubmit={enviar}>
            <div className="modal-body">
              {error && <div className="alert alert-danger py-2 small mb-3">{error}</div>}
              <p className="text-muted small mb-3">
                <i className="bi bi-info-circle me-1" />
                Completa los datos docentes para esta persona. Los campos son opcionales.
              </p>
              <div className="row g-2">
                <div className="col-12">
                  <label className="form-label small mb-1">Último título profesional</label>
                  <input className="form-control form-control-sm"
                    name="ultimo_titulo_profesional"
                    value={form.ultimo_titulo_profesional} onChange={cambiar}
                    placeholder="Ej: Licenciado en Matemáticas" />
                </div>
                <div className="col-12">
                  <label className="form-label small mb-1">Cargo actual</label>
                  <input className="form-control form-control-sm"
                    name="actual_cargo" value={form.actual_cargo} onChange={cambiar}
                    placeholder="Ej: Docente tiempo completo" />
                </div>
                <div className="col-6">
                  <label className="form-label small mb-1">Fecha contratación</label>
                  <input type="date" className="form-control form-control-sm"
                    name="fecha_contratacion" value={form.fecha_contratacion} onChange={cambiar} />
                </div>
              </div>
            </div>
            <div className="modal-footer py-2">
              <button type="button" className="btn btn-sm btn-secondary" onClick={onCerrar}>Cancelar</button>
              <button type="submit" className="btn btn-sm btn-success" disabled={cargando}>
                {cargando
                  ? <><span className="spinner-border spinner-border-sm me-1" />Vinculando…</>
                  : <><i className="bi bi-mortarboard me-1" />Vincular</>}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
