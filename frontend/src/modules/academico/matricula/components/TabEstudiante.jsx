import { useEffect, useState } from "react";
import { crearEstudiante, actualizarEstudiante } from "../service.api";

const TIPO_DOC    = ["CC","TI","CE","PA"];
const ESTADO_CIVIL = ["Soltero","Casado","Union Libre","Divorciado","Viudo"];
const TIPO_SANGRE  = ["A+","A-","B+","B-","O+","O-","AB+","AB-"];
const TIPO_DISC    = ["Ninguna","Cognitiva","Visual","Auditiva","Motora","Psicosocial"];

export default function TabEstudiante({ persona, onActualizado }) {
  const [form, setForm]       = useState({});
  const [guardando, setGuardando] = useState(false);
  const [error, setError]     = useState("");
  const [ok, setOk]           = useState("");

  useEffect(() => {
    if (!persona) return;
    setForm({
      tipo_documento_identidad:    persona.tipo_documento_identidad || "CC",
      numero_documento_identidad:  persona.numero_documento_identidad || "",
      nombres:                     persona.nombres || "",
      apellidos:                   persona.apellidos || "",
      fecha_nacimiento:            persona.fecha_nacimiento ? persona.fecha_nacimiento.slice(0,10) : "",
      estado_civil:                persona.estado_civil || "",
      pais_residencia:             persona.pais_residencia || "",
      departamento_residencia:     persona.departamento_residencia || "",
      ciudad_residencia:           persona.ciudad_residencia || "",
      direccion:                   persona.direccion || "",
      telefono:                    persona.telefono || "",
      email:                       persona.email || "",
      tipo_sangre:                 persona.tipo_sangre || "",
      fecha_ingreso:               persona.fecha_ingreso ? persona.fecha_ingreso.slice(0,10) : "",
      apoyo_pedagogico_adicional:  persona.apoyo_pedagogico_adicional ?? false,
      tipo_apoyo_pedagogico:       persona.tipo_apoyo_pedagogico || "",
      discapacidad:                persona.discapacidad ?? false,
      tipo_discapacidad:           persona.tipo_discapacidad || "Ninguna",
      alergias:                    persona.alergias || "",
      observaciones_medicas:       persona.observaciones_medicas || "",
    });
    setError(""); setOk("");
  }, [persona]);

  const cambiar = e => {
    const { name, value, type, checked } = e.target;
    setForm(f => ({
      ...f, [name]: type === "checkbox" ? checked : value,
      ...(name==="apoyo_pedagogico_adicional" && !checked ? {tipo_apoyo_pedagogico:""} : {}),
      ...(name==="discapacidad" && !checked ? {tipo_discapacidad:"Ninguna"} : {}),
    }));
  };

  const enviar = async e => {
    e.preventDefault();
    setGuardando(true); setError(""); setOk("");
    try {
      const payload = { ...form };
      if (!payload.fecha_ingreso) payload.fecha_ingreso = null;
      let result;
      if (persona?.id_persona) result = await actualizarEstudiante(persona.id_persona, payload);
      else                     result = await crearEstudiante(payload);
      setOk("Datos guardados correctamente");
      onActualizado(result);
    } catch(ex) { setError(ex?.response?.data?.detail || "Error al guardar"); }
    finally { setGuardando(false); }
  };

  if (!persona) return <div className="p-4 text-muted text-center fst-italic">Selecciona un estudiante primero</div>;

  return (
    <form onSubmit={enviar} className="p-3">
      {error && <div className="alert alert-danger py-2 small mb-3">{error}</div>}
      {ok    && <div className="alert alert-success py-2 small mb-3">{ok}</div>}

      <p className="small fw-bold text-uppercase text-muted mb-2"><i className="bi bi-person me-1"/>Datos personales</p>
      <div className="row g-2 mb-3">
        <div className="col-md-2">
          <label className="form-label small mb-1">Tipo Doc.</label>
          <select className="form-select form-select-sm" name="tipo_documento_identidad" value={form.tipo_documento_identidad} onChange={cambiar}>
            {TIPO_DOC.map(t=><option key={t}>{t}</option>)}
          </select>
        </div>
        <div className="col-md-3">
          <label className="form-label small mb-1">Nro. Documento *</label>
          <input className="form-control form-control-sm" name="numero_documento_identidad" value={form.numero_documento_identidad} onChange={cambiar} required/>
        </div>
        <div className="col-md-4">
          <label className="form-label small mb-1">Nombres *</label>
          <input className="form-control form-control-sm" name="nombres" value={form.nombres} onChange={cambiar} required/>
        </div>
        <div className="col-md-3">
          <label className="form-label small mb-1">Apellidos *</label>
          <input className="form-control form-control-sm" name="apellidos" value={form.apellidos} onChange={cambiar} required/>
        </div>
        <div className="col-md-3">
          <label className="form-label small mb-1">Fecha Nacimiento *</label>
          <input type="date" className="form-control form-control-sm" name="fecha_nacimiento" value={form.fecha_nacimiento} onChange={cambiar} required/>
        </div>
        <div className="col-md-3">
          <label className="form-label small mb-1">Estado Civil</label>
          <select className="form-select form-select-sm" name="estado_civil" value={form.estado_civil} onChange={cambiar}>
            <option value="">—</option>
            {ESTADO_CIVIL.map(e=><option key={e}>{e}</option>)}
          </select>
        </div>
        <div className="col-md-2">
          <label className="form-label small mb-1">Tipo Sangre</label>
          <select className="form-select form-select-sm" name="tipo_sangre" value={form.tipo_sangre} onChange={cambiar}>
            <option value="">—</option>
            {TIPO_SANGRE.map(s=><option key={s}>{s}</option>)}
          </select>
        </div>
        <div className="col-md-4">
          <label className="form-label small mb-1">Email</label>
          <input type="email" className="form-control form-control-sm" name="email" value={form.email} onChange={cambiar}/>
        </div>
        <div className="col-md-3">
          <label className="form-label small mb-1">Teléfono</label>
          <input className="form-control form-control-sm" name="telefono" value={form.telefono} onChange={cambiar}/>
        </div>
        <div className="col-md-4"><label className="form-label small mb-1">País</label><input className="form-control form-control-sm" name="pais_residencia" value={form.pais_residencia} onChange={cambiar}/></div>
        <div className="col-md-4"><label className="form-label small mb-1">Departamento</label><input className="form-control form-control-sm" name="departamento_residencia" value={form.departamento_residencia} onChange={cambiar}/></div>
        <div className="col-md-4"><label className="form-label small mb-1">Ciudad</label><input className="form-control form-control-sm" name="ciudad_residencia" value={form.ciudad_residencia} onChange={cambiar}/></div>
        <div className="col-12"><label className="form-label small mb-1">Dirección</label><input className="form-control form-control-sm" name="direccion" value={form.direccion} onChange={cambiar}/></div>
      </div>

      <div className="border rounded p-3" style={{background:"#fef9c3"}}>
        <p className="small fw-bold text-uppercase mb-2" style={{color:"#92400e"}}><i className="bi bi-heart-pulse me-1"/>Información médica y pedagógica</p>
        <div className="row g-2">
          <div className="col-md-3">
            <label className="form-label small mb-1">Fecha ingreso</label>
            <input type="date" className="form-control form-control-sm" name="fecha_ingreso" value={form.fecha_ingreso} onChange={cambiar}/>
          </div>
          <div className="col-md-4">
            <div className="form-check form-switch mt-1 mb-1">
              <input className="form-check-input" type="checkbox" id="chkApoyo" name="apoyo_pedagogico_adicional" checked={form.apoyo_pedagogico_adicional} onChange={cambiar}/>
              <label className="form-check-label small" htmlFor="chkApoyo">Apoyo pedagógico adicional</label>
            </div>
            {form.apoyo_pedagogico_adicional && <textarea className="form-control form-control-sm" rows={2} name="tipo_apoyo_pedagogico" value={form.tipo_apoyo_pedagogico} onChange={cambiar} placeholder="Describe el apoyo…"/>}
          </div>
          <div className="col-md-4">
            <div className="form-check form-switch mt-1 mb-1">
              <input className="form-check-input" type="checkbox" id="chkDisc" name="discapacidad" checked={form.discapacidad} onChange={cambiar}/>
              <label className="form-check-label small" htmlFor="chkDisc">Presenta discapacidad</label>
            </div>
            {form.discapacidad && <select className="form-select form-select-sm" name="tipo_discapacidad" value={form.tipo_discapacidad} onChange={cambiar}>{TIPO_DISC.filter(d=>d!=="Ninguna").map(d=><option key={d}>{d}</option>)}</select>}
          </div>
          <div className="col-md-6"><label className="form-label small mb-1">Alergias</label><textarea className="form-control form-control-sm" rows={2} name="alergias" value={form.alergias} onChange={cambiar}/></div>
          <div className="col-md-6"><label className="form-label small mb-1">Observaciones médicas</label><textarea className="form-control form-control-sm" rows={2} name="observaciones_medicas" value={form.observaciones_medicas} onChange={cambiar}/></div>
        </div>
      </div>

      <div className="d-flex justify-content-end mt-3">
        <button type="submit" className="btn btn-sm btn-primary" disabled={guardando}>
          {guardando ? <><span className="spinner-border spinner-border-sm me-1"/>Guardando…</> : <><i className="bi bi-check-lg me-1"/>Guardar datos del estudiante</>}
        </button>
      </div>
    </form>
  );
}
