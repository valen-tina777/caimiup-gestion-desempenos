import { useEffect, useState, useCallback } from "react";
import "../estilos_propios.css";
import {
  listarPersonas, obtenerPersona,
  crearEstudiante, vincularEstudiante,
  actualizarEstudiante, desvincularEstudiante,
} from "../service.api";
import ModalEstudiante  from "../components/ModalEstudiante";
import ModalVincular    from "../components/ModalVincular";
import ModalDesvincular from "../components/ModalDesvincular";

const POR_PAGINA = 10;

export default function GestionEstudiantes() {
  // ── Lista ─────────────────────────────────────────────────────────────────
  const [datos, setDatos]               = useState({ total: 0, pagina: 1, por_pagina: POR_PAGINA, datos: [] });
  const [busqueda, setBusqueda]         = useState("");
  const [soloEstudiantes, setSoloEstudiantes] = useState(false);
  const [pagina, setPagina]             = useState(1);
  const [cargandoLista, setCargandoLista] = useState(false);

  // ── Modales ───────────────────────────────────────────────────────────────
  const [modalEstudiante,  setModalEstudiante]  = useState(null);
  const [modalVincular,    setModalVincular]    = useState(null);
  const [modalDesvincular, setModalDesvincular] = useState(null);
  const [guardando,     setGuardando]     = useState(false);
  const [desvinculando, setDesvinculando] = useState(false);
  const [errorModal,    setErrorModal]    = useState("");

  // ── Cargar ────────────────────────────────────────────────────────────────
  const cargar = useCallback(async (p = pagina) => {
    setCargandoLista(true);
    try {
      const params = { busqueda, pagina: p, por_pagina: POR_PAGINA };
      if (soloEstudiantes) params.solo_estudiantes = true;
      const res = await listarPersonas(params);
      setDatos(res);
    } finally {
      setCargandoLista(false);
    }
  }, [busqueda, soloEstudiantes, pagina]);

  useEffect(() => { cargar(pagina); }, [pagina]);

  const buscar = () => { setPagina(1); cargar(1); };
  const limpiar = () => {
    setBusqueda(""); setSoloEstudiantes(false); setPagina(1);
    setTimeout(() => cargar(1), 0);
  };

  // ── Abrir modales ─────────────────────────────────────────────────────────
  const abrirNuevo = () => { setErrorModal(""); setModalEstudiante({ _nuevo: true }); };

  const abrirEditar = async (id) => {
    setErrorModal("");
    try {
      const p = await obtenerPersona(id);
      setModalEstudiante(p);
    } catch { setErrorModal("Error al cargar persona"); }
  };

  // ── Guardar ───────────────────────────────────────────────────────────────
  const guardar = async (payload) => {
    setGuardando(true); setErrorModal("");
    try {
      if (modalEstudiante?.id_persona) {
        await actualizarEstudiante(modalEstudiante.id_persona, payload);
      } else {
        await crearEstudiante(payload);
      }
      setModalEstudiante(null);
      cargar(pagina);
    } catch (e) {
      setErrorModal(e?.response?.data?.detail || "Error al guardar");
    } finally { setGuardando(false); }
  };

  // ── Vincular ──────────────────────────────────────────────────────────────
  const guardarVinculo = async (payload) => {
    setGuardando(true); setErrorModal("");
    try {
      await vincularEstudiante(modalVincular.id_persona, payload);
      setModalVincular(null);
      cargar(pagina);
    } catch (e) {
      setErrorModal(e?.response?.data?.detail || "Error al vincular");
    } finally { setGuardando(false); }
  };

  // ── Desvincular ───────────────────────────────────────────────────────────
  const confirmarDesvincular = async () => {
    setDesvinculando(true);
    try {
      await desvincularEstudiante(modalDesvincular.id_persona);
      setModalDesvincular(null);
      cargar(pagina);
    } finally { setDesvinculando(false); }
  };

  // ── Paginación ────────────────────────────────────────────────────────────
  const totalPags = Math.ceil(datos.total / POR_PAGINA) || 1;
  const paginasVisibles = () => {
    const rango = [], delta = 2;
    for (let i = Math.max(1, pagina - delta); i <= Math.min(totalPags, pagina + delta); i++)
      rango.push(i);
    return rango;
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="container-fluid py-3">

      {/* Cabecera */}
      <div className="d-flex align-items-center justify-content-between mb-3">
        <div>
          <h5 className="mb-0 fw-bold">
            <i className="bi bi-book-fill me-2" style={{ color: "#1e40af" }} />
            Gestión de Estudiantes
          </h5>
          <small className="text-muted">Personas registradas y vínculo estudiantil</small>
        </div>
        <button className="btn btn-sm" onClick={abrirNuevo}
          style={{ background: "#1e40af", color: "#fff", borderColor: "#1e40af" }}>
          <i className="bi bi-person-plus me-1" /> Nuevo Estudiante
        </button>
      </div>

      {/* Filtros */}
      <div className="ge-filtros">
        <div className="row g-2 align-items-end">
          <div className="col-md-5">
            <label className="form-label small mb-1">Búsqueda</label>
            <div className="input-group input-group-sm">
              <span className="input-group-text"><i className="bi bi-search" /></span>
              <input className="form-control"
                placeholder="Nombre, documento, email…"
                value={busqueda} onChange={(e) => setBusqueda(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && buscar()} />
            </div>
          </div>
          <div className="col-md-3 d-flex align-items-center gap-2 pt-3">
            <div className="form-check form-switch mb-0">
              <input className="form-check-input" type="checkbox" id="soloEst"
                checked={soloEstudiantes} onChange={(e) => setSoloEstudiantes(e.target.checked)} />
              <label className="form-check-label small" htmlFor="soloEst">
                Solo estudiantes
              </label>
            </div>
          </div>
          <div className="col-md-2 d-flex gap-2">
            <button className="btn btn-sm" onClick={buscar}
              style={{ background: "#1e40af", color: "#fff", borderColor: "#1e40af" }}>
              <i className="bi bi-funnel me-1" /> Filtrar
            </button>
            <button className="btn btn-outline-secondary btn-sm" onClick={limpiar}>
              <i className="bi bi-x-circle me-1" /> Limpiar
            </button>
          </div>
          <div className="col-md-2 text-end">
            <small className="text-muted">{datos.total} resultado{datos.total !== 1 ? "s" : ""}</small>
          </div>
        </div>
      </div>

      {/* Tabla */}
      <div className="card ge-card">
        <div className="card-body p-0">
          {cargandoLista ? (
            <div className="text-center py-5">
              <span className="spinner-border" style={{ color: "#1e40af" }} />
            </div>
          ) : datos.datos.length === 0 ? (
            <div className="text-center py-5 text-muted">
              <i className="bi bi-book" style={{ fontSize: "2rem" }} />
              <p className="mt-2 mb-0">No se encontraron registros</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover ge-table mb-0">
                <thead>
                  <tr>
                    <th>Documento</th>
                    <th>Nombres y Apellidos</th>
                    <th>Email / Teléfono</th>
                    <th>F. Ingreso</th>
                    <th>Condiciones</th>
                    <th>Estado</th>
                    <th className="text-center">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {datos.datos.map((p) => (
                    <tr key={p.id_persona}>
                      <td>
                        <span className="text-muted small">{p.tipo_documento_identidad} </span>
                        <strong>{p.numero_documento_identidad}</strong>
                      </td>
                      <td>{p.nombres} {p.apellidos}</td>
                      <td>
                        <div>{p.email || <span className="text-muted">—</span>}</div>
                        <small className="text-muted">{p.telefono}</small>
                      </td>
                      <td>
                        {p.fecha_ingreso
                          ? new Date(p.fecha_ingreso).toLocaleDateString("es-CO")
                          : <span className="text-muted">—</span>}
                      </td>
                      <td>
                        <div className="d-flex flex-wrap gap-1">
                          {p.apoyo_pedagogico_adicional && (
                            <span className="badge-apoyo" title={p.tipo_apoyo_pedagogico}>
                              <i className="bi bi-lightbulb me-1" />Apoyo
                            </span>
                          )}
                          {p.discapacidad && p.tipo_discapacidad && p.tipo_discapacidad !== "Ninguna" && (
                            <span className="badge-discapacidad" title={p.tipo_discapacidad}>
                              <i className="bi bi-accessibility me-1" />{p.tipo_discapacidad}
                            </span>
                          )}
                          {p.alergias && (
                            <span className="badge-apoyo" title={p.alergias}>
                              <i className="bi bi-exclamation-circle me-1" />Alergia
                            </span>
                          )}
                          {!p.apoyo_pedagogico_adicional && !p.discapacidad && !p.alergias && (
                            <span className="text-muted small">—</span>
                          )}
                        </div>
                      </td>
                      <td>
                        {p.es_estudiante
                          ? <span className="badge-estudiante">Estudiante</span>
                          : <span className="badge-sin-vincular">Sin vínculo</span>}
                      </td>
                      <td>
                        <div className="d-flex gap-1 justify-content-center">
                          <button className="btn btn-sm btn-outline-primary"
                            title="Editar" onClick={() => abrirEditar(p.id_persona)}>
                            <i className="bi bi-pencil" />
                          </button>
                          {p.es_estudiante ? (
                            <button className="btn btn-sm btn-outline-warning"
                              title="Desvincular estudiante"
                              onClick={() => setModalDesvincular(p)}>
                              <i className="bi bi-x-circle" />
                            </button>
                          ) : (
                            <button className="btn btn-sm btn-outline-primary"
                              title="Vincular como estudiante"
                              style={{ borderColor: "#1e40af", color: "#1e40af" }}
                              onClick={() => { setErrorModal(""); setModalVincular(p); }}>
                              <i className="bi bi-book" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Paginación */}
        {totalPags > 1 && (
          <div className="card-footer bg-white border-top-0 d-flex align-items-center justify-content-between py-2">
            <small className="text-muted">Página {pagina} de {totalPags}</small>
            <nav>
              <ul className="pagination ge-pagination mb-0">
                <li className={`page-item ${pagina === 1 ? "disabled" : ""}`}>
                  <button className="page-link" onClick={() => setPagina(1)}>
                    <i className="bi bi-chevron-double-left" />
                  </button>
                </li>
                <li className={`page-item ${pagina === 1 ? "disabled" : ""}`}>
                  <button className="page-link" onClick={() => setPagina(pagina - 1)}>
                    <i className="bi bi-chevron-left" />
                  </button>
                </li>
                {paginasVisibles().map((p) => (
                  <li key={p} className={`page-item ${p === pagina ? "active" : ""}`}>
                    <button className="page-link" onClick={() => setPagina(p)}>{p}</button>
                  </li>
                ))}
                <li className={`page-item ${pagina === totalPags ? "disabled" : ""}`}>
                  <button className="page-link" onClick={() => setPagina(pagina + 1)}>
                    <i className="bi bi-chevron-right" />
                  </button>
                </li>
                <li className={`page-item ${pagina === totalPags ? "disabled" : ""}`}>
                  <button className="page-link" onClick={() => setPagina(totalPags)}>
                    <i className="bi bi-chevron-double-right" />
                  </button>
                </li>
              </ul>
            </nav>
          </div>
        )}
      </div>

      {/* Modales */}
      {modalEstudiante && (
        <ModalEstudiante
          persona={modalEstudiante?._nuevo ? null : modalEstudiante}
          onGuardar={guardar}
          onCerrar={() => setModalEstudiante(null)}
          cargando={guardando}
          error={errorModal}
        />
      )}
      {modalVincular && (
        <ModalVincular
          persona={modalVincular}
          onGuardar={guardarVinculo}
          onCerrar={() => setModalVincular(null)}
          cargando={guardando}
          error={errorModal}
        />
      )}
      {modalDesvincular && (
        <ModalDesvincular
          persona={modalDesvincular}
          onConfirmar={confirmarDesvincular}
          onCerrar={() => setModalDesvincular(null)}
          cargando={desvinculando}
        />
      )}
    </div>
  );
}
