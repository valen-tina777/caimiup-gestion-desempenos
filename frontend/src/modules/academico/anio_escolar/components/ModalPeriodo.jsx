import { useEffect, useState } from "react";

const VACIO = { orden_periodo:"", fecha_inicio:"", fecha_fin:"" };

export default function ModalPeriodo({ periodo, onGuardar, onCerrar, cargando, error }) {
  const [form, setForm] = useState(VACIO);
  const esEdicion = Boolean(periodo?.id_periodo);

  useEffect(() => {
    setForm(periodo ? {
      orden_periodo: periodo.orden_periodo,
      fecha_inicio:  periodo.fecha_inicio.slice(0,10),
      fecha_fin:     periodo.fecha_fin.slice(0,10),
    } : VACIO);
  }, [periodo]);

  const cambiar = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const enviar = e => {
    e.preventDefault();
    onGuardar({ ...form, orden_periodo: parseInt(form.orden_periodo) });
  };

  return (
    <div className="modal fade show d-block" style={{background:"rgba(0,0,0,.45)"}} tabIndex="-1">
      <div className="modal-dialog modal-dialog-centered" style={{maxWidth:440}}>
        <div className="modal-content">
          <div className="modal-header py-2" style={{background:"#059669",color:"#fff"}}>
            <h6 className="modal-title mb-0">
              <i className="bi bi-calendar-week me-2"/>
              {esEdicion ? "Editar Período" : "Nuevo Período"}
            </h6>
            <button className="btn-close btn-close-white btn-sm" onClick={onCerrar}/>
          </div>
          <form onSubmit={enviar}>
            <div className="modal-body">
              {error && <div className="alert alert-danger py-2 small mb-3">{error}</div>}
              <div className="row g-2">
                <div className="col-4">
                  <label className="form-label small mb-1">Período N° *</label>
                  <input type="number" min={1} className="form-control form-control-sm"
                    name="orden_periodo" value={form.orden_periodo} onChange={cambiar}
                    required disabled={esEdicion}/>
                </div>
                <div className="col-4">
                  <label className="form-label small mb-1">Fecha inicio *</label>
                  <input type="date" className="form-control form-control-sm"
                    name="fecha_inicio" value={form.fecha_inicio} onChange={cambiar} required/>
                </div>
                <div className="col-4">
                  <label className="form-label small mb-1">Fecha fin *</label>
                  <input type="date" className="form-control form-control-sm"
                    name="fecha_fin" value={form.fecha_fin} onChange={cambiar} required/>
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
