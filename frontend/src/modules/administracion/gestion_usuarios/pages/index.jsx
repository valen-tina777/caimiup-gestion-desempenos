import { useEffect, useState, useCallback } from "react";
import "../estilos_propios.css";
import {
  listarPersonas, obtenerPersona,
  crearPersona, crearPersonaYUsuario, crearAcceso,
  actualizarPersona, eliminarAcceso   
} from "../service.api";
import ModalPersona  from "../components/ModalPersona";
import ModalAcceso   from "../components/ModalAcceso";
import ModalRoles    from "../components/ModalRoles";
import ModalEliminar from "../components/ModalEliminar";

const POR_PAGINA = 10;

export default function GestionUsuarios() {
  // ── Lista ─────────────────────────────────────────────────────────────────
  const [datos, setDatos]         = useState({ total: 0, pagina: 1, por_pagina: POR_PAGINA, datos: [] });
  const [busqueda, setBusqueda]   = useState("");
  const [estado, setEstado]       = useState("");
  const [pagina, setPagina]       = useState(1);
  const [cargandoLista, setCargandoLista] = useState(false);

  // ── Modales ───────────────────────────────────────────────────────────────
  const [modalPersona,  setModalPersona]  = useState(null);
  const [modalAcceso,   setModalAcceso]   = useState(null);
  const [modalRoles,    setModalRoles]    = useState(null);
  const [modalEliminar, setModalEliminar] = useState(null);
  const [guardando,  setGuardando]  = useState(false);
  const [eliminando, setEliminando] = useState(false);
  const [errorModal, setErrorModal] = useState("");

  // ── Cargar ────────────────────────────────────────────────────────────────
  const cargar = useCallback(async (p = pagina) => {
    setCargandoLista(true);
    try {
      const res = await listarPersonas({ busqueda, estado, pagina: p, por_pagina: POR_PAGINA });
      setDatos(res);
    } finally {
      setCargandoLista(false);
    }
  }, [busqueda, estado, pagina]);

  useEffect(() => { cargar(pagina); }, [pagina]);

  const buscar = () => { setPagina(1); cargar(1); };
  const limpiar = () => {
    setBusqueda(""); setEstado(""); setPagina(1);
    setTimeout(() => cargar(1), 0);
  };

  // ── Abrir modales ─────────────────────────────────────────────────────────
  const abrirNuevo = () => { setErrorModal(""); setModalPersona({ _nuevo: true }); };

  const abrirEditar = async (id) => {
    setErrorModal("");
    try {
      const p = await obtenerPersona(id);
      setModalPersona(p);
    } catch { setErrorModal("Error al cargar persona"); }
  };

  // ── Guardar persona (crear o editar) ──────────────────────────────────────
  const guardarPersona = async (payload, tieneAcceso) => {
    setGuardando(true); setErrorModal("");
    try {
      if (modalPersona?.id_persona) {
        // Edición
        await actualizarPersona(modalPersona.id_persona, payload);
      } else {
        // Creación
        if (tieneAcceso) {
          await crearPersonaYUsuario(payload);
        } else {
          await crearPersona(payload);
        }
      }
      setModalPersona(null);
      cargar(pagina);
    } catch (e) {
      setErrorModal(e?.response?.data?.detail || "Error al guardar");
    } finally {
      setGuardando(false);
    }
  };

  // ── Crear acceso para persona existente ───────────────────────────────────
  const guardarAcceso = async (payload) => {
    setGuardando(true); setErrorModal("");
    try {
      await crearAcceso(modalAcceso.id_persona, payload);
      setModalAcceso(null);
      cargar(pagina);
    } catch (e) {
      setErrorModal(e?.response?.data?.detail || "Error al crear acceso");
    } finally {
      setGuardando(false);
    }
  };

  // ── Eliminar ──────────────────────────────────────────────────────────────
  const confirmarEliminar = async () => {
    setEliminando(true);
    try {
      await eliminarAcceso(modalEliminar.id_persona);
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
            <i className="bi bi-people-fill text-primary me-2" />
            Gestión de Usuarios
          </h5>
          <small className="text-muted">Personas registradas y acceso al sistema</small>
        </div>
        <button className="btn btn-primary btn-sm" onClick={abrirNuevo}>
          <i className="bi bi-person-plus me-1" /> Nueva Persona
        </button>
      </div>

      {/* Filtros */}
      <div className="gu-filtros">
        <div className="row g-2 align-items-end">
          <div className="col-md-5">
            <label className="form-label small mb-1">Búsqueda</label>
            <div className="input-group input-group-sm">
              <span className="input-group-text"><i className="bi bi-search" /></span>
              <input className="form-control"
                placeholder="Nombre, documento, login, email…"
                value={busqueda} onChange={(e) => setBusqueda(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && buscar()} />
            </div>
          </div>
          <div className="col-md-2">
            <label className="form-label small mb-1">Estado acceso</label>
            <select className="form-select form-select-sm"
              value={estado} onChange={(e) => setEstado(e.target.value)}>
              <option value="">Todos</option>
              <option value="Activo">Activo</option>
              <option value="Inactivo">Inactivo</option>
              <option value="SinAcceso">Sin acceso</option>
            </select>
          </div>
          <div className="col-md-3 d-flex gap-2">
            <button className="btn btn-primary btn-sm" onClick={buscar}>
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
      <div className="card gu-card">
        <div className="card-body p-0">
          {cargandoLista ? (
            <div className="text-center py-5">
              <span className="spinner-border text-primary" />
            </div>
          ) : datos.datos.length === 0 ? (
            <div className="text-center py-5 text-muted">
              <i className="bi bi-person-slash" style={{ fontSize: "2rem" }} />
              <p className="mt-2 mb-0">No se encontraron personas</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover gu-table mb-0">
                <thead>
                  <tr>
                    <th>Documento</th>
                    <th>Nombres y Apellidos</th>
                    <th>Email / Teléfono</th>
                    <th>Login</th>
                    <th>Acceso</th>
                    <th>Roles</th>
                    <th className="text-center">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {datos.datos.map((p) => {
                    const tieneAcceso = Boolean(p.login);
                    return (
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
                          {tieneAcceso
                            ? <code className="small">{p.login}</code>
                            : <span className="text-muted fst-italic small">—</span>}
                        </td>
                        <td>
                          {tieneAcceso ? (
                            <span className={`badge fw-normal small ${p.estado === "Activo" ? "badge-activo" : "badge-inactivo"}`}>
                              {p.estado}
                            </span>
                          ) : (
                            <span className="badge fw-normal small" style={{ background: "#f3f4f6", color: "#6b7280" }}>
                              Sin acceso
                            </span>
                          )}
                        </td>
                        <td style={{ maxWidth: 180 }}>
                          <div className="d-flex flex-wrap gap-1">
                            {(!p.roles || p.roles.length === 0)
                              ? <span className="text-muted small fst-italic">—</span>
                              : p.roles.map((r) => (
                                  <span key={r.id_rol} className="rol-badge">{r.nombre_rol}</span>
                                ))
                            }
                          </div>
                        </td>
                        <td>
                          <div className="d-flex gap-1 justify-content-center">
                            {/* Editar datos personales */}
                            <button className="btn btn-sm btn-outline-primary"
                              title="Editar" onClick={() => abrirEditar(p.id_persona)}>
                              <i className="bi bi-pencil" />
                            </button>

                            {/* Crear acceso o gestionar roles */}
                            {tieneAcceso ? (
                              <button className="btn btn-sm btn-outline-success"
                                title="Gestionar roles" onClick={() => setModalRoles(p)}>
                                <i className="bi bi-shield-check" />
                              </button>
                            ) : (
                              <button className="btn btn-sm btn-outline-warning"
                                title="Crear acceso al sistema"
                                onClick={() => { setErrorModal(""); setModalAcceso(p); }}>
                                <i className="bi bi-key" />
                              </button>
                            )}

                            {/* Eliminar */}
                            <button className="btn btn-sm btn-outline-danger"
                              title="Eliminar" onClick={() => setModalEliminar(p)}>
                              <i className="bi bi-trash" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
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
      {modalPersona && (
        <ModalPersona
          persona={modalPersona?._nuevo ? null : modalPersona}
          onGuardar={guardarPersona}
          onCerrar={() => setModalPersona(null)}
          cargando={guardando}
          error={errorModal}
        />
      )}

      {modalAcceso && (
        <ModalAcceso
          persona={modalAcceso}
          onGuardar={guardarAcceso}
          onCerrar={() => setModalAcceso(null)}
          cargando={guardando}
          error={errorModal}
        />
      )}

      {modalRoles && (
        <ModalRoles
          usuario={modalRoles}
          onCerrar={() => { setModalRoles(null); cargar(pagina); }}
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
