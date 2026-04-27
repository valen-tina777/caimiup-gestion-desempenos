import { useState } from "react";

const TIPO_DISCAPACIDAD = ["Ninguna", "Cognitiva", "Visual", "Auditiva", "Motora", "Psicosocial"];

const VACIO = {
  fecha_ingreso: "",
  apoyo_pedagogico_adicional: false,
  tipo_apoyo_pedagogico: "",
  discapacidad: false,
  tipo_discapacidad: "Ninguna",
  alergias: "",
  observaciones_medicas: "",
};

export default function ModalVincular({ persona, onGuardar, onCerrar, cargando, error }) {
  const [form, setForm] = useState(VACIO);

  const cambiar = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({
      ...f,
      [name]: type === "checkbox" ? checked : value,
      ...(name === "apoyo_pedagogico_adicional" && !checked ? { tipo_apoyo_pedagogico: "" } : {}),
      ...(name === "discapacidad" && !checked ? { tipo_discapacidad: "Ninguna" } : {}),
    }));
  };

  const enviar = (e) => {
    e.preventDefault();
    const payload = { ...form };
    if (!payload.fecha_ingreso) payload.fecha_ingreso = null;
    onGuardar(payload);
  };

  return (
    <div className="modal fade show d-block" style={{ background: "rgba(0,0,0,.45)" }} tabIndex="-1">
      <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
        <div className="modal-content">
          <div className="modal-header py-2" style={{ background: "#1e40af", color: "#fff" }}>
            <h6 className="modal-title mb-0">
              <i className="bi bi-book me-2" />
              Vincular como Estudiante — {persona.nombres} {persona.apellidos}
            </h6>
            <button className="btn-close btn-close-white btn-sm" onClick={onCerrar} />
          </div>
          <form onSubmit={enviar}>
            <div className="modal-body">
              {error && <div className="alert alert-danger py-2 small mb-3">{error}</div>}
              <p className="text-muted small mb-3">
                <i className="bi bi-info-circle me-1" />
                Completa los datos de estudiante. Todos los campos son opcionales.
              </p>

              <div className="row g-2 mb-3">
                <div className="col-md-4">
                  <label className="form-label small mb-1">Fecha de ingreso</label>
                  <input type="date" className="form-control form-control-sm"
                    name="fecha_ingreso" value={form.fecha_ingreso} onChange={cambiar} />
                </div>
              </div>

              <div className="bloque-medico">
                <p className="seccion-label-est mb-2" style={{ color: "#92400e" }}>
                  <i className="bi bi-heart-pulse me-1" />Información médica y pedagógica
                </p>
                <div className="row g-2">
                  <div className="col-md-6">
                    <div className="form-check form-switch mb-1">
                      <input className="form-check-input" type="checkbox" id="chkApoyo"
                        name="apoyo_pedagogico_adicional"
                        checked={form.apoyo_pedagogico_adicional} onChange={cambiar} />
                      <label className="form-check-label small" htmlFor="chkApoyo">
                        Apoyo pedagógico adicional
                      </label>
                    </div>
                    {form.apoyo_pedagogico_adicional && (
                      <textarea className="form-control form-control-sm" rows={2}
                        name="tipo_apoyo_pedagogico" value={form.tipo_apoyo_pedagogico}
                        onChange={cambiar} placeholder="Describe el tipo de apoyo…" />
                    )}
                  </div>
                  <div className="col-md-6">
                    <div className="form-check form-switch mb-1">
                      <input className="form-check-input" type="checkbox" id="chkDisc"
                        name="discapacidad" checked={form.discapacidad} onChange={cambiar} />
                      <label className="form-check-label small" htmlFor="chkDisc">
                        Presenta discapacidad
                      </label>
                    </div>
                    {form.discapacidad && (
                      <select className="form-select form-select-sm"
                        name="tipo_discapacidad" value={form.tipo_discapacidad} onChange={cambiar}>
                        {TIPO_DISCAPACIDAD.filter((t) => t !== "Ninguna").map((t) => (
                          <option key={t}>{t}</option>
                        ))}
                      </select>
                    )}
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small mb-1">Alergias</label>
                    <textarea className="form-control form-control-sm" rows={2}
                      name="alergias" value={form.alergias} onChange={cambiar}
                      placeholder="Ej: Polen, mariscos…" />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small mb-1">Observaciones médicas</label>
                    <textarea className="form-control form-control-sm" rows={2}
                      name="observaciones_medicas" value={form.observaciones_medicas}
                      onChange={cambiar} placeholder="Condiciones, medicamentos…" />
                  </div>
                </div>
              </div>
            </div>
            <div className="modal-footer py-2">
              <button type="button" className="btn btn-sm btn-secondary" onClick={onCerrar}>Cancelar</button>
              <button type="submit" className="btn btn-sm btn-primary" disabled={cargando}
                style={{ background: "#1e40af", borderColor: "#1e40af" }}>
                {cargando
                  ? <><span className="spinner-border spinner-border-sm me-1" />Vinculando…</>
                  : <><i className="bi bi-book me-1" />Vincular</>}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
