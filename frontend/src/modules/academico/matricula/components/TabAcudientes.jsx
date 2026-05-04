import { useEffect, useState, useRef } from "react";
import { listarAcudientes, vincularAcudiente, actualizarAcudiente, desvincularAcudiente,
         buscarPersonas, crearPersona, actualizarPersona } from "../service.api";
import ModalPersona from "./ModalPersona";

const PARENTESCOS = ["Padre","Madre","Acudiente","Tutor","Otro"];

export default function TabAcudientes({ idMatricula }) {
  const [acudientes, setAcudientes] = useState([]);
  const [cargando,   setCargando]   = useState(false);
  const [query,      setQuery]      = useState("");
  const [resultados, setResultados] = useState([]);
  const [buscando,   setBuscando]   = useState(false);
  const [mostrar,    setMostrar]    = useState(false);
  const [modalP,     setModalP]     = useState(null);
  const [editando,   setEditando]   = useState(null); // {id_persona, parentesco, es_principal}
  const [guardando,  setGuardando]  = useState(false);
  const [error,      setError]      = useState("");
  const timerRef = useRef(null);

  const cargar = async () => {
    if (!idMatricula) return;
    setCargando(true);
    try { setAcudientes(await listarAcudientes(idMatricula)); }
    finally { setCargando(false); }
  };

  useEffect(() => { cargar(); }, [idMatricula]);

  const handleQuery = v => {
    setQuery(v);
    clearTimeout(timerRef.current);
    if (v.trim().length < 2) { setResultados([]); setMostrar(false); return; }
    timerRef.current = setTimeout(async () => {
      setBuscando(true);
      try { setResultados(await buscarPersonas(v)); setMostrar(true); }
      finally { setBuscando(false); }
    }, 350);
  };

  const vincular = async (p) => {
    setError("");
    try {
      setAcudientes(await vincularAcudiente(idMatricula, {
        id_persona: p.id_persona, parentesco: "Acudiente", es_principal: false,
      }));
      setQuery(""); setResultados([]); setMostrar(false);
    } catch(ex) { setError(ex?.response?.data?.detail || "Error al vincular"); }
  };

  const guardarPersona = async payload => {
    setGuardando(true); setError("");
    try {
      let result;
      if (modalP?.id_persona) result = await actualizarPersona(modalP.id_persona, payload);
      else                    result = await crearPersona(payload);
      setModalP(null);
      // Si no está vinculado, vincular automáticamente
      const yaVinc = acudientes.some(a => a.id_persona === result.id_persona);
      if (!yaVinc) {
        setAcudientes(await vincularAcudiente(idMatricula, {
          id_persona: result.id_persona, parentesco: "Acudiente", es_principal: false,
        }));
      } else { cargar(); }
    } catch(ex) { setError(ex?.response?.data?.detail || "Error al guardar"); }
    finally { setGuardando(false); }
  };

  const guardarEdicion = async (id_persona) => {
    if (!editando) return;
    setGuardando(true);
    try {
      setAcudientes(await actualizarAcudiente(idMatricula, id_persona, {
        id_persona, parentesco: editando.parentesco, es_principal: editando.es_principal,
      }));
      setEditando(null);
    } finally { setGuardando(false); }
  };

  const desvincular = async id_persona => {
    try { await desvincularAcudiente(idMatricula, id_persona); cargar(); }
    catch(ex) { setError(ex?.response?.data?.detail || "Error"); }
  };

  if (!idMatricula) return <div className="p-4 text-muted text-center fst-italic">Registra la matrícula primero</div>;

  return (
    <div className="p-3">
      {error && <div className="alert alert-danger py-2 small mb-2">{error}</div>}

      {/* Búsqueda */}
      <div className="mb-3">
        <div className="d-flex align-items-center gap-2 mb-1">
          <span className="small fw-semibold">Buscar acudiente para vincular:</span>
          <button className="btn btn-sm btn-outline-primary ms-auto"
            onClick={() => { setError(""); setModalP({ _nuevo:true }); }}>
            <i className="bi bi-person-plus me-1"/>Crear persona
          </button>
        </div>
        <div className="input-group input-group-sm">
          <span className="input-group-text"><i className="bi bi-search"/></span>
          <input className="form-control" placeholder="Documento, nombre o email…"
            value={query} onChange={e => handleQuery(e.target.value)}/>
          {buscando && <span className="input-group-text"><span className="spinner-border spinner-border-sm"/></span>}
        </div>

        {mostrar && (
          <ul className="busq-lista mt-1">
            {resultados.length === 0
              ? <li className="text-muted fst-italic justify-content-center">Sin resultados</li>
              : resultados.map(p => {
                  const yaVinc = acudientes.some(a => a.id_persona === p.id_persona);
                  return (
                    <li key={p.id_persona}>
                      <div>
                        <strong>{p.nombres} {p.apellidos}</strong>
                        <span className="text-muted ms-2 small">{p.numero_documento_identidad}</span>
                      </div>
                      <div className="d-flex gap-1 flex-shrink-0">
                        <button className="btn btn-sm btn-outline-secondary py-0 px-1"
                          onClick={() => { setError(""); setModalP(p); }}>
                          <i className="bi bi-pencil"/>
                        </button>
                        {yaVinc
                          ? <span className="badge bg-secondary" style={{fontSize:".65rem"}}>Vinculado</span>
                          : <button className="btn btn-sm btn-outline-success py-0 px-2" onClick={() => vincular(p)}>
                              <i className="bi bi-link-45deg me-1"/>Vincular
                            </button>
                        }
                      </div>
                    </li>
                  );
                })
            }
          </ul>
        )}
      </div>

      {/* Tabla acudientes */}
      {cargando ? (
        <div className="text-center py-3"><span className="spinner-border spinner-border-sm"/></div>
      ) : acudientes.length === 0 ? (
        <p className="text-muted small text-center fst-italic py-2">Sin acudientes vinculados</p>
      ) : (
        <table className="table acud-table mb-0">
          <thead>
            <tr><th>Persona</th><th>Documento</th><th>Contacto</th><th>Parentesco</th><th>Principal</th><th className="text-center">Acciones</th></tr>
          </thead>
          <tbody>
            {acudientes.map(a => (
              <tr key={a.id_persona}>
                <td><strong>{a.nombres} {a.apellidos}</strong></td>
                <td><small>{a.numero_documento_identidad}</small></td>
                <td>
                  <div>{a.email || "—"}</div>
                  <small className="text-muted">{a.telefono}</small>
                </td>
                <td>
                  {editando?.id_persona === a.id_persona
                    ? <select className="form-select form-select-sm" style={{minWidth:120}}
                        value={editando.parentesco}
                        onChange={e => setEditando(ed => ({...ed, parentesco:e.target.value}))}>
                        {PARENTESCOS.map(p=><option key={p}>{p}</option>)}
                      </select>
                    : a.parentesco
                  }
                </td>
                <td className="text-center">
                  {editando?.id_persona === a.id_persona
                    ? <input type="checkbox" checked={editando.es_principal}
                        onChange={e => setEditando(ed => ({...ed, es_principal:e.target.checked}))}/>
                    : a.es_principal
                      ? <span className="badge-principal">Principal</span>
                      : <span className="text-muted small">—</span>
                  }
                </td>
                <td>
                  <div className="d-flex gap-1 justify-content-center">
                    {editando?.id_persona === a.id_persona ? (
                      <>
                        <button className="btn btn-sm btn-outline-success py-0 px-1"
                          onClick={() => guardarEdicion(a.id_persona)} disabled={guardando}>
                          <i className="bi bi-check"/>
                        </button>
                        <button className="btn btn-sm btn-outline-secondary py-0 px-1"
                          onClick={() => setEditando(null)}>
                          <i className="bi bi-x"/>
                        </button>
                      </>
                    ) : (
                      <>
                        <button className="btn btn-sm btn-outline-primary"
                          onClick={() => setEditando({id_persona:a.id_persona, parentesco:a.parentesco, es_principal:a.es_principal})}>
                          <i className="bi bi-pencil"/>
                        </button>
                        <button className="btn btn-sm btn-outline-danger"
                          onClick={() => desvincular(a.id_persona)}>
                          <i className="bi bi-link-45deg"/>
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {modalP && (
        <ModalPersona
          persona={modalP?._nuevo ? null : modalP}
          onGuardar={guardarPersona}
          onCerrar={() => setModalP(null)}
          cargando={guardando}
          error={error}
        />
      )}
    </div>
  );
}
