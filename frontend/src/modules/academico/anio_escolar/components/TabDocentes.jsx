import { useEffect, useState, useRef } from "react";
import {
  listarDocentesVinculados, vincularDocente, desvincularDocente,
  buscarPersonas, crearPersona, actualizarPersona,
} from "../service.api";
import ModalPersonaDocente from "./ModalPersonaDocente";
import ModalConfirmar      from "./ModalConfirmar";

export default function TabDocentes({ idAnio }) {
  const [docentes,    setDocentes]    = useState([]);
  const [cargando,    setCargando]    = useState(false);
  // Búsqueda
  const [query,       setQuery]       = useState("");
  const [resultados,  setResultados]  = useState([]);
  const [buscando,    setBuscando]    = useState(false);
  const [mostrarRes,  setMostrarRes]  = useState(false);
  // Modales
  const [modalPD,     setModalPD]     = useState(null);  // null | {} | persona
  const [modalDel,    setModalDel]    = useState(null);
  const [guardando,   setGuardando]   = useState(false);
  const [eliminando,  setEliminando]  = useState(false);
  const [error,       setError]       = useState("");
  const timerRef = useRef(null);

  const cargar = async () => {
    setCargando(true);
    try { setDocentes(await listarDocentesVinculados(idAnio)); }
    finally { setCargando(false); }
  };

  useEffect(() => { cargar(); }, [idAnio]);

  // Búsqueda con debounce
  const handleQuery = (v) => {
    setQuery(v);
    clearTimeout(timerRef.current);
    if (v.trim().length < 2) { setResultados([]); setMostrarRes(false); return; }
    timerRef.current = setTimeout(async () => {
      setBuscando(true);
      try {
        const res = await buscarPersonas(v);
        setResultados(res); setMostrarRes(true);
      } finally { setBuscando(false); }
    }, 350);
  };

  // Vincular desde resultado de búsqueda
  const vincular = async (persona) => {
    setError("");
    try {
      await vincularDocente(idAnio, { id_persona: persona.id_persona, fecha_vinculacion: null });
      setQuery(""); setResultados([]); setMostrarRes(false);
      cargar();
    } catch (e) { setError(e?.response?.data?.detail || "Error al vincular"); }
  };

  // Guardar persona/docente desde modal
  const guardarPersonaDocente = async (payload) => {
    setGuardando(true); setError("");
    try {
      let result;
      if (modalPD?.id_persona) result = await actualizarPersona(modalPD.id_persona, payload);
      else                     result = await crearPersona(payload);
      setModalPD(null);
      // Si no estaba vinculado, vincular automáticamente
      const yaVinculado = docentes.some(d => d.id_persona === result.id_persona);
      if (!yaVinculado) {
        await vincularDocente(idAnio, { id_persona: result.id_persona, fecha_vinculacion: null });
      }
      cargar();
    } catch (e) { setError(e?.response?.data?.detail || "Error al guardar"); }
    finally { setGuardando(false); }
  };

  const confirmarDesvincular = async () => {
    setEliminando(true);
    try { await desvincularDocente(idAnio, modalDel.id_persona); setModalDel(null); cargar(); }
    finally { setEliminando(false); }
  };

  const fmt = d => d ? new Date(d).toLocaleDateString("es-CO") : "—";

  return (
    <div className="p-3">
      {error && <div className="alert alert-danger py-2 small mb-2">{error}</div>}

      {/* Búsqueda */}
      <div className="mb-3">
        <div className="d-flex gap-2 align-items-center mb-1">
          <p className="small fw-semibold mb-0">Buscar docente para vincular:</p>
          <button className="btn btn-sm btn-outline-primary ms-auto"
            onClick={() => { setError(""); setModalPD({ _nuevo:true }); }}>
            <i className="bi bi-person-plus me-1"/>Crear nuevo docente
          </button>
        </div>
        <div className="input-group input-group-sm">
          <span className="input-group-text"><i className="bi bi-search"/></span>
          <input className="form-control" placeholder="Documento, nombre o email…"
            value={query} onChange={e => handleQuery(e.target.value)}
            onFocus={() => resultados.length > 0 && setMostrarRes(true)}/>
          {buscando && <span className="input-group-text"><span className="spinner-border spinner-border-sm"/></span>}
        </div>

        {mostrarRes && resultados.length > 0 && (
          <ul className="busqueda-lista mt-1">
            {resultados.map(p => {
              const yaVinculado = docentes.some(d => d.id_persona === p.id_persona);
              return (
                <li key={p.id_persona}>
                  <div>
                    <strong>{p.nombres} {p.apellidos}</strong>
                    <span className="text-muted ms-2 small">{p.numero_documento_identidad}</span>
                    {!p.es_docente && <span className="badge bg-warning text-dark ms-2" style={{fontSize:".65rem"}}>Sin vínculo docente</span>}
                  </div>
                  <div className="d-flex gap-1 flex-shrink-0">
                    <button className="btn btn-sm btn-outline-secondary py-0 px-1"
                      onClick={() => { setError(""); setModalPD(p); }}
                      title="Editar persona/docente">
                      <i className="bi bi-pencil"/>
                    </button>
                    {yaVinculado
                      ? <span className="badge bg-secondary" style={{fontSize:".65rem"}}>Ya vinculado</span>
                      : <button className="btn btn-sm btn-outline-success py-0 px-2"
                          onClick={() => vincular(p)}>
                          <i className="bi bi-link-45deg me-1"/>Vincular
                        </button>
                    }
                  </div>
                </li>
              );
            })}
            {resultados.length === 0 && (
              <li className="text-muted fst-italic justify-content-center">Sin resultados</li>
            )}
          </ul>
        )}
        {mostrarRes && resultados.length === 0 && !buscando && query.length >= 2 && (
          <p className="small text-muted mt-1 mb-0">
            No se encontraron personas.{" "}
            <button className="btn btn-link btn-sm p-0" onClick={() => { setError(""); setModalPD({ _nuevo:true }); }}>
              ¿Crear nuevo docente?
            </button>
          </p>
        )}
      </div>

      {/* Tabla docentes vinculados */}
      {cargando ? (
        <div className="text-center py-3"><span className="spinner-border spinner-border-sm" style={{color:"#059669"}}/></div>
      ) : docentes.length === 0 ? (
        <p className="text-muted small text-center fst-italic py-3">Sin docentes vinculados</p>
      ) : (
        <table className="table docente-table mb-0">
          <thead>
            <tr>
              <th>Documento</th><th>Nombre</th><th>Cargo</th>
              <th>Email / Teléfono</th><th>F. Vinculación</th>
              <th className="text-center">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {docentes.map(d => (
              <tr key={d.id_persona}>
                <td><small className="text-muted">{d.numero_documento_identidad}</small></td>
                <td><strong>{d.nombres} {d.apellidos}</strong></td>
                <td>{d.actual_cargo || <span className="text-muted">—</span>}</td>
                <td>
                  <div>{d.email || <span className="text-muted">—</span>}</div>
                  <small className="text-muted">{d.telefono}</small>
                </td>
                <td>{fmt(d.fecha_vinculacion)}</td>
                <td>
                  <div className="d-flex gap-1 justify-content-center">
                    <button className="btn btn-sm btn-outline-primary"
                      title="Editar" onClick={() => { setError(""); setModalPD(d); }}>
                      <i className="bi bi-pencil"/>
                    </button>
                    <button className="btn btn-sm btn-outline-danger"
                      title="Desvincular" onClick={() => setModalDel(d)}>
                      <i className="bi bi-link-45deg"/>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {modalPD && (
        <ModalPersonaDocente
          persona={modalPD?._nuevo ? null : modalPD}
          onGuardar={guardarPersonaDocente}
          onCerrar={() => setModalPD(null)}
          cargando={guardando}
          error={error}
        />
      )}
      {modalDel && (
        <ModalConfirmar titulo="Desvincular Docente"
          mensaje={<>¿Desvincular a <strong>{modalDel.nombres} {modalDel.apellidos}</strong> del año escolar?</>}
          detalle="El docente seguirá registrado en el sistema."
          onConfirmar={confirmarDesvincular} onCerrar={() => setModalDel(null)} cargando={eliminando}/>
      )}
    </div>
  );
}
