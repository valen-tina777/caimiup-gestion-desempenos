import { useEffect, useState } from "react";

const TIPO_DOC    = ["CC", "TI", "CE", "PA"];
const ESTADO_CIVIL = ["Soltero", "Casado", "Union Libre", "Divorciado", "Viudo"];
const TIPO_SANGRE  = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];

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
  // acceso
  login: "",
  password: "",
  estado: "Activo",
};

/**
 * Props:
 *  - persona: null (nuevo) | objeto con datos (editar)
 *  - onGuardar(payload, tieneAcceso): callback
 *  - onCerrar
 *  - cargando, error
 */
export default function ModalPersona({ persona, onGuardar, onCerrar, cargando, error }) {
  const [form, setForm]           = useState(VACIO);
  const [conAcceso, setConAcceso] = useState(false);

  const esEdicion   = Boolean(persona?.id_persona);
  const tieneAcceso = esEdicion && Boolean(persona?.login);

  useEffect(() => {
    if (persona) {
      setForm({
        ...VACIO,
        ...persona,
        password: "",
        fecha_nacimiento: persona.fecha_nacimiento
          ? persona.fecha_nacimiento.slice(0, 10)
          : "",
      });
      setConAcceso(Boolean(persona.login));
    } else {
      setForm(VACIO);
      setConAcceso(false);
    }
  }, [persona]);

  const cambiar = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const enviar = (e) => {
    e.preventDefault();
    const payload = { ...form };
    // Si es edición y no cambia contraseña, quitarla
    if (esEdicion && !payload.password) delete payload.password;
    // Si es nuevo sin acceso, no enviar campos de usuario
    if (!esEdicion && !conAcceso) {
      delete payload.login;
      delete payload.password;
      delete payload.estado;
    }
    onGuardar(payload, tieneAcceso || (!esEdicion && conAcceso));
  };

  return (
    <div
      className="modal fade show d-block"
      style={{ background: "rgba(0,0,0,.45)" }}
      tabIndex="-1"
    >
      <div className="modal-dialog modal-xl modal-dialog-scrollable">
        <div className="modal-content">
          <div className="modal-header bg-primary text-white py-2">
            <h6 className="modal-title mb-0">
              <i className={`bi bi-person-${esEdicion ? "gear" : "plus"} me-2`} />
              {esEdicion ? "Editar Persona" : "Nueva Persona"}
            </h6>
            <button className="btn-close btn-close-white btn-sm" onClick={onCerrar} />
          </div>

          <form onSubmit={enviar}>
            <div className="modal-body">
              {error && (
                <div className="alert alert-danger py-2 small mb-3">{error}</div>
              )}

              {/* ── Datos personales ── */}
              <p className="text-muted small fw-bold mb-2 text-uppercase">
                <i className="bi bi-person me-1" /> Datos personales
              </p>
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
                    name="fecha_nacimiento" value={form.fecha_nacimiento}
                    onChange={cambiar} required />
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
              <p className="text-muted small fw-bold mb-2 text-uppercase">
                <i className="bi bi-geo-alt me-1" /> Residencia
              </p>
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

              {/* ── Acceso al sistema ── */}
              <div className="border rounded p-3" style={{ background: "#f8f9ff" }}>
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <p className="text-muted small fw-bold mb-0 text-uppercase">
                    <i className="bi bi-shield-lock me-1" /> Acceso al sistema
                  </p>
                  {/* Solo en creación nueva se puede activar/desactivar */}
                  {!esEdicion && (
                    <div className="form-check form-switch mb-0">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id="switchAcceso"
                        checked={conAcceso}
                        onChange={(e) => setConAcceso(e.target.checked)}
                      />
                      <label className="form-check-label small" htmlFor="switchAcceso">
                        Crear acceso ahora
                      </label>
                    </div>
                  )}
                  {/* En edición muestra badge informativo */}
                  {esEdicion && (
                    <span className={`badge ${tieneAcceso ? "bg-success" : "bg-secondary"}`}>
                      {tieneAcceso ? "Con acceso" : "Sin acceso al sistema"}
                    </span>
                  )}
                </div>

                {(conAcceso || tieneAcceso) ? (
                  <div className="row g-2">
                    <div className="col-md-4">
                      <label className="form-label small mb-1">Login *</label>
                      <input className="form-control form-control-sm"
                        name="login" value={form.login} onChange={cambiar}
                        required={conAcceso || tieneAcceso} />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label small mb-1">
                        Contraseña
                        {tieneAcceso && (
                          <span className="text-muted ms-1">(vacío = no cambiar)</span>
                        )}
                        {!tieneAcceso && " *"}
                      </label>
                      <input type="password" className="form-control form-control-sm"
                        name="password" value={form.password} onChange={cambiar}
                        required={!tieneAcceso} />
                    </div>
                    <div className="col-md-2">
                      <label className="form-label small mb-1">Estado</label>
                      <select className="form-select form-select-sm"
                        name="estado" value={form.estado} onChange={cambiar}>
                        <option>Activo</option>
                        <option>Inactivo</option>
                      </select>
                    </div>
                  </div>
                ) : (
                  <p className="text-muted small mb-0 fst-italic">
                    <i className="bi bi-info-circle me-1" />
                    Esta persona no tendrá acceso al sistema por ahora.
                    Podrás habilitarlo después desde la tabla principal.
                  </p>
                )}
              </div>
            </div>

            <div className="modal-footer py-2">
              <button type="button" className="btn btn-sm btn-secondary" onClick={onCerrar}>
                Cancelar
              </button>
              <button type="submit" className="btn btn-sm btn-primary" disabled={cargando}>
                {cargando
                  ? <><span className="spinner-border spinner-border-sm me-1" />Guardando…</>
                  : <><i className="bi bi-check-lg me-1" />Guardar</>
                }
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
