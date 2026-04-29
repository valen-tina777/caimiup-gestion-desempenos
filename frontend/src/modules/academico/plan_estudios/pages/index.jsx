import { useEffect, useState, useCallback } from "react";
import "../estilos_propios.css";
import {
  listarNiveles, listarGrados, obtenerPlan,
  crearArea, actualizarArea, eliminarArea,
  crearAsignatura, actualizarAsignatura, eliminarAsignatura,
} from "../service.api";
import ModalArea        from "../components/ModalArea";
import ModalAsignatura  from "../components/ModalAsignatura";
import ModalDesempenios from "../components/ModalDesempenios";
import ModalConfirmar   from "../components/ModalConfirmar";

export default function PlanEstudios() {
  // ── Selectores ────────────────────────────────────────────────────────────
  const [niveles, setNiveles]       = useState([]);
  const [grados, setGrados]         = useState([]);
  const [nivelSel, setNivelSel]     = useState("");
  const [gradoSel, setGradoSel]     = useState("");

  // ── Plan ──────────────────────────────────────────────────────────────────
  const [plan, setPlan]             = useState([]);   // [{id_area, nombre_area, asignaturas:[]}]
  const [cargandoPlan, setCargandoPlan] = useState(false);

  // ── Modales ───────────────────────────────────────────────────────────────
  const [modalArea,       setModalArea]       = useState(null); // null | {} | {area}
  const [modalAsig,       setModalAsig]       = useState(null); // null | {id_area, areaNombre, asignatura?}
  const [modalDesemp,     setModalDesemp]     = useState(null); // null | asignatura
  const [modalConfirmar,  setModalConfirmar]  = useState(null); // null | {tipo, item}

  const [guardando,  setGuardando]  = useState(false);
  const [eliminando, setEliminando] = useState(false);
  const [errorModal, setErrorModal] = useState("");

  // ── Cargar niveles al inicio ──────────────────────────────────────────────
  useEffect(() => {
    listarNiveles().then(data => {
      setNiveles(data);
      if (data.length > 0) setNivelSel(String(data[0].id_nivel));
    });
  }, []);

  // ── Cargar grados al cambiar nivel ────────────────────────────────────────
  useEffect(() => {
    if (!nivelSel) return;
    setGradoSel("");
    setPlan([]);
    listarGrados(nivelSel).then(data => {
      setGrados(data);
      if (data.length > 0) setGradoSel(String(data[0].id_grado));
    });
  }, [nivelSel]);

  // ── Cargar plan al cambiar grado ──────────────────────────────────────────
  useEffect(() => {
    if (!gradoSel) { setPlan([]); return; }
    cargarPlan();
  }, [gradoSel]);

  const cargarPlan = async () => {
    if (!gradoSel) return;
    setCargandoPlan(true);
    try {
      setPlan(await obtenerPlan(gradoSel));
    } finally { setCargandoPlan(false); }
  };

  // ── CRUD Área ─────────────────────────────────────────────────────────────
  const guardarArea = async (payload) => {
    setGuardando(true); setErrorModal("");
    try {
      if (modalArea?.id_area) {
        await actualizarArea(modalArea.id_area, payload);
      } else {
        await crearArea(gradoSel, payload);
      }
      setModalArea(null);
      cargarPlan();
    } catch (e) {
      setErrorModal(e?.response?.data?.detail || "Error al guardar");
    } finally { setGuardando(false); }
  };

  // ── CRUD Asignatura ───────────────────────────────────────────────────────
  const guardarAsignatura = async (payload) => {
    setGuardando(true); setErrorModal("");
    try {
      if (modalAsig?.asignatura?.id_asignatura) {
        await actualizarAsignatura(modalAsig.asignatura.id_asignatura, payload);
      } else {
        await crearAsignatura(modalAsig.id_area, payload);
      }
      setModalAsig(null);
      cargarPlan();
    } catch (e) {
      setErrorModal(e?.response?.data?.detail || "Error al guardar");
    } finally { setGuardando(false); }
  };

  // ── Eliminar (soft) ───────────────────────────────────────────────────────
  const confirmarEliminar = async () => {
    setEliminando(true);
    try {
      if (modalConfirmar.tipo === "area") {
        await eliminarArea(modalConfirmar.item.id_area);
      } else {
        await eliminarAsignatura(modalConfirmar.item.id_asignatura);
      }
      setModalConfirmar(null);
      cargarPlan();
    } finally { setEliminando(false); }
  };

  // ── Nombre del grado seleccionado ─────────────────────────────────────────
  const nombreGrado = grados.find(g => String(g.id_grado) === gradoSel)?.nombre_grado || "";
  const nombreNivel = niveles.find(n => String(n.id_nivel) === nivelSel)?.nombre_nivel || "";

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="container-fluid py-3">

      {/* Cabecera */}
      <div className="d-flex align-items-center justify-content-between mb-3">
        <div>
          <h5 className="mb-0 fw-bold">
            <i className="bi bi-diagram-3-fill me-2" style={{ color: "#4f46e5" }} />
            Plan de Estudios
          </h5>
          <small className="text-muted">Configuración de áreas y asignaturas por grado</small>
        </div>
      </div>

      {/* Selectores Nivel / Grado */}
      <div className="pe-selector">
        <div className="row g-3 align-items-end">
          <div className="col-md-4">
            <label className="form-label small fw-semibold mb-1">
              <i className="bi bi-layers me-1" />Nivel educativo
            </label>
            <select className="pe-combo w-100"
              value={nivelSel} onChange={e => setNivelSel(e.target.value)}>
              {niveles.map(n => (
                <option key={n.id_nivel} value={n.id_nivel}>{n.nombre_nivel}</option>
              ))}
            </select>
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold mb-1">
              <i className="bi bi-mortarboard me-1" />Grado
            </label>
            <select className="pe-combo w-100"
              value={gradoSel} onChange={e => setGradoSel(e.target.value)}
              disabled={!grados.length}>
              {grados.length === 0
                ? <option>— Sin grados —</option>
                : grados.map(g => (
                    <option key={g.id_grado} value={g.id_grado}>{g.nombre_grado}</option>
                  ))
              }
            </select>
          </div>
          {gradoSel && (
            <div className="col-md-4 d-flex justify-content-end">
              <button className="btn btn-sm text-white"
                style={{ background: "#4f46e5", borderColor: "#4f46e5" }}
                onClick={() => { setErrorModal(""); setModalArea({ _nuevo: true }); }}>
                <i className="bi bi-folder-plus me-1" />Nueva Área
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Contenido del plan */}
      {cargandoPlan ? (
        <div className="text-center py-5">
          <span className="spinner-border" style={{ color: "#4f46e5" }} />
        </div>
      ) : !gradoSel ? (
        <div className="pe-empty">
          <i className="bi bi-diagram-3" style={{ fontSize: "2.5rem" }} />
          <p className="mt-2">Selecciona un nivel y un grado para ver el plan de estudios</p>
        </div>
      ) : plan.length === 0 ? (
        <div className="pe-empty">
          <i className="bi bi-folder-x" style={{ fontSize: "2.5rem" }} />
          <p className="mt-2 mb-1">No hay áreas definidas para <strong>{nombreGrado}</strong></p>
          <p className="small">Usa el botón <strong>Nueva Área</strong> para comenzar</p>
        </div>
      ) : (
        plan.map(area => (
          <div key={area.id_area} className="pe-area-card">

            {/* Cabecera del área */}
            <div className="pe-area-header">
              <h6>
                <i className="bi bi-folder2-open me-2" />
                {area.nombre_area}
                {area.descripcion_area && (
                  <span className="ms-2 fw-normal opacity-75 small">— {area.descripcion_area}</span>
                )}
              </h6>
              <div className="d-flex gap-1 flex-shrink-0">
                <button className="btn btn-sm btn-light btn-outline-light py-0 px-2"
                  title="Agregar asignatura"
                  onClick={() => { setErrorModal(""); setModalAsig({ id_area: area.id_area, areaNombre: area.nombre_area }); }}>
                  <i className="bi bi-journal-plus" />
                </button>

                <button className="btn btn-sm btn-outline-secondary py-0 px-2"
                  title="Editar área"
                  onClick={() => { setErrorModal(""); setModalArea(area); }}>
                  <i className="bi bi-pencil" />
                </button>

                <button className="btn btn-sm btn-outline-secondary py-0 px-2"
                  style={{ borderColor: "#fca5a5", color: "#fca5a5" }}
                  title="Eliminar área"
                  onClick={() => setModalConfirmar({ tipo: "area", item: area })}>
                  <i className="bi bi-trash" />
                </button>

                
              </div>
            </div>

            {/* Tabla de asignaturas */}
            {area.asignaturas.length === 0 ? (
              <div className="text-center py-3 text-muted small fst-italic">
                Sin asignaturas — usa <i className="bi bi-journal-plus" /> para agregar
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table pe-asig-table mb-0">
                  <thead>
                    <tr>
                      <th>Asignatura</th>
                      <th>Descripción</th>
                      <th className="text-center">Intensidad</th>
                      <th className="text-center">Desempeños</th>
                      <th className="text-center">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {area.asignaturas.map(asig => (
                      <tr key={asig.id_asignatura}>
                        <td>
                          <i className="bi bi-journal-text me-1" style={{ color: "#4f46e5" }} />
                          <strong>{asig.nombre_asignatura}</strong>
                        </td>
                        <td className="text-muted">
                          {asig.descripcion_asignatura
                            ? <span title={asig.descripcion_asignatura}>
                                {asig.descripcion_asignatura.length > 60
                                  ? asig.descripcion_asignatura.slice(0, 60) + "…"
                                  : asig.descripcion_asignatura}
                              </span>
                            : <span className="fst-italic">—</span>}
                        </td>
                        <td className="text-center">
                          {asig.intensidad_horaria_semanal
                            ? <span className="badge-horas">{asig.intensidad_horaria_semanal}h</span>
                            : <span className="text-muted">—</span>}
                        </td>
                        <td className="text-center">
                          <span
                            className="badge-desemp"
                            title="Ver y gestionar desempeños"
                            onClick={() => setModalDesemp(asig)}
                          >
                            <i className="bi bi-list-check me-1" />
                            {asig.desempenios?.length ?? 0}
                          </span>
                        </td>
                        <td>
                          <div className="d-flex gap-1 justify-content-center">
                            
                            <button className="btn btn-sm btn-outline-primary"
                              title="Editar asignatura"
                              onClick={() => { setErrorModal(""); setModalAsig({ id_area: area.id_area, areaNombre: area.nombre_area, asignatura: asig }); }}>
                              <i className="bi bi-pencil" />
                            </button>

                            <button className="btn btn-sm btn-outline-danger"
                              title="Eliminar asignatura"
                              onClick={() => setModalConfirmar({ tipo: "asignatura", item: asig })}>
                              <i className="bi bi-trash" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ))
      )}

      {/* Modales */}
      {modalArea && (
        <ModalArea
          area={modalArea?._nuevo ? null : modalArea}
          onGuardar={guardarArea}
          onCerrar={() => setModalArea(null)}
          cargando={guardando}
          error={errorModal}
        />
      )}

      {modalAsig && (
        <ModalAsignatura
          asignatura={modalAsig.asignatura || null}
          areaNombre={modalAsig.areaNombre}
          onGuardar={guardarAsignatura}
          onCerrar={() => setModalAsig(null)}
          cargando={guardando}
          error={errorModal}
        />
      )}

      {modalDesemp && (
        <ModalDesempenios
          asignatura={modalDesemp}
          onCerrar={() => { setModalDesemp(null); cargarPlan(); }}
        />
      )}

      {modalConfirmar && (
        <ModalConfirmar
          titulo={modalConfirmar.tipo === "area" ? "Eliminar Área" : "Eliminar Asignatura"}
          mensaje={
            modalConfirmar.tipo === "area"
              ? <>¿Eliminar el área <strong>{modalConfirmar.item.nombre_area}</strong>?</>
              : <>¿Eliminar la asignatura <strong>{modalConfirmar.item.nombre_asignatura}</strong>?</>
          }
          detalle={
            modalConfirmar.tipo === "area"
              ? "Se eliminarán (soft delete) todas sus asignaturas y desempeños asociados."
              : "Se eliminarán (soft delete) todos sus desempeños asociados."
          }
          onConfirmar={confirmarEliminar}
          onCerrar={() => setModalConfirmar(null)}
          cargando={eliminando}
        />
      )}
    </div>
  );
}
