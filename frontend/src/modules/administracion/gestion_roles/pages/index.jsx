import { useEffect, useState, useCallback } from "react";
import "../estilos_propios.css";
import {
  listarRoles, crearRol, actualizarRol, eliminarRol,
} from "../service.api";
import ModalRol      from "../components/ModalRol";
import ModalEliminar from "../components/ModalEliminar";
import ModalPermisos from "../components/ModalPermisos";

const POR_PAGINA = 10;

export default function GestionRoles() {
  // ── Lista ─────────────────────────────────────────────────────────────────
  const [datos, setDatos]         = useState({ total: 0, pagina: 1, por_pagina: POR_PAGINA, datos: [] });
  const [busqueda, setBusqueda]   = useState("");
  const [pagina, setPagina]       = useState(1);
  const [cargandoLista, setCargandoLista] = useState(false);

  // ── Modales ───────────────────────────────────────────────────────────────
  const [modalRol,      setModalRol]      = useState(null);  // null | {} | {rol}
  const [modalEliminar, setModalEliminar] = useState(null);
  const [modalPermisos, setModalPermisos] = useState(null);
  const [guardando,  setGuardando]  = useState(false);
  const [eliminando, setEliminando] = useState(false);
  const [errorModal, setErrorModal] = useState("");

  // ── Cargar ────────────────────────────────────────────────────────────────
  const cargar = useCallback(async (p = pagina) => {
    setCargandoLista(true);
    try {
      const res = await listarRoles({ busqueda, pagina: p, por_pagina: POR_PAGINA });
      setDatos(res);
    } finally { setCargandoLista(false); }
  }, [busqueda, pagina]);

  useEffect(() => { cargar(pagina); }, [pagina]);

  const buscar = () => { setPagina(1); cargar(1); };
  const limpiar = () => {
    setBusqueda(""); setPagina(1);
    setTimeout(() => cargar(1), 0);
  };

  // ── CRUD ──────────────────────────────────────────────────────────────────
  const abrirNuevo  = () => { setErrorModal(""); setModalRol({ _nuevo: true }); };
  const abrirEditar = (rol) => { setErrorModal(""); setModalRol(rol); };

  const guardar = async (payload) => {
    setGuardando(true); setErrorModal("");
    try {
      if (modalRol?.id_rol) {
        await actualizarRol(modalRol.id_rol, payload);
      } else {
        await crearRol(payload);
      }
      setModalRol(null);
      cargar(pagina);
    } catch (e) {
      setErrorModal(e?.response?.data?.detail || "Error al guardar");
    } finally { setGuardando(false); }
  };

  const confirmarEliminar = async () => {
    setEliminando(true);
    try {
      await eliminarRol(modalEliminar.id_rol);
      setModalEliminar(null);
      const nuevaPag = datos.datos.length === 1 && pagina > 1 ? pagina - 1 : pagina;
      setPagina(nuevaPag); cargar(nuevaPag);
    } finally { setEliminando(false); }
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
            <i className="bi bi-shield-fill me-2" style={{ color: "#6b21a8" }} />
            Gestión de Roles
          </h5>
          <small className="text-muted">Roles del sistema y asignación de permisos</small>
        </div>
        <button className="btn btn-sm text-white" onClick={abrirNuevo}
          style={{ background: "#6b21a8", borderColor: "#6b21a8" }}>
          <i className="bi bi-shield-plus me-1" /> Nuevo Rol
        </button>
      </div>

      {/* Filtros */}
      <div className="gr-filtros">
        <div className="row g-2 align-items-end">
          <div className="col-md-6">
            <label className="form-label small mb-1">Búsqueda</label>
            <div className="input-group input-group-sm">
              <span className="input-group-text"><i className="bi bi-search" /></span>
              <input className="form-control"
                placeholder="Nombre o descripción del rol…"
                value={busqueda} onChange={(e) => setBusqueda(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && buscar()} />
            </div>
          </div>
          <div className="col-md-3 d-flex gap-2">
            <button className="btn btn-sm text-white" onClick={buscar}
              style={{ background: "#6b21a8", borderColor: "#6b21a8" }}>
              <i className="bi bi-funnel me-1" /> Filtrar
            </button>
            <button className="btn btn-sm btn-outline-secondary" onClick={limpiar}>
              <i className="bi bi-x-circle me-1" /> Limpiar
            </button>
          </div>
          <div className="col-md-3 text-end">
            <small className="text-muted">{datos.total} rol{datos.total !== 1 ? "es" : ""}</small>
          </div>
        </div>
      </div>

      {/* Tabla */}
      <div className="card gr-card">
        <div className="card-body p-0">
          {cargandoLista ? (
            <div className="text-center py-5">
              <span className="spinner-border" style={{ color: "#6b21a8" }} />
            </div>
          ) : datos.datos.length === 0 ? (
            <div className="text-center py-5 text-muted">
              <i className="bi bi-shield-slash" style={{ fontSize: "2rem" }} />
              <p className="mt-2 mb-0">No se encontraron roles</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover gr-table mb-0">
                <thead>
                  <tr>
                    <th style={{ width: 50 }}>#</th>
                    <th>Nombre del Rol</th>
                    <th>Descripción</th>
                    <th className="text-center">Funcionalidades</th>
                    <th className="text-center">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {datos.datos.map((r, idx) => (
                    <tr key={r.id_rol}>
                      <td className="text-muted small">
                        {(pagina - 1) * POR_PAGINA + idx + 1}
                      </td>
                      <td>
                        <i className="bi bi-shield me-1" style={{ color: "#6b21a8" }} />
                        <strong>{r.nombre_rol}</strong>
                      </td>
                      <td className="text-muted">
                        {r.descripcion || <span className="fst-italic">—</span>}
                      </td>
                      <td className="text-center">
                        <span className="badge-func">
                          {r.total_funcionalidades}
                        </span>
                      </td>
                      <td>
                        <div className="d-flex gap-1 justify-content-center">
                          {/* Editar */}
                          <button className="btn btn-sm btn-outline-secondary"
                            title="Editar rol" onClick={() => abrirEditar(r)}>
                            <i className="bi bi-pencil" />
                          </button>
                          {/* Permisos */}
                          <button className="btn btn-sm btn-outline-primary"
                            title="Gestionar permisos"
                            style={{ borderColor: "#6b21a8", color: "#6b21a8" }}
                            onClick={() => setModalPermisos(r)}>
                            <i className="bi bi-grid-1x2" />
                          </button>
                          {/* Eliminar */}
                          <button className="btn btn-sm btn-outline-danger"
                            title="Eliminar rol"
                            onClick={() => setModalEliminar(r)}>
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

        {/* Paginación */}
        {totalPags > 1 && (
          <div className="card-footer bg-white border-top-0 d-flex align-items-center justify-content-between py-2">
            <small className="text-muted">Página {pagina} de {totalPags}</small>
            <nav>
              <ul className="pagination gr-pagination mb-0">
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
      {modalRol && (
        <ModalRol
          rol={modalRol?._nuevo ? null : modalRol}
          onGuardar={guardar}
          onCerrar={() => setModalRol(null)}
          cargando={guardando}
          error={errorModal}
        />
      )}

      {modalEliminar && (
        <ModalEliminar
          rol={modalEliminar}
          onConfirmar={confirmarEliminar}
          onCerrar={() => setModalEliminar(null)}
          cargando={eliminando}
        />
      )}

      {modalPermisos && (
        <ModalPermisos
          rol={modalPermisos}
          onCerrar={() => { setModalPermisos(null); cargar(pagina); }}
        />
      )}
    </div>
  );
}
