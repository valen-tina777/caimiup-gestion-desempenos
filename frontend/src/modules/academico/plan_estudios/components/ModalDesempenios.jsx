import { useEffect, useState } from "react";
import {
  listarDesempenios, crearDesempenio,
  actualizarDesempenio, eliminarDesempenio,
} from "../service.api";

export default function ModalDesempenios({ asignatura, onCerrar }) {
  const [lista, setLista]           = useState([]);
  const [nuevo, setNuevo]           = useState("");
  const [editId, setEditId]         = useState(null);
  const [editTexto, setEditTexto]   = useState("");
  const [cargando, setCargando]     = useState(false);
  const [guardando, setGuardando]   = useState(false);
  const [error, setError]           = useState("");

  const cargar = async () => {
    setCargando(true);
    try {
      setLista(await listarDesempenios(asignatura.id_asignatura));
    } finally { setCargando(false); }
  };

  useEffect(() => { cargar(); }, []);

  const agregar = async () => {
    if (!nuevo.trim()) return;
    setGuardando(true); setError("");
    try {
      setLista(await crearDesempenio(asignatura.id_asignatura, { descripcion_desempenio: nuevo.trim() }));
      setNuevo("");
    } catch (e) {
      setError(e?.response?.data?.detail || "Error al agregar");
    } finally { setGuardando(false); }
  };

  const guardarEdicion = async (id) => {
    if (!editTexto.trim()) return;
    setGuardando(true); setError("");
    try {
      await actualizarDesempenio(id, { descripcion_desempenio: editTexto.trim() });
      setEditId(null);
      await cargar();
    } catch { setError("Error al guardar"); }
    finally { setGuardando(false); }
  };

  const eliminar = async (id) => {
    setGuardando(true);
    try {
      await eliminarDesempenio(id);
      await cargar();
    } finally { setGuardando(false); }
  };

  return (
    <div className="modal fade show d-block" style={{ background: "rgba(0,0,0,.45)" }} tabIndex="-1">
      <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
        <div className="modal-content">
          <div className="modal-header py-2" style={{ background: "#9d174d", color: "#fff" }}>
            <h6 className="modal-title mb-0">
              <i className="bi bi-list-check me-2" />
              Desempeños — <span className="fw-normal">{asignatura.nombre_asignatura}</span>
            </h6>
            <button className="btn-close btn-close-white btn-sm" onClick={onCerrar} />
          </div>

          <div className="modal-body">
            {error && <div className="alert alert-danger py-2 small mb-2">{error}</div>}

            {/* Agregar nuevo */}
            <div className="d-flex gap-2 mb-3">
              <input className="form-control form-control-sm"
                placeholder="Escribe un nuevo desempeño…"
                value={nuevo} onChange={e => setNuevo(e.target.value)}
                onKeyDown={e => e.key === "Enter" && agregar()} />
              <button className="btn btn-sm text-white flex-shrink-0"
                style={{ background: "#9d174d", borderColor: "#9d174d" }}
                onClick={agregar} disabled={!nuevo.trim() || guardando}>
                <i className="bi bi-plus-lg me-1" />Agregar
              </button>
            </div>

            {/* Lista */}
            {cargando ? (
              <div className="text-center py-3">
                <span className="spinner-border spinner-border-sm" style={{ color: "#9d174d" }} />
              </div>
            ) : lista.length === 0 ? (
              <p className="text-muted small text-center fst-italic py-3 mb-0">
                No hay desempeños registrados. Agrega el primero arriba.
              </p>
            ) : (
              <ul className="desemp-list">
                {lista.map((d, i) => (
                  <li key={d.id_desempenio}>
                    <span className="text-muted small flex-shrink-0 mt-1"
                      style={{ minWidth: 22 }}>{i + 1}.</span>

                    {editId === d.id_desempenio ? (
                      <>
                        <input className="desemp-edit-input"
                          value={editTexto}
                          onChange={e => setEditTexto(e.target.value)}
                          onKeyDown={e => e.key === "Enter" && guardarEdicion(d.id_desempenio)}
                          autoFocus />
                        <button className="btn btn-sm btn-outline-success py-0 px-1"
                          onClick={() => guardarEdicion(d.id_desempenio)} disabled={guardando}>
                          <i className="bi bi-check" />
                        </button>
                        <button className="btn btn-sm btn-outline-secondary py-0 px-1"
                          onClick={() => setEditId(null)}>
                          <i className="bi bi-x" />
                        </button>
                      </>
                    ) : (
                      <>
                        <span className="flex-grow-1">{d.descripcion_desempenio}</span>
                        <button className="btn btn-sm btn-outline-primary py-0 px-1 flex-shrink-0"
                          onClick={() => { setEditId(d.id_desempenio); setEditTexto(d.descripcion_desempenio); }}>
                          <i className="bi bi-pencil" />
                        </button>
                        <button className="btn btn-sm btn-outline-danger py-0 px-1 flex-shrink-0"
                          onClick={() => eliminar(d.id_desempenio)} disabled={guardando}>
                          <i className="bi bi-trash" />
                        </button>
                      </>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="modal-footer py-2 justify-content-between">
            <small className="text-muted">{lista.length} desempeño{lista.length !== 1 ? "s" : ""}</small>
            <button className="btn btn-sm btn-secondary" onClick={onCerrar}>Cerrar</button>
          </div>
        </div>
      </div>
    </div>
  );
}
