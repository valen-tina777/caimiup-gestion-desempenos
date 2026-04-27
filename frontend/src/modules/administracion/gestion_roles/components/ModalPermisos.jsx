import { useEffect, useState } from "react";
import {
  listarModulos,
  listarFuncionalidades,
  asignarFuncionalidad,
  quitarFuncionalidad,
} from "../service.api";

export default function ModalPermisos({ rol, onCerrar }) {
  const [modulos, setModulos]           = useState([]);
  const [moduloSel, setModuloSel]       = useState("");
  const [disponibles, setDisponibles]   = useState([]);
  const [asignadas, setAsignadas]       = useState([]);
  const [selDisp, setSelDisp]           = useState(null);
  const [selAsig, setSelAsig]           = useState(null);
  const [cargando, setCargando]         = useState(false);
  const [cargandoListas, setCargandoListas] = useState(false);
  const [error, setError]               = useState("");

  // Cargar módulos al abrir
  useEffect(() => {
    listarModulos().then((data) => {
      setModulos(data);
      if (data.length > 0) setModuloSel(String(data[0].id_modulo));
    });
  }, []);

  // Recargar listas cuando cambia el módulo seleccionado
  useEffect(() => {
    if (!moduloSel) return;
    cargarListas();
  }, [moduloSel]);

  const cargarListas = async () => {
    setCargandoListas(true);
    setError("");
    setSelDisp(null);
    setSelAsig(null);
    try {
      const data = await listarFuncionalidades(rol.id_rol, moduloSel);
      setDisponibles(data.disponibles || []);
      setAsignadas(data.asignadas || []);
    } catch {
      setError("Error al cargar funcionalidades");
    } finally {
      setCargandoListas(false);
    }
  };

  const asignar = async () => {
    if (!selDisp) return;
    setCargando(true); setError("");
    try {
      await asignarFuncionalidad(rol.id_rol, selDisp);
      await cargarListas();
    } catch (e) {
      setError(e?.response?.data?.detail || "Error al asignar");
    } finally { setCargando(false); }
  };

  const quitar = async () => {
    if (!selAsig) return;
    setCargando(true); setError("");
    try {
      await quitarFuncionalidad(rol.id_rol, selAsig);
      await cargarListas();
    } catch (e) {
      setError(e?.response?.data?.detail || "Error al quitar");
    } finally { setCargando(false); }
  };

  return (
    <div className="modal fade show d-block" style={{ background: "rgba(0,0,0,.45)" }} tabIndex="-1">
      <div className="modal-dialog modal-xl modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header py-2" style={{ background: "#6b21a8", color: "#fff" }}>
            <h6 className="modal-title mb-0">
              <i className="bi bi-grid-1x2 me-2" />
              Permisos — <span className="fw-normal">{rol.nombre_rol}</span>
            </h6>
            <button className="btn-close btn-close-white btn-sm" onClick={onCerrar} />
          </div>

          <div className="modal-body">
            {error && <div className="alert alert-danger py-2 small mb-3">{error}</div>}

            {/* Selector de módulo */}
            <div className="d-flex align-items-center gap-2 mb-3">
              <i className="bi bi-layers" style={{ color: "#6b21a8" }} />
              <label className="form-label small mb-0 fw-semibold">Módulo:</label>
              <select
                className="modulo-select"
                style={{ maxWidth: 320 }}
                value={moduloSel}
                onChange={(e) => setModuloSel(e.target.value)}
              >
                {modulos.map((m) => (
                  <option key={m.id_modulo} value={m.id_modulo}>
                    {m.nombre_modulo}
                  </option>
                ))}
              </select>
              {cargandoListas && (
                <span className="spinner-border spinner-border-sm text-secondary" />
              )}
            </div>

            {/* Doble lista */}
            <div className="row g-3 align-items-start">

              {/* Disponibles */}
              <div className="col-5">
                <div className="permisos-panel">
                  <div className="permisos-panel-header disponibles">
                    <i className="bi bi-list-ul me-1" />
                    Disponibles
                    <span className="float-end fw-normal">{disponibles.length}</span>
                  </div>
                  <ul className="permisos-list">
                    {!cargandoListas && disponibles.length === 0 && (
                      <li className="text-muted fst-italic" style={{ cursor: "default" }}>
                        Todas asignadas
                      </li>
                    )}
                    {disponibles.map((f) => (
                      <li
                        key={f.id_funcionalidad}
                        className={selDisp === f.id_funcionalidad ? "selected" : ""}
                        onClick={() => setSelDisp(
                          selDisp === f.id_funcionalidad ? null : f.id_funcionalidad
                        )}
                        title={f.descripcion_funcionalidad || ""}
                      >
                        <i className="bi bi-circle text-secondary flex-shrink-0 mt-1"
                          style={{ fontSize: "0.55rem" }} />
                        <span>{f.nombre_funcionalidad}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Botones de transferencia */}
              <div className="col-2 transfer-col">
                <button
                  className="btn btn-sm w-100 text-white"
                  style={{ background: "#6b21a8", borderColor: "#6b21a8" }}
                  onClick={asignar}
                  disabled={!selDisp || cargando}
                  title="Asignar funcionalidad seleccionada"
                >
                  <i className="bi bi-chevron-double-right" />
                </button>
                <button
                  className="btn btn-sm btn-outline-danger w-100"
                  onClick={quitar}
                  disabled={!selAsig || cargando}
                  title="Quitar funcionalidad seleccionada"
                >
                  <i className="bi bi-chevron-double-left" />
                </button>
              </div>

              {/* Asignadas */}
              <div className="col-5">
                <div className="permisos-panel">
                  <div className="permisos-panel-header asignadas">
                    <i className="bi bi-check2-circle me-1" />
                    Asignadas
                    <span className="float-end fw-normal">{asignadas.length}</span>
                  </div>
                  <ul className="permisos-list">
                    {!cargandoListas && asignadas.length === 0 && (
                      <li className="text-muted fst-italic" style={{ cursor: "default" }}>
                        Sin funcionalidades asignadas
                      </li>
                    )}
                    {asignadas.map((f) => (
                      <li
                        key={f.id_funcionalidad}
                        className={selAsig === f.id_funcionalidad ? "selected-green" : ""}
                        onClick={() => setSelAsig(
                          selAsig === f.id_funcionalidad ? null : f.id_funcionalidad
                        )}
                        title={f.descripcion_funcionalidad || ""}
                      >
                        <i className="bi bi-check-circle-fill text-success flex-shrink-0 mt-1"
                          style={{ fontSize: "0.7rem" }} />
                        <span>{f.nombre_funcionalidad}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <p className="text-muted small mt-3 mb-0">
              <i className="bi bi-info-circle me-1" />
              Selecciona una funcionalidad y usa los botones para asignar o quitar.
              Cambia el módulo para ver otras funcionalidades.
            </p>
          </div>

          <div className="modal-footer py-2">
            <button className="btn btn-sm btn-secondary" onClick={onCerrar}>
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
