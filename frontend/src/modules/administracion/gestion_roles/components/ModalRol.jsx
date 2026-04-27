import { useEffect, useState } from "react";

const VACIO = { nombre_rol: "", descripcion: "" };

export default function ModalRol({ rol, onGuardar, onCerrar, cargando, error }) {
  const [form, setForm] = useState(VACIO);
  const esEdicion = Boolean(rol?.id_rol);

  useEffect(() => {
    setForm(rol ? { nombre_rol: rol.nombre_rol, descripcion: rol.descripcion || "" } : VACIO);
  }, [rol]);

  const cambiar = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const enviar = (e) => {
    e.preventDefault();
    onGuardar(form);
  };

  return (
    <div className="modal fade show d-block" style={{ background: "rgba(0,0,0,.45)" }} tabIndex="-1">
      <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: 480 }}>
        <div className="modal-content">
          <div className="modal-header py-2" style={{ background: "#6b21a8", color: "#fff" }}>
            <h6 className="modal-title mb-0">
              <i className={`bi bi-shield-${esEdicion ? "check" : "plus"} me-2`} />
              {esEdicion ? "Editar Rol" : "Nuevo Rol"}
            </h6>
            <button className="btn-close btn-close-white btn-sm" onClick={onCerrar} />
          </div>
          <form onSubmit={enviar}>
            <div className="modal-body">
              {error && <div className="alert alert-danger py-2 small mb-3">{error}</div>}
              <div className="mb-3">
                <label className="form-label small mb-1">Nombre del rol *</label>
                <input className="form-control form-control-sm"
                  name="nombre_rol" value={form.nombre_rol}
                  onChange={cambiar} required
                  placeholder="Ej: Coordinador académico" />
              </div>
              <div>
                <label className="form-label small mb-1">Descripción</label>
                <textarea className="form-control form-control-sm" rows={3}
                  name="descripcion" value={form.descripcion} onChange={cambiar}
                  placeholder="Describe las responsabilidades de este rol…" />
              </div>
            </div>
            <div className="modal-footer py-2">
              <button type="button" className="btn btn-sm btn-secondary" onClick={onCerrar}>
                Cancelar
              </button>
              <button type="submit" className="btn btn-sm text-white" disabled={cargando}
                style={{ background: "#6b21a8", borderColor: "#6b21a8" }}>
                {cargando
                  ? <><span className="spinner-border spinner-border-sm me-1" />Guardando…</>
                  : <><i className="bi bi-check-lg me-1" />Guardar</>}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
