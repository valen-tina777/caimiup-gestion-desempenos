import { useEffect, useState } from "react";

const ESTADOS = ["Planeado", "Activo", "Cerrado"];
const VACIO = { nombre_anio:"", estado_anio:"Planeado", fecha_inicio:"", fecha_fin:"" };

export default function ModalAnio({ anio, onGuardar, onCerrar, cargando, error }) {
  const [form, setForm] = useState(VACIO);
  const esEdicion = Boolean(anio?.id_anio_escolar);

  useEffect(() => {
    setForm(anio ? {
      nombre_anio: anio.nombre_anio || "",
      estado_anio: anio.estado_anio || "Planeado",
      fecha_inicio: anio.fecha_inicio ? anio.fecha_inicio.slice(0,10) : "",
      fecha_fin:    anio.fecha_fin    ? anio.fecha_fin.slice(0,10)    : "",
    } : VACIO);
  }, [anio]);

  const cambiar = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const enviar = e => {
    e.preventDefault();
    const p = { ...form };
    if (!p.fecha_inicio) p.fecha_inicio = null;
    if (!p.fecha_fin)    p.fecha_fin    = null;
    onGuardar(p);
  };

  return (
    <div className="modal fade show d-block" style={{background:"rgba(0,0,0,.45)"}} tabIndex="-1">
      <div className="modal-dialog modal-dialog-centered" style={{maxWidth:480}}>
        <div className="modal-content">
          <div className="modal-header py-2" style={{background:"#059669",color:"#fff"}}>
            <h6 className="modal-title mb-0">
              <i className={`bi bi-calendar${esEdicion?"-check":"-plus"} me-2`}/>
              {esEdicion ? "Editar Año Escolar" : "Nuevo Año Escolar"}
            </h6>
            <button className="btn-close btn-close-white btn-sm" onClick={onCerrar}/>
          </div>
          <form onSubmit={enviar}>
            <div className="modal-body">
              {error && <div className="alert alert-danger py-2 small mb-3">{error}</div>}
              <div className="row g-2">
                <div className="col-8">
                  <label className="form-label small mb-1">Nombre *</label>
                  <input className="form-control form-control-sm" name="nombre_anio"
                    value={form.nombre_anio} onChange={cambiar} required placeholder="Ej: 2025"/>
                </div>
                <div className="col-4">
                  <label className="form-label small mb-1">Estado</label>
                  <select className="form-select form-select-sm" name="estado_anio"
                    value={form.estado_anio} onChange={cambiar}>
                    {ESTADOS.map(e => <option key={e}>{e}</option>)}
                  </select>
                </div>
                <div className="col-6">
                  <label className="form-label small mb-1">Fecha inicio</label>
                  <input type="date" className="form-control form-control-sm" name="fecha_inicio"
                    value={form.fecha_inicio} onChange={cambiar}/>
                </div>
                <div className="col-6">
                  <label className="form-label small mb-1">Fecha fin</label>
                  <input type="date" className="form-control form-control-sm" name="fecha_fin"
                    value={form.fecha_fin} onChange={cambiar}/>
                </div>
              </div>
            </div>
            <div className="modal-footer py-2">
              <button type="button" className="btn btn-sm btn-secondary" onClick={onCerrar}>Cancelar</button>
              <button type="submit" className="btn btn-sm text-white" disabled={cargando}
                style={{background:"#059669",borderColor:"#059669"}}>
                {cargando ? <><span className="spinner-border spinner-border-sm me-1"/>Guardando…</> : <><i className="bi bi-check-lg me-1"/>Guardar</>}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
