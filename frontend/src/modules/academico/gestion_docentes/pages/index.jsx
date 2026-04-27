import { useEffect, useState, useCallback } from "react";
import "../estilos_propios.css";
import {
  listarPersonas, obtenerPersona,
  crearDocente, vincularDocente,
  actualizarDocente, desvincularDocente,
} from "../service.api";
import ModalDocente     from "../components/ModalDocente";
import ModalVincular    from "../components/ModalVincular";
import ModalDesvincular from "../components/ModalDesvincular";

const POR_PAGINA = 10;

export default function GestionDocentes() {
  // ── Lista ─────────────────────────────────────────────────────────────────
  const [datos, setDatos]           = useState({ total: 0, pagina: 1, por_pagina: POR_PAGINA, datos: [] });
  const [busqueda, setBusqueda]     = useState("");
  const [soloDocentes, setSoloDocentes] = useState(false);
  const [pagina, setPagina]         = useState(1);
  const [cargandoLista, setCargandoLista] = useState(false);

  // ── Modales ───────────────────────────────────────────────────────────────
  const [modalDocente,     setModalDocente]     = useState(null);
  const [modalVincular,    setModalVincular]    = useState(null);
  const [modalDesvincular, setModalDesvincular] = useState(null);
  const [guardando,    setGuardando]    = useState(false);
  const [desvinculando, setDesvinculando] = useState(false);
  const [errorModal,   setErrorModal]   = useState("");

  // ── Cargar ────────────────────────────────────────────────────────────────
  const cargar = useCallback(async (p = pagina) => {
    setCargandoLista(true);
    try {
      const params = { busqueda, pagina: p, por_pagina: POR_PAGINA };
      if (soloDocentes) params.solo_docentes = true;
      const res = await listarPersonas(params);
      setDatos(res);
    } finally {
      setCargandoLista(false);
    }
  }, [busqueda, soloDocentes, pagina]);

  useEffect(() => { cargar(pagina); }, [pagina]);

  const buscar = () => { setPagina(1); cargar(1); };
  const limpiar = () => {
    setBusqueda(""); setSoloDocentes(false); setPagina(1);
    setTimeout(() => cargar(1), 0);
  };

  // ── Abrir modales ─────────────────────────────────────────────────────────
  const abrirNuevo = () => { setErrorModal(""); setModalDocente({ _nuevo: true }); };

  const abrirEditar = async (id) => {
    setErrorModal("");
    try {
      const p = await obtenerPersona(id);
      setModalDocente(p);
    } catch { setErrorModal("Error al cargar persona"); }
  };

  // ── Guardar (crear o editar) ──────────────────────────────────────────────
  const guardar = async (payload) => {
    setGuardando(true); setErrorModal("");
    try {
      if (modalDocente?.id_persona) {
        await actualizarDocente(modalDocente.id_persona, payload);
      } else {
        await crearDocente(payload);
      }
      setModalDocente(null);
      cargar(pagina);
    } catch (e) {
      setErrorModal(e?.response?.data?.detail || "Error al guardar");
    } finally { setGuardando(false); }
  };

  // ── Vincular persona existente ────────────────────────────────────────────
  const guardarVinculo = async (payload) => {
    setGuardando(true); setErrorModal("");
    try {
      await vincularDocente(modalVincular.id_persona, payload);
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
      await desvincularDocente(modalDesvincular.id_persona);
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
            <i className="bi bi-mortarboard-fill me-2 text-success" />
            Gestión de Docentes
          </h5>
          <small className="text-muted">Personas registradas y vínculo docente</small>
        </div>
        <button className="btn btn-success btn-sm" onClick={abrirNuevo}>
          <i className="bi bi-person-plus me-1" /> Nuevo Docente
        </button>
      </div>

      {/* Filtros */}
      <div className="gd-filtros">
        <div className="row g-2 align-items-end">
          <div className="col-md-5">
            <label className="form-label small mb-1">Búsqueda</label>
            <div className="input-group input-group-sm">
              <span className="input-group-text"><i className="bi bi-search" /></span>
              <input className="form-control"
                placeholder="Nombre, documento, cargo, título…"
                value={busqueda} onChange={(e) => setBusqueda(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && buscar()} />
            </div>
          </div>
          <div className="col-md-3 d-flex align-items-center gap-2 pt-3">
            <div className="form-check form-switch mb-0">
              <input className="form-check-input" type="checkbox" id="soloDocentes"
                checked={soloDocentes} onChange={(e) => setSoloDocentes(e.target.checked)} />
              <label className="form-check-label small" htmlFor="soloDocentes">
                Solo docentes
              </label>
            </div>
          </div>
          <div className="col-md-2 d-flex gap-2">
            <button className="btn btn-success btn-sm" onClick={buscar}>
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
      <div className="card gd-card">
        <div className="card-body p-0">
          {cargandoLista ? (
            <div className="text-center py-5">
              <span className="spinner-border text-success" />
            </div>
          ) : datos.datos.length === 0 ? (
            <div className="text-center py-5 text-muted">
              <i className="bi bi-mortarboard" style={{ fontSize: "2rem" }} />
              <p className="mt-2 mb-0">No se encontraron registros</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover gd-table mb-0">
                <thead>
                  <tr>
                    <th>Documento</th>
                    <th>Nombres y Apellidos</th>
                    <th>Email / Teléfono</th>
                    <th>Título profesional</th>
                    <th>Cargo</th>
                    <th>F. Contratación</th>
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
                      <td>{p.ultimo_titulo_profesional || <span className="text-muted">—</span>}</td>
                      <td>{p.actual_cargo || <span className="text-muted">—</span>}</td>
                      <td>
                        {p.fecha_contratacion
                          ? new Date(p.fecha_contratacion).toLocaleDateString("es-CO")
                          : <span className="text-muted">—</span>}
                      </td>
                      <td>
                        {p.es_docente
                          ? <span className="badge-docente">Docente</span>
                          : <span className="badge-sin-vincular">Sin vínculo</span>}
                      </td>
                      <td>
                        <div className="d-flex gap-1 justify-content-center">
                          {/* Editar datos */}
                          <button className="btn btn-sm btn-outline-success"
                            title="Editar" onClick={() => abrirEditar(p.id_persona)}>
                            <i className="bi bi-pencil" />
                          </button>

                          {/* Vincular o desvincular */}
                          {p.es_docente ? (
                            <button className="btn btn-sm btn-outline-warning"
                              title="Desvincular docente"
                              onClick={() => setModalDesvincular(p)}>
                              <i className="bi bi-x-circle" />
                            </button>
                          ) : (
                            <button className="btn btn-sm btn-outline-primary"
                              title="Vincular como docente"
                              onClick={() => { setErrorModal(""); setModalVincular(p); }}>
                              <i className="bi bi-mortarboard" />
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
              <ul className="pagination gd-pagination mb-0">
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
      {modalDocente && (
        <ModalDocente
          persona={modalDocente?._nuevo ? null : modalDocente}
          onGuardar={guardar}
          onCerrar={() => setModalDocente(null)}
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
