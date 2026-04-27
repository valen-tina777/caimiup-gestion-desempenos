import { useEffect, useState } from "react";

const TIPO_DOC       = ["CC", "TI", "CE", "PA"];
const ESTADO_CIVIL   = ["Soltero", "Casado", "Union Libre", "Divorciado", "Viudo"];
const TIPO_SANGRE    = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];
const TIPO_DISCAPACIDAD = ["Ninguna", "Cognitiva", "Visual", "Auditiva", "Motora", "Psicosocial"];

const VACIO = {
  tipo_documento_identidad: "CC",
  numero_documento_identidad: "",
  nombres: "",
  apellidos: "",
  fecha_nacimiento: "",
  estado_civil: "",
  pais_residencia: "",
  departamento_residencia: "",
  ciudad_residencia: "",
  direccion: "",
  telefono: "",
  email: "",
  tipo_sangre: "",
  // Estudiante
  fecha_ingreso: "",
  apoyo_pedagogico_adicional: false,
  tipo_apoyo_pedagogico: "",
  discapacidad: false,
  tipo_discapacidad: "Ninguna",
  alergias: "",
  observaciones_medicas: "",
};

export default function ModalEstudiante({ persona, onGuardar, onCerrar, cargando, error }) {
  const [form, setForm] = useState(VACIO);

  const esEdicion   = Boolean(persona?.id_persona);
  const esEstudiante = esEdicion && Boolean(persona?.es_estudiante);

  useEffect(() => {
    if (persona) {
      setForm({
        ...VACIO,
        ...persona,
        fecha_nacimiento: persona.fecha_nacimiento ? persona.fecha_nacimiento.slice(0, 10) : "",
        fecha_ingreso:    persona.fecha_ingreso    ? persona.fecha_ingreso.slice(0, 10)    : "",
        apoyo_pedagogico_adicional: persona.apoyo_pedagogico_adicional ?? false,
        discapacidad:               persona.discapacidad               ?? false,
        tipo_discapacidad:          persona.tipo_discapacidad          ?? "Ninguna",
      });
    } else {
      setForm(VACIO);
    }
  }, [persona]);

  const cambiar = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({
      ...f,
      [name]: type === "checkbox" ? checked : value,
      // Si se desmarca apoyo, limpiar texto
      ...(name === "apoyo_pedagogico_adicional" && !checked ? { tipo_apoyo_pedagogico: "" } : {}),
      // Si se desmarca discapacidad, resetear tipo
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
      <div className="modal-dialog modal-xl modal-dialog-scrollable">
        <div className="modal-content">
          <div className="modal-header py-2" style={{ background: "#1e40af", color: "#fff" }}>
            <h6 className="modal-title mb-0">
              <i className={`bi bi-person-${esEdicion ? "gear" : "plus"} me-2`} />
              {esEdicion ? "Editar Estudiante" : "Nuevo Estudiante"}
            </h6>
            <button className="btn-close btn-close-white btn-sm" onClick={onCerrar} />
          </div>

          <form onSubmit={enviar}>
            <div className="modal-body">
              {error && <div className="alert alert-danger py-2 small mb-3">{error}</div>}

              {/* ── Datos personales ── */}
              <p className="seccion-label-est"><i className="bi bi-person me-1" />Datos personales</p>
              <div className="row g-2 mb-3">
                <div className="col-md-2">
                  <label className="form-label small mb-1">Tipo Doc.</label>
                  <select className="form-select form-select-sm"
                    name="tipo_documento_identidad" value={form.tipo_documento_identidad} onChange={cambiar}>
                    {TIPO_DOC.map((t) => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div className="col-md-3">
                  <label className="form-label small mb-1">Nro. Documento *</label>
                  <input className="form-control form-control-sm"
                    name="numero_documento_identidad" value={form.numero_documento_identidad}
                    onChange={cambiar} required />
                </div>
                <div className="col-md-4">
                  <label className="form-label small mb-1">Nombres *</label>
                  <input className="form-control form-control-sm"
                    name="nombres" value={form.nombres} onChange={cambiar} required />
                </div>
                <div className="col-md-3">
                  <label className="form-label small mb-1">Apellidos *</label>
                  <input className="form-control form-control-sm"
                    name="apellidos" value={form.apellidos} onChange={cambiar} required />
                </div>
                <div className="col-md-3">
                  <label className="form-label small mb-1">Fecha Nacimiento *</label>
                  <input type="date" className="form-control form-control-sm"
                    name="fecha_nacimiento" value={form.fecha_nacimiento} onChange={cambiar} required />
                </div>
                <div className="col-md-3">
                  <label className="form-label small mb-1">Estado Civil</label>
                  <select className="form-select form-select-sm"
                    name="estado_civil" value={form.estado_civil} onChange={cambiar}>
                    <option value="">— Seleccione —</option>
                    {ESTADO_CIVIL.map((e) => <option key={e}>{e}</option>)}
                  </select>
                </div>
                <div className="col-md-2">
                  <label className="form-label small mb-1">Tipo Sangre</label>
                  <select className="form-select form-select-sm"
                    name="tipo_sangre" value={form.tipo_sangre} onChange={cambiar}>
                    <option value="">—</option>
                    {TIPO_SANGRE.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div className="col-md-4">
                  <label className="form-label small mb-1">Email</label>
                  <input type="email" className="form-control form-control-sm"
                    name="email" value={form.email} onChange={cambiar} />
                </div>
                <div className="col-md-3">
                  <label className="form-label small mb-1">Teléfono</label>
                  <input className="form-control form-control-sm"
                    name="telefono" value={form.telefono} onChange={cambiar} />
                </div>
              </div>

              {/* ── Residencia ── */}
              <p className="seccion-label-est"><i className="bi bi-geo-alt me-1" />Residencia</p>
              <div className="row g-2 mb-3">
                <div className="col-md-4">
                  <label className="form-label small mb-1">País</label>
                  <input className="form-control form-control-sm"
                    name="pais_residencia" value={form.pais_residencia} onChange={cambiar} />
                </div>
                <div className="col-md-4">
                  <label className="form-label small mb-1">Departamento</label>
                  <input className="form-control form-control-sm"
                    name="departamento_residencia" value={form.departamento_residencia} onChange={cambiar} />
                </div>
                <div className="col-md-4">
                  <label className="form-label small mb-1">Ciudad</label>
                  <input className="form-control form-control-sm"
                    name="ciudad_residencia" value={form.ciudad_residencia} onChange={cambiar} />
                </div>
                <div className="col-12">
                  <label className="form-label small mb-1">Dirección</label>
                  <input className="form-control form-control-sm"
                    name="direccion" value={form.direccion} onChange={cambiar} />
                </div>
              </div>

              {/* ── Datos estudiante ── */}
              <div className="border rounded p-3 mb-3" style={{ background: "#eff6ff" }}>
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <p className="seccion-label-est mb-0">
                    <i className="bi bi-book me-1" />Información académica
                  </p>
                  {esEdicion && (
                    <span className={`${esEstudiante ? "badge-estudiante" : "badge-sin-vincular"}`}>
                      {esEstudiante ? "Estudiante activo" : "Sin vínculo estudiante"}
                    </span>
                  )}
                </div>
                <div className="row g-2">
                  <div className="col-md-3">
                    <label className="form-label small mb-1">Fecha de ingreso</label>
                    <input type="date" className="form-control form-control-sm"
                      name="fecha_ingreso" value={form.fecha_ingreso} onChange={cambiar} />
                  </div>
                </div>
              </div>

              {/* ── Información médica / pedagógica ── */}
              <div className="bloque-medico">
                <p className="seccion-label-est mb-2" style={{ color: "#92400e" }}>
                  <i className="bi bi-heart-pulse me-1" />Información médica y pedagógica
                </p>
                <div className="row g-2">
                  {/* Apoyo pedagógico */}
                  <div className="col-md-4">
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

                  {/* Discapacidad */}
                  <div className="col-md-4">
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

                  {/* Alergias */}
                  <div className="col-md-4">
                    <label className="form-label small mb-1">Alergias</label>
                    <textarea className="form-control form-control-sm" rows={2}
                      name="alergias" value={form.alergias} onChange={cambiar}
                      placeholder="Ej: Polen, mariscos, penicilina…" />
                  </div>

                  {/* Observaciones médicas */}
                  <div className="col-12">
                    <label className="form-label small mb-1">Observaciones médicas</label>
                    <textarea className="form-control form-control-sm" rows={2}
                      name="observaciones_medicas" value={form.observaciones_medicas}
                      onChange={cambiar} placeholder="Condiciones, medicamentos, restricciones…" />
                  </div>
                </div>
              </div>
            </div>

            <div className="modal-footer py-2">
              <button type="button" className="btn btn-sm btn-secondary" onClick={onCerrar}>
                Cancelar
              </button>
              <button type="submit" className="btn btn-sm btn-primary" disabled={cargando}
                style={{ background: "#1e40af", borderColor: "#1e40af" }}>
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
