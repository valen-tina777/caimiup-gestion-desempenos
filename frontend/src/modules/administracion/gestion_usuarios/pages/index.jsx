import { useEffect, useState, useCallback } from "react";
import "../estilos_propios.css";
import {
  listarUsuarios,
  crearUsuario,
  actualizarUsuario,
  eliminarUsuario,
  obtenerUsuario,
} from "../service.api";
import ModalUsuario from "../components/ModalUsuario";
import ModalRoles from "../components/ModalRoles";
import ModalEliminar from "../components/ModalEliminar";

const POR_PAGINA = 10;

export default function GestionUsuarios() {
  // ── Estado de la lista ──────────────────────────────────────────────────────
  const [datos, setDatos] = useState({ total: 0, pagina: 1, por_pagina: POR_PAGINA, datos: [] });
  const [busqueda, setBusqueda] = useState("");
  const [estado, setEstado] = useState("");
  const [pagina, setPagina] = useState(1);
  const [cargandoLista, setCargandoLista] = useState(false);

  // ── Modales ─────────────────────────────────────────────────────────────────
  const [modalUsuario, setModalUsuario] = useState(null);   // null | {} | {usuario}
  const [modalRoles, setModalRoles] = useState(null);        // null | usuario
  const [modalEliminar, setModalEliminar] = useState(null);  // null | usuario
  const [guardando, setGuardando] = useState(false);
  const [eliminando, setEliminando] = useState(false);
  const [errorModal, setErrorModal] = useState("");

  // ── Cargar lista ─────────────────────────────────────────────────────────────
  const cargar = useCallback(async (p = pagina) => {
    setCargandoLista(true);
    try {
      const res = await listarUsuarios({ busqueda, estado, pagina: p, por_pagina: POR_PAGINA });
      setDatos(res);
    } catch {
      // silencioso
    } finally {
      setCargandoLista(false);
    }
  }, [busqueda, estado, pagina]);

  useEffect(() => {
    cargar(pagina);
  }, [pagina]);

  const buscar = () => {
    setPagina(1);
    cargar(1);
  };

  const limpiarFiltros = () => {
    setBusqueda("");
    setEstado("");
    setPagina(1);
    setTimeout(() => cargar(1), 0);
  };

  // ── CRUD ─────────────────────────────────────────────────────────────────────
  const abrirNuevo = () => {
    setErrorModal("");
    setModalUsuario({ nuevo: true });
  };

  const abrirEditar = async (id) => {
    setErrorModal("");
    try {
      const u = await obtenerUsuario(id);
      setModalUsuario(u);
    } catch {
      setErrorModal("Error al cargar usuario");
    }
  };

  const guardar = async (payload) => {
    setGuardando(true);
    setErrorModal("");
    try {
      if (modalUsuario?.id_persona) {
        await actualizarUsuario(modalUsuario.id_persona, payload);
      } else {
        await crearUsuario(payload);
      }
      setModalUsuario(null);
      cargar(pagina);
    } catch (e) {
      setErrorModal(e?.response?.data?.detail || "Error al guardar");
    } finally {
      setGuardando(false);
    }
  };

  const confirmarEliminar = async () => {
    setEliminando(true);
    try {
      await eliminarUsuario(modalEliminar.id_persona);
      setModalEliminar(null);
      const nuevaPag = datos.datos.length === 1 && pagina > 1 ? pagina - 1 : pagina;
      setPagina(nuevaPag);
      cargar(nuevaPag);
    } catch {
      // silencioso
    } finally {
      setEliminando(false);
    }
  };

  // ── Paginación ────────────────────────────────────────────────────────────────
  const totalPags = Math.ceil(datos.total / POR_PAGINA) || 1;

  const paginasVisibles = () => {
    const rango = [];
    const delta = 2;
    for (let i = Math.max(1, pagina - delta); i <= Math.min(totalPags, pagina + delta); i++) {
      rango.push(i);
    }
    return rango;
  };

  // ── Render ────────────────────────────────────────────────────────────────────
  return (
    <div className="container-fluid py-3">
      {/* Cabecera */}
      <div className="d-flex align-items-center justify-content-between mb-3">
        <div>
          <h5 className="mb-0 fw-bold">
            <i className="bi bi-people-fill text-primary me-2" />
            Gestión de Usuarios
          </h5>
          <small className="text-muted">Administración de personas y acceso al sistema</small>
        </div>
        <button className="btn btn-primary btn-sm" onClick={abrirNuevo}>
          <i className="bi bi-person-plus me-1" /> Nuevo Usuario
        </button>
      </div>

      {/* Filtros */}
      <div className="gu-filtros">
        <div className="row g-2 align-items-end">
          <div className="col-md-5">
            <label className="form-label small mb-1">Búsqueda</label>
            <div className="input-group input-group-sm">
              <span className="input-group-text">
                <i className="bi bi-search" />
              </span>
              <input
                className="form-control"
                placeholder="Nombre, documento, login, email…"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && buscar()}
              />
            </div>
          </div>
          <div className="col-md-2">
            <label className="form-label small mb-1">Estado</label>
            <select
              className="form-select form-select-sm"
              value={estado}
              onChange={(e) => setEstado(e.target.value)}
            >
              <option value="">Todos</option>
              <option>Activo</option>
              <option>Inactivo</option>
            </select>
          </div>
          <div className="col-md-3 d-flex gap-2">
            <button className="btn btn-primary btn-sm" onClick={buscar}>
              <i className="bi bi-funnel me-1" /> Filtrar
            </button>
            <button className="btn btn-outline-secondary btn-sm" onClick={limpiarFiltros}>
              <i className="bi bi-x-circle me-1" /> Limpiar
            </button>
          </div>
          <div className="col-md-2 text-end">
            <small className="text-muted">
              {datos.total} resultado{datos.total !== 1 ? "s" : ""}
            </small>
          </div>
        </div>
      </div>

      {/* Tabla */}
      <div className="card gu-card">
        <div className="card-body p-0">
          {cargandoLista ? (
            <div className="text-center py-5">
              <span className="spinner-border text-primary" />
            </div>
          ) : datos.datos.length === 0 ? (
            <div className="text-center py-5 text-muted">
              <i className="bi bi-person-slash" style={{ fontSize: "2rem" }} />
              <p className="mt-2 mb-0">No se encontraron usuarios</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover gu-table mb-0">
                <thead>
                  <tr>
                    <th>Documento</th>
                    <th>Nombres y Apellidos</th>
                    <th>Login</th>
                    <th>Email / Teléfono</th>
                    <th>Estado</th>
                    <th>Roles</th>
                    <th className="text-center">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {datos.datos.map((u) => (
                    <tr key={u.id_persona}>
                      <td>
                        <span className="text-muted small">{u.tipo_documento_identidad || "CC"} </span>
                        <strong>{u.numero_documento_identidad}</strong>
                      </td>
                      <td>
                        {u.nombres} {u.apellidos}
                      </td>
                      <td>
                        <code className="small">{u.login}</code>
                      </td>
                      <td>
                        <div>{u.email || <span className="text-muted">—</span>}</div>
                        <small className="text-muted">{u.telefono}</small>
                      </td>
                      <td>
                        <span
                          className={`badge fw-normal small ${
                            u.estado === "Activo" ? "badge-activo" : "badge-inactivo"
                          }`}
                        >
                          {u.estado}
                        </span>
                      </td>
                      <td style={{ maxWidth: 200 }}>
                        <div className="d-flex flex-wrap gap-1">
                          {u.roles?.length === 0 && (
                            <span className="text-muted small fst-italic">Sin roles</span>
                          )}
                          {u.roles?.map((r) => (
                            <span key={r.id_rol} className="rol-badge">
                              {r.nombre_rol}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td>
                        <div className="d-flex gap-1 justify-content-center">
                          <button
                            className="btn btn-sm btn-outline-primary"
                            title="Editar"
                            onClick={() => abrirEditar(u.id_persona)}
                          >
                            <i className="bi bi-pencil" />
                          </button>
                          <button
                            className="btn btn-sm btn-outline-success"
                            title="Gestionar roles"
                            onClick={() => setModalRoles(u)}
                          >
                            <i className="bi bi-shield-check" />
                          </button>
                          <button
                            className="btn btn-sm btn-outline-danger"
                            title="Eliminar"
                            onClick={() => setModalEliminar(u)}
                          >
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
            <small className="text-muted">
              Página {pagina} de {totalPags}
            </small>
            <nav>
              <ul className="pagination gu-pagination mb-0">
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
                    <button className="page-link" onClick={() => setPagina(p)}>
                      {p}
                    </button>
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
      {modalUsuario && (
        <ModalUsuario
          usuario={modalUsuario?.nuevo ? null : modalUsuario}
          onGuardar={guardar}
          onCerrar={() => setModalUsuario(null)}
          cargando={guardando}
          error={errorModal}
        />
      )}

      {modalRoles && (
        <ModalRoles
          usuario={modalRoles}
          onCerrar={() => {
            setModalRoles(null);
            cargar(pagina);
          }}
        />
      )}

      {modalEliminar && (
        <ModalEliminar
          usuario={modalEliminar}
          onConfirmar={confirmarEliminar}
          onCerrar={() => setModalEliminar(null)}
          cargando={eliminando}
        />
      )}
    </div>
  );
}
