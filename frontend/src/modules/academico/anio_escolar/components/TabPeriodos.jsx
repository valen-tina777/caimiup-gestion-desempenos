import { useEffect, useState } from "react";
import { listarPeriodos, crearPeriodo, actualizarPeriodo, eliminarPeriodo } from "../service.api";
import ModalPeriodo  from "./ModalPeriodo";
import ModalConfirmar from "./ModalConfirmar";

export default function TabPeriodos({ idAnio }) {
  const [periodos, setPeriodos]     = useState([]);
  const [cargando, setCargando]     = useState(false);
  const [modalP,   setModalP]       = useState(null);
  const [modalDel, setModalDel]     = useState(null);
  const [guardando, setGuardando]   = useState(false);
  const [eliminando, setEliminando] = useState(false);
  const [error, setError]           = useState("");

  const cargar = async () => {
    setCargando(true);
    try { setPeriodos(await listarPeriodos(idAnio)); }
    finally { setCargando(false); }
  };

  useEffect(() => { cargar(); }, [idAnio]);

  const guardar = async (payload) => {
    setGuardando(true); setError("");
    try {
      if (modalP?.id_periodo) await actualizarPeriodo(modalP.id_periodo, payload);
      else                    await crearPeriodo(idAnio, payload);
      setModalP(null); cargar();
    } catch (e) { setError(e?.response?.data?.detail || "Error al guardar"); }
    finally { setGuardando(false); }
  };

  const confirmarEliminar = async () => {
    setEliminando(true);
    try { await eliminarPeriodo(modalDel.id_periodo); setModalDel(null); cargar(); }
    finally { setEliminando(false); }
  };

  const fmt = (d) => d ? new Date(d).toLocaleDateString("es-CO") : "—";

  return (
    <div className="p-3">
      <div className="d-flex justify-content-end mb-2">
        <button className="btn btn-sm text-white" style={{background:"#059669",borderColor:"#059669"}}
          onClick={() => { setError(""); setModalP({ _nuevo:true }); }}>
          <i className="bi bi-plus-circle me-1"/>Nuevo Período
        </button>
      </div>

      {cargando ? (
        <div className="text-center py-3"><span className="spinner-border spinner-border-sm" style={{color:"#059669"}}/></div>
      ) : periodos.length === 0 ? (
        <p className="text-muted small text-center fst-italic py-3">Sin períodos definidos</p>
      ) : (
        <table className="table periodo-table mb-0">
          <thead><tr><th>Período</th><th>Fecha inicio</th><th>Fecha fin</th><th className="text-center">Acciones</th></tr></thead>
          <tbody>
            {periodos.map(p => (
              <tr key={p.id_periodo}>
                <td><strong>Período {p.orden_periodo}</strong></td>
                <td>{fmt(p.fecha_inicio)}</td>
                <td>{fmt(p.fecha_fin)}</td>
                <td>
                  <div className="d-flex gap-1 justify-content-center">
                    <button className="btn btn-sm btn-outline-success" onClick={() => { setError(""); setModalP(p); }}>
                      <i className="bi bi-pencil"/>
                    </button>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => setModalDel(p)}>
                      <i className="bi bi-trash"/>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {modalP && <ModalPeriodo periodo={modalP?._nuevo ? null : modalP} onGuardar={guardar} onCerrar={() => setModalP(null)} cargando={guardando} error={error}/>}
      {modalDel && <ModalConfirmar titulo="Eliminar Período"
        mensaje={<>¿Eliminar el <strong>Período {modalDel.orden_periodo}</strong>?</>}
        onConfirmar={confirmarEliminar} onCerrar={() => setModalDel(null)} cargando={eliminando}/>}
    </div>
  );
}
