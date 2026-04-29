import { useEffect, useState, useCallback } from "react";
import "../estilos_propios.css";
import { listarAnios, crearAnio, actualizarAnio, eliminarAnio, activarAnio } from "../service.api";
import ModalAnio     from "../components/ModalAnio";
import ModalConfirmar from "../components/ModalConfirmar";
import TabPeriodos   from "../components/TabPeriodos";
import TabDocentes   from "../components/TabDocentes";

const POR_PAGINA = 5;

export default function AnioEscolar() {
  const [datos,    setDatos]    = useState({ total:0, pagina:1, por_pagina:POR_PAGINA, datos:[] });
  const [busqueda, setBusqueda] = useState("");
  const [pagina,   setPagina]   = useState(1);
  const [cargando, setCargando] = useState(false);

  // Año seleccionado para el bloque inferior
  const [anioSel,  setAnioSel]  = useState(null);
  const [tabActiva, setTabActiva] = useState("periodos");

  // Modales
  const [modalAnio,  setModalAnio]  = useState(null);
  const [modalDel,   setModalDel]   = useState(null);
  const [guardando,  setGuardando]  = useState(false);
  const [eliminando, setEliminando] = useState(false);
  const [errorModal, setErrorModal] = useState("");

  const cargar = useCallback(async (p = pagina) => {
    setCargando(true);
    try { setDatos(await listarAnios({ busqueda, pagina: p, por_pagina: POR_PAGINA })); }
    finally { setCargando(false); }
  }, [busqueda, pagina]);

  useEffect(() => { cargar(pagina); }, [pagina]);

  const buscar = () => { setPagina(1); cargar(1); };
  const limpiar = () => { setBusqueda(""); setPagina(1); setTimeout(() => cargar(1), 0); };

  const guardar = async (payload) => {
    setGuardando(true); setErrorModal("");
    try {
      if (modalAnio?.id_anio_escolar) await actualizarAnio(modalAnio.id_anio_escolar, payload);
      else await crearAnio(payload);
      setModalAnio(null); cargar(pagina);
    } catch (e) { setErrorModal(e?.response?.data?.detail || "Error al guardar"); }
    finally { setGuardando(false); }
  };

  const confirmarEliminar = async () => {
    setEliminando(true);
    try {
      await eliminarAnio(modalDel.id_anio_escolar);
      if (anioSel?.id_anio_escolar === modalDel.id_anio_escolar) setAnioSel(null);
      setModalDel(null);
      const np = datos.datos.length === 1 && pagina > 1 ? pagina - 1 : pagina;
      setPagina(np); cargar(np);
    } finally { setEliminando(false); }
  };

  const handleActivar = async (a) => {
    await activarAnio(a.id_anio_escolar);
    cargar(pagina);
  };

  const seleccionar = (a) => {
    if (a.estado_anio === "Cerrado") return;
    setAnioSel(prev => prev?.id_anio_escolar === a.id_anio_escolar ? null : a);
    setTabActiva("periodos");
  };

  // Paginación
  const totalPags = Math.ceil(datos.total / POR_PAGINA) || 1;
  const paginasVisibles = () => {
    const r = [], d = 2;
    for (let i = Math.max(1, pagina-d); i <= Math.min(totalPags, pagina+d); i++) r.push(i);
    return r;
  };

  const badgeEstado = (e) => {
    if (e === "Activo")   return <span className="badge-activo-ae">Activo</span>;
    if (e === "Cerrado")  return <span className="badge-cerrado">Cerrado</span>;
    return <span className="badge-planeado">Planeado</span>;
  };

  const fmt = d => d ? new Date(d).toLocaleDateString("es-CO") : "—";

  return (
    <div className="container-fluid py-3">

      {/* Cabecera */}
      <div className="d-flex align-items-center justify-content-between mb-3">
        <div>
          <h5 className="mb-0 fw-bold">
            <i className="bi bi-calendar-range-fill me-2" style={{color:"#059669"}}/>
            Año Escolar
          </h5>
          <small className="text-muted">Planificación de años, períodos y docentes</small>
        </div>
        <button className="btn btn-sm text-white" style={{background:"#059669",borderColor:"#059669"}}
          onClick={() => { setErrorModal(""); setModalAnio({ _nuevo:true }); }}>
          <i className="bi bi-calendar-plus me-1"/>Nuevo Año
        </button>
      </div>

      {/* Filtros */}
      <div className="ae-filtros">
        <div className="row g-2 align-items-end">
          <div className="col-md-6">
            <label className="form-label small mb-1">Búsqueda</label>
            <div className="input-group input-group-sm">
              <span className="input-group-text"><i className="bi bi-search"/></span>
              <input className="form-control" placeholder="Nombre o estado…"
                value={busqueda} onChange={e => setBusqueda(e.target.value)}
                onKeyDown={e => e.key === "Enter" && buscar()}/>
            </div>
          </div>
          <div className="col-md-3 d-flex gap-2">
            <button className="btn btn-sm text-white" style={{background:"#059669",borderColor:"#059669"}} onClick={buscar}>
              <i className="bi bi-funnel me-1"/>Filtrar
            </button>
            <button className="btn btn-sm btn-outline-secondary" onClick={limpiar}>
              <i className="bi bi-x-circle me-1"/>Limpiar
            </button>
          </div>
          <div className="col-md-3 text-end">
            <small className="text-muted">{datos.total} año{datos.total !== 1 ? "s" : ""}</small>
          </div>
        </div>
      </div>

      {/* Tabla años */}
      <div className="card ae-card">
        <div className="card-body p-0">
          {cargando ? (
            <div className="text-center py-4"><span className="spinner-border" style={{color:"#059669"}}/></div>
          ) : datos.datos.length === 0 ? (
            <div className="text-center py-4 text-muted">
              <i className="bi bi-calendar-x" style={{fontSize:"2rem"}}/>
              <p className="mt-2 mb-0">Sin años registrados</p>
            </div>
          ) : (
            <table className="table table-hover ae-table mb-0">
              <thead>
                <tr>
                  <th>Año</th><th>Estado</th><th>Inicio</th><th>Fin</th>
                  <th className="text-center">Períodos</th><th className="text-center">Docentes</th>
                  <th className="text-center">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {datos.datos.map(a => {
                  const seleccionado = anioSel?.id_anio_escolar === a.id_anio_escolar;
                  return (
                    <tr key={a.id_anio_escolar}
                      style={seleccionado ? {background:"#dcfce7"} : {}}
                      onClick={() => seleccionar(a)}
                      className={a.estado_anio !== "Cerrado" ? "cursor-pointer" : ""}
                    >
                      <td>
                        {seleccionado && <i className="bi bi-caret-right-fill text-success me-1"/>}
                        <strong>{a.nombre_anio}</strong>
                      </td>
                      <td>{badgeEstado(a.estado_anio)}</td>
                      <td>{fmt(a.fecha_inicio)}</td>
                      <td>{fmt(a.fecha_fin)}</td>
                      <td className="text-center">
                        <span className="badge bg-light text-dark border">{a.total_periodos}</span>
                      </td>
                      <td className="text-center">
                        <span className="badge bg-light text-dark border">{a.total_docentes}</span>
                      </td>
                      <td onClick={e => e.stopPropagation()}>
                        <div className="d-flex gap-1 justify-content-center">
                          {a.estado_anio !== "Activo" && (
                            <button className="btn btn-sm btn-outline-success" title="Activar año"
                              onClick={() => handleActivar(a)}>
                              <i className="bi bi-check-circle"/>
                            </button>
                          )}
                          <button className="btn btn-sm btn-outline-secondary" title="Editar"
                            onClick={() => { setErrorModal(""); setModalAnio(a); }}>
                            <i className="bi bi-pencil"/>
                          </button>
                          <button className="btn btn-sm btn-outline-danger" title="Eliminar"
                            onClick={() => setModalDel(a)}>
                            <i className="bi bi-trash"/>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Paginación */}
        {totalPags > 1 && (
          <div className="card-footer bg-white border-top-0 d-flex align-items-center justify-content-between py-2">
            <small className="text-muted">Página {pagina} de {totalPags}</small>
            <nav>
              <ul className="pagination mb-0" style={{fontSize:".8rem"}}>
                <li className={`page-item ${pagina===1?"disabled":""}`}>
                  <button className="page-link" onClick={() => setPagina(1)}><i className="bi bi-chevron-double-left"/></button>
                </li>
                <li className={`page-item ${pagina===1?"disabled":""}`}>
                  <button className="page-link" onClick={() => setPagina(pagina-1)}><i className="bi bi-chevron-left"/></button>
                </li>
                {paginasVisibles().map(p => (
                  <li key={p} className={`page-item ${p===pagina?"active":""}`}>
                    <button className="page-link" onClick={() => setPagina(p)}>{p}</button>
                  </li>
                ))}
                <li className={`page-item ${pagina===totalPags?"disabled":""}`}>
                  <button className="page-link" onClick={() => setPagina(pagina+1)}><i className="bi bi-chevron-right"/></button>
                </li>
                <li className={`page-item ${pagina===totalPags?"disabled":""}`}>
                  <button className="page-link" onClick={() => setPagina(totalPags)}><i className="bi bi-chevron-double-right"/></button>
                </li>
              </ul>
            </nav>
          </div>
        )}
      </div>

      {/* Bloque inferior: pestañas Periodos / Docentes */}
      {anioSel && (
        <div className="ae-detalle">
          <div className="ae-detalle-header">
            <h6>
              <i className="bi bi-calendar-range me-2"/>
              {anioSel.nombre_anio}
              <span className="ms-2 fw-normal opacity-75 small">— {anioSel.estado_anio}</span>
            </h6>
            <button className="btn btn-sm btn-outline-light py-0 px-2"
              title="Cerrar panel" onClick={() => setAnioSel(null)}>
              <i className="bi bi-x-lg"/>
            </button>
          </div>

          {/* Pestañas */}
          <ul className="nav nav-tabs px-3 pt-2" style={{borderBottom:"2px solid #6ee7b7"}}>
            <li className="nav-item">
              <button
                className={`nav-link ${tabActiva==="periodos" ? "active fw-semibold" : "text-muted"}`}
                onClick={() => setTabActiva("periodos")}>
                <i className="bi bi-calendar-week me-1"/>Períodos Académicos
              </button>
            </li>
            <li className="nav-item">
              <button
                className={`nav-link ${tabActiva==="docentes" ? "active fw-semibold" : "text-muted"}`}
                onClick={() => setTabActiva("docentes")}>
                <i className="bi bi-people me-1"/>Docentes Vinculados
              </button>
            </li>
          </ul>

          {tabActiva === "periodos" && <TabPeriodos idAnio={anioSel.id_anio_escolar}/>}
          {tabActiva === "docentes" && <TabDocentes idAnio={anioSel.id_anio_escolar}/>}
        </div>
      )}

      {/* Hint cuando no hay selección */}
      {!anioSel && datos.datos.some(a => a.estado_anio !== "Cerrado") && (
        <p className="text-muted small text-center mt-2 fst-italic">
          <i className="bi bi-hand-index me-1"/>Haz clic en un año <strong>Planeado</strong> o <strong>Activo</strong> para gestionar sus períodos y docentes
        </p>
      )}

      {/* Modales */}
      {modalAnio && (
        <ModalAnio anio={modalAnio?._nuevo ? null : modalAnio}
          onGuardar={guardar} onCerrar={() => setModalAnio(null)}
          cargando={guardando} error={errorModal}/>
      )}
      {modalDel && (
        <ModalConfirmar titulo="Eliminar Año Escolar"
          mensaje={<>¿Eliminar el año escolar <strong>{modalDel.nombre_anio}</strong>?</>}
          detalle="Se marcará como eliminado. Los períodos y vinculaciones asociadas se perderán."
          onConfirmar={confirmarEliminar} onCerrar={() => setModalDel(null)} cargando={eliminando}/>
      )}
    </div>
  );
}
