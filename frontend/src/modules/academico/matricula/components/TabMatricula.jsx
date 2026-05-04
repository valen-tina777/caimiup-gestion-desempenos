import { useEffect, useState } from "react";
import { obtenerMatricula, crearMatricula, actualizarMatricula, eliminarMatricula } from "../service.api";

const TIPOS   = ["Nueva","Renovacion","Traslado"];
const ESTADOS = ["Activa","Cancelada","Retirada"];
const RESULTADOS = ["Aprobado","Reprobado","Pendiente"];
const PAGOS   = ["Pendiente","Pagado","Parcial"];

export default function TabMatricula({ idAnio, idEstudiante, grados, onMatriculaChange }) {
  const [matricula, setMatricula] = useState(null);
  const [form, setForm]           = useState({});
  const [cargando, setCargando]   = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [eliminando, setEliminando] = useState(false);
  const [error, setError]         = useState("");
  const [ok, setOk]               = useState("");

  const cargar = async () => {
    if (!idAnio || !idEstudiante) return;
    setCargando(true);
    try {
      const m = await obtenerMatricula(idAnio, idEstudiante);
      setMatricula(m);
      if (m) poblarForm(m);
      else   setForm(formVacio());
      onMatriculaChange(m);
    } finally { setCargando(false); }
  };

  useEffect(() => { cargar(); }, [idAnio, idEstudiante]);

  const formVacio = () => ({
    id_grado:"", id_grupo:"",
    fecha_matricula: new Date().toISOString().slice(0,10),
    tipo_matricula:"Nueva", estado_matricula:"Activa",
    resultado_final:"", promovido:"", observaciones:"",
    fecha_estado:"", valor_matricula:"", estado_pago:"Pendiente",
  });

  const poblarForm = m => setForm({
    id_grado:          m.id_grado || "",
    id_grupo:          m.id_grupo || "",
    fecha_matricula:   m.fecha_matricula ? m.fecha_matricula.slice(0,10) : "",
    tipo_matricula:    m.tipo_matricula || "Nueva",
    estado_matricula:  m.estado_matricula || "Activa",
    resultado_final:   m.resultado_final || "",
    promovido:         m.promovido ?? "",
    observaciones:     m.observaciones || "",
    fecha_estado:      m.fecha_estado ? m.fecha_estado.slice(0,10) : "",
    valor_matricula:   m.valor_matricula ?? "",
    estado_pago:       m.estado_pago || "Pendiente",
  });

  const cambiar = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const enviar = async e => {
    e.preventDefault();
    setGuardando(true); setError(""); setOk("");
    try {
      const payload = {
        ...form,
        id_grado:        parseInt(form.id_grado),
        id_grupo:        form.id_grupo ? parseInt(form.id_grupo) : null,
        valor_matricula: form.valor_matricula ? parseFloat(form.valor_matricula) : null,
        promovido:       form.promovido === "" ? null : form.promovido === "true",
        resultado_final: form.resultado_final || null,
        fecha_estado:    form.fecha_estado || null,
        id_grupo:        form.id_grupo || null,
      };
      let result;
      if (matricula?.id_matricula)
        result = await actualizarMatricula(matricula.id_matricula, idAnio, idEstudiante, payload);
      else
        result = await crearMatricula(idAnio, idEstudiante, payload);
      setMatricula(result);
      poblarForm(result);
      onMatriculaChange(result);
      setOk("Matrícula guardada correctamente");
    } catch(ex) { setError(ex?.response?.data?.detail || "Error al guardar"); }
    finally { setGuardando(false); }
  };

  const handleEliminar = async () => {
    if (!matricula) return;
    setEliminando(true);
    try {
      await eliminarMatricula(matricula.id_matricula);
      setMatricula(null); setForm(formVacio());
      onMatriculaChange(null);
      setOk("Matrícula eliminada");
    } finally { setEliminando(false); }
  };

  // Agrupar grados por nivel para el select
  const gradosPorNivel = grados.reduce((acc, g) => {
    const k = g.nombre_nivel || "Sin nivel";
    if (!acc[k]) acc[k] = [];
    acc[k].push(g);
    return acc;
  }, {});

  if (!idEstudiante) return <div className="p-4 text-muted text-center fst-italic">Selecciona un estudiante primero</div>;

  return (
    <div className="p-3">
      {error && <div className="alert alert-danger py-2 small mb-3">{error}</div>}
      {ok    && <div className="alert alert-success py-2 small mb-3">{ok}</div>}
      {cargando && <div className="text-center py-3"><span className="spinner-border spinner-border-sm" style={{color:"#0284c7"}}/></div>}

      {!cargando && (
        <form onSubmit={enviar}>
          {matricula && (
            <div className="alert alert-info py-2 small mb-3">
              <i className="bi bi-info-circle me-1"/>
              Matrícula existente — <strong>{matricula.nombre_nivel} / {matricula.nombre_grado}</strong>
              <span className="ms-2">
                {matricula.estado_matricula === "Activa"   && <span className="badge-activa">Activa</span>}
                {matricula.estado_matricula === "Cancelada"&& <span className="badge-cancelada">Cancelada</span>}
                {matricula.estado_matricula === "Retirada" && <span className="badge-retirada">Retirada</span>}
              </span>
            </div>
          )}

          <div className="row g-2 mb-3">
            <div className="col-md-4">
              <label className="form-label small mb-1">Grado *</label>
              <select className="form-select form-select-sm" name="id_grado" value={form.id_grado} onChange={cambiar} required>
                <option value="">— Seleccione —</option>
                {Object.entries(gradosPorNivel).map(([nivel, gs]) => (
                  <optgroup key={nivel} label={nivel}>
                    {gs.map(g => <option key={g.id_grado} value={g.id_grado}>{g.nombre_grado}</option>)}
                  </optgroup>
                ))}
              </select>
            </div>
            <div className="col-md-3">
              <label className="form-label small mb-1">Fecha matrícula *</label>
              <input type="date" className="form-control form-control-sm" name="fecha_matricula" value={form.fecha_matricula} onChange={cambiar} required/>
            </div>
            <div className="col-md-3">
              <label className="form-label small mb-1">Tipo matrícula</label>
              <select className="form-select form-select-sm" name="tipo_matricula" value={form.tipo_matricula} onChange={cambiar}>
                {TIPOS.map(t=><option key={t}>{t}</option>)}
              </select>
            </div>
            <div className="col-md-2">
              <label className="form-label small mb-1">Estado</label>
              <select className="form-select form-select-sm" name="estado_matricula" value={form.estado_matricula} onChange={cambiar}>
                {ESTADOS.map(e=><option key={e}>{e}</option>)}
              </select>
            </div>
          </div>

          <div className="row g-2 mb-3">
            <div className="col-md-3">
              <label className="form-label small mb-1">Valor matrícula</label>
              <div className="input-group input-group-sm">
                <span className="input-group-text">$</span>
                <input type="number" min={0} step={0.01} className="form-control form-control-sm" name="valor_matricula" value={form.valor_matricula} onChange={cambiar}/>
              </div>
            </div>
            <div className="col-md-3">
              <label className="form-label small mb-1">Estado pago</label>
              <select className="form-select form-select-sm" name="estado_pago" value={form.estado_pago} onChange={cambiar}>
                <option value="">—</option>
                {PAGOS.map(p=><option key={p}>{p}</option>)}
              </select>
            </div>
            <div className="col-md-3">
              <label className="form-label small mb-1">Resultado final</label>
              <select className="form-select form-select-sm" name="resultado_final" value={form.resultado_final} onChange={cambiar}>
                <option value="">—</option>
                {RESULTADOS.map(r=><option key={r}>{r}</option>)}
              </select>
            </div>
            <div className="col-md-3">
              <label className="form-label small mb-1">Promovido</label>
              <select className="form-select form-select-sm" name="promovido" value={form.promovido} onChange={cambiar}>
                <option value="">—</option>
                <option value="true">Sí</option>
                <option value="false">No</option>
              </select>
            </div>
            <div className="col-md-3">
              <label className="form-label small mb-1">Fecha estado</label>
              <input type="date" className="form-control form-control-sm" name="fecha_estado" value={form.fecha_estado} onChange={cambiar}/>
            </div>
            <div className="col-md-9">
              <label className="form-label small mb-1">Observaciones</label>
              <textarea className="form-control form-control-sm" rows={2} name="observaciones" value={form.observaciones} onChange={cambiar}/>
            </div>
          </div>

          <div className="d-flex justify-content-between">
            {matricula && (
              <button type="button" className="btn btn-sm btn-outline-danger" onClick={handleEliminar} disabled={eliminando}>
                {eliminando ? <><span className="spinner-border spinner-border-sm me-1"/>…</> : <><i className="bi bi-trash me-1"/>Eliminar matrícula</>}
              </button>
            )}
            <button type="submit" className="btn btn-sm btn-primary ms-auto" disabled={guardando}>
              {guardando ? <><span className="spinner-border spinner-border-sm me-1"/>Guardando…</> : <><i className="bi bi-check-lg me-1"/>{matricula ? "Actualizar" : "Registrar"} matrícula</>}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
