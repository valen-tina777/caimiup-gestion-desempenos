import { useState } from "react";

export default function ModalAcceso({ persona, onGuardar, onCerrar, cargando, error }) {
  const [form, setForm] = useState({ login: "", password: "", estado: "Activo" });

  const cambiar = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const enviar = (e) => {
    e.preventDefault();
    onGuardar(form);
  };

  return (
    <div className="modal fade show d-block" style={{ background: "rgba(0,0,0,.45)" }} tabIndex="-1">
      <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: 460 }}>
        <div className="modal-content">
          <div className="modal-header bg-success text-white py-2">
            <h6 className="modal-title mb-0">
              <i className="bi bi-key me-2" />
              Crear acceso — {persona.nombres} {persona.apellidos}
            </h6>
            <button className="btn-close btn-close-white btn-sm" onClick={onCerrar} />
          </div>
          <form onSubmit={enviar}>
            <div className="modal-body">
              {error && <div className="alert alert-danger py-2 small mb-3">{error}</div>}
              <p className="text-muted small mb-3">
                <i className="bi bi-info-circle me-1" />
                Asigna credenciales de acceso al sistema para esta persona.
              </p>
              <div className="row g-2">
                <div className="col-12">
                  <label className="form-label small mb-1">Login *</label>
                  <input className="form-control form-control-sm"
                    name="login" value={form.login} onChange={cambiar} required />
                </div>
                <div className="col-12">
                  <label className="form-label small mb-1">Contraseña *</label>
                  <input type="password" className="form-control form-control-sm"
                    name="password" value={form.password} onChange={cambiar} required />
                </div>
                <div className="col-6">
                  <label className="form-label small mb-1">Estado</label>
                  <select className="form-select form-select-sm"
                    name="estado" value={form.estado} onChange={cambiar}>
                    <option>Activo</option>
                    <option>Inactivo</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="modal-footer py-2">
              <button type="button" className="btn btn-sm btn-secondary" onClick={onCerrar}>
                Cancelar
              </button>
              <button type="submit" className="btn btn-sm btn-success" disabled={cargando}>
                {cargando
                  ? <><span className="spinner-border spinner-border-sm me-1" />Creando…</>
                  : <><i className="bi bi-key me-1" />Crear acceso</>
                }
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
