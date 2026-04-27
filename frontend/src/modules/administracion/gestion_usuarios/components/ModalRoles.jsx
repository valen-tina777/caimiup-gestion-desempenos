import { useEffect, useState } from "react";
import { listarRoles, asignarRol, quitarRol, obtenerPersona } from "../service.api";

export default function ModalRoles({ usuario, onCerrar }) {
  const [rolesDisponibles, setRolesDisponibles] = useState([]);
  const [rolesAsignados, setRolesAsignados] = useState([]);
  const [selDisp, setSelDisp] = useState(null);  // id_rol seleccionado en disponibles
  const [selAsig, setSelAsig] = useState(null);  // id_rol seleccionado en asignados
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");

  const cargar = async () => {
    try {
      const [todosRoles, u] = await Promise.all([
        listarRoles(),
        obtenerPersona(usuario.id_persona),
      ]);
      const asignados = u.roles || [];
      const asignadosIds = new Set(asignados.map((r) => r.id_rol));
      setRolesAsignados(asignados);
      setRolesDisponibles(todosRoles.filter((r) => !asignadosIds.has(r.id_rol)));
      setSelDisp(null);
      setSelAsig(null);
    } catch {
      setError("Error al cargar roles");
    }
  };

  useEffect(() => {
    cargar();
  }, [usuario]);

  const asignar = async () => {
    if (!selDisp) return;
    setCargando(true);
    setError("");
    try {
      await asignarRol(usuario.id_persona, selDisp);
      await cargar();
    } catch (e) {
      setError(e?.response?.data?.detail || "Error al asignar rol");
    } finally {
      setCargando(false);
    }
  };

  const quitar = async () => {
    if (!selAsig) return;
    setCargando(true);
    setError("");
    try {
      await quitarRol(usuario.id_persona, selAsig);
      await cargar();
    } catch (e) {
      setError(e?.response?.data?.detail || "Error al quitar rol");
    } finally {
      setCargando(false);
    }
  };

  return (
    <div
      className="modal fade show d-block"
      style={{ background: "rgba(0,0,0,.45)" }}
      tabIndex="-1"
    >
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header bg-primary text-white py-2">
            <h6 className="modal-title mb-0">
              <i className="bi bi-shield-check me-2" />
              Roles — {usuario.nombres} {usuario.apellidos}
            </h6>
            <button className="btn-close btn-close-white btn-sm" onClick={onCerrar} />
          </div>

          <div className="modal-body">
            {error && (
              <div className="alert alert-danger py-2 small mb-3">{error}</div>
            )}

            <div className="row g-3 align-items-start">
              {/* Roles disponibles */}
              <div className="col-5">
                <div className="roles-panel">
                  <div className="roles-panel-header">
                    <i className="bi bi-list-ul me-1" /> Disponibles
                  </div>
                  <ul className="roles-list">
                    {rolesDisponibles.length === 0 && (
                      <li className="text-muted fst-italic">Sin roles disponibles</li>
                    )}
                    {rolesDisponibles.map((r) => (
                      <li
                        key={r.id_rol}
                        className={selDisp === r.id_rol ? "selected" : ""}
                        onClick={() => setSelDisp(selDisp === r.id_rol ? null : r.id_rol)}
                      >
                        <i className="bi bi-circle text-secondary" style={{ fontSize: "0.6rem" }} />
                        {r.nombre_rol}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Botones de transferencia */}
              <div className="col-2 d-flex flex-column align-items-center justify-content-center gap-2" style={{ paddingTop: "2.5rem" }}>
                <button
                  className="btn btn-sm btn-primary w-100"
                  onClick={asignar}
                  disabled={!selDisp || cargando}
                  title="Asignar rol seleccionado"
                >
                  <i className="bi bi-chevron-double-right" />
                </button>
                <button
                  className="btn btn-sm btn-outline-danger w-100"
                  onClick={quitar}
                  disabled={!selAsig || cargando}
                  title="Quitar rol seleccionado"
                >
                  <i className="bi bi-chevron-double-left" />
                </button>
              </div>

              {/* Roles asignados */}
              <div className="col-5">
                <div className="roles-panel">
                  <div className="roles-panel-header" style={{ background: "#f0fff4", color: "#065f46" }}>
                    <i className="bi bi-check2-circle me-1" /> Asignados
                  </div>
                  <ul className="roles-list">
                    {rolesAsignados.length === 0 && (
                      <li className="text-muted fst-italic">Sin roles asignados</li>
                    )}
                    {rolesAsignados.map((r) => (
                      <li
                        key={r.id_rol}
                        className={selAsig === r.id_rol ? "selected" : ""}
                        onClick={() => setSelAsig(selAsig === r.id_rol ? null : r.id_rol)}
                      >
                        <i className="bi bi-check-circle-fill text-success" style={{ fontSize: "0.75rem" }} />
                        {r.nombre_rol}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <p className="text-muted small mt-3 mb-0">
              <i className="bi bi-info-circle me-1" />
              Haz clic en un rol para seleccionarlo, luego usa los botones para asignar o quitar.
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
