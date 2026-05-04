import { useEffect, useState, useRef } from "react";
import "../estilos_propios.css";
import { listarAnios, listarGrados, buscarPersonas, obtenerPersona } from "../service.api";
import TabEstudiante from "../components/TabEstudiante";
import TabMatricula  from "../components/TabMatricula";
import TabAcudientes from "../components/TabAcudientes";

export default function Matricula() {
  // ── Selectores ────────────────────────────────────────────────────────────
  const [anios,    setAnios]    = useState([]);
  const [grados,   setGrados]   = useState([]);
  const [anioSel,  setAnioSel]  = useState("");

  // ── Búsqueda estudiante ───────────────────────────────────────────────────
  const [query,      setQuery]      = useState("");
  const [resultados, setResultados] = useState([]);
  const [buscando,   setBuscando]   = useState(false);
  const [mostrar,    setMostrar]    = useState(false);
  const timerRef = useRef(null);

  // ── Estudiante y matrícula seleccionados ──────────────────────────────────
  const [persona,    setPersona]    = useState(null);
  const [matricula,  setMatricula]  = useState(null);
  const [tabActiva,  setTabActiva]  = useState("estudiante");

  // ── Carga inicial ─────────────────────────────────────────────────────────
  useEffect(() => {
    listarAnios().then(data => {
      setAnios(data);
      if (data.length > 0) setAnioSel(String(data[0].id_anio_escolar));
    });
    listarGrados().then(setGrados);
  }, []);

  // ── Búsqueda con debounce ─────────────────────────────────────────────────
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

  const seleccionar = async (p) => {
    setMostrar(false); setQuery(`${p.nombres} ${p.apellidos}`);
    const completa = await obtenerPersona(p.id_persona);
    setPersona(completa);
    setMatricula(null);
    setTabActiva("estudiante");
  };

  const limpiarSeleccion = () => {
    setPersona(null); setMatricula(null);
    setQuery(""); setResultados([]); setMostrar(false);
  };

  const badgeEstudianteOPersona = p => p?.es_estudiante
    ? <span className="badge bg-primary ms-2" style={{fontSize:".67rem"}}>Estudiante</span>
    : <span className="badge bg-warning text-dark ms-2" style={{fontSize:".67rem"}}>Solo persona</span>;

  return (
    <div className="container-fluid py-3">

      {/* Cabecera */}
      <div className="d-flex align-items-center justify-content-between mb-3">
        <div>
          <h5 className="mb-0 fw-bold">
            <i className="bi bi-journal-text me-2" style={{color:"#0284c7"}}/>
            Proceso de Matrícula
          </h5>
          <small className="text-muted">Registro y gestión de matrículas estudiantiles</small>
        </div>
      </div>

      {/* Selector de año */}
      <div className="mat-selector">
        <div className="row g-2 align-items-end">
          <div className="col-md-4">
            <label className="form-label small fw-semibold mb-1">
              <i className="bi bi-calendar-range me-1"/>Año escolar
            </label>
            <select className="form-select form-select-sm" value={anioSel}
              onChange={e => { setAnioSel(e.target.value); limpiarSeleccion(); }}>
              {anios.length === 0
                ? <option>— Sin años activos —</option>
                : anios.map(a => (
                    <option key={a.id_anio_escolar} value={a.id_anio_escolar}>
                      {a.nombre_anio} — {a.estado_anio}
                    </option>
                  ))
              }
            </select>
          </div>
        </div>
      </div>

      {/* Búsqueda de estudiante */}
      <div className="mat-busqueda">
        <p className="small fw-semibold mb-2">
          <i className="bi bi-search me-1"/>Buscar estudiante por documento o nombre
        </p>
        <div className="row g-2 align-items-start">
          <div className="col-md-6">
            <div className="input-group input-group-sm">
              <span className="input-group-text"><i className="bi bi-person-search"/></span>
              <input className="form-control" placeholder="Documento, nombre o email…"
                value={query} onChange={e => handleQuery(e.target.value)}
                onFocus={() => resultados.length > 0 && setMostrar(true)}/>
              {buscando && <span className="input-group-text"><span className="spinner-border spinner-border-sm"/></span>}
              {persona && (
                <button className="btn btn-sm btn-outline-secondary" onClick={limpiarSeleccion} title="Limpiar selección">
                  <i className="bi bi-x"/>
                </button>
              )}
            </div>

            {mostrar && resultados.length > 0 && (
              <ul className="busq-lista mt-1">
                {resultados.map(p => (
                  <li key={p.id_persona} onClick={() => seleccionar(p)}>
                    <div>
                      <strong>{p.nombres} {p.apellidos}</strong>
                      <span className="text-muted ms-2 small">{p.numero_documento_identidad}</span>
                      {!p.es_estudiante && <span className="badge bg-warning text-dark ms-2" style={{fontSize:".65rem"}}>Sin ficha estudiante</span>}
                    </div>
                    <i className="bi bi-arrow-right-circle text-primary"/>
                  </li>
                ))}
              </ul>
            )}
            {mostrar && resultados.length === 0 && !buscando && (
              <p className="small text-muted mt-1">Sin resultados para <em>"{query}"</em></p>
            )}
          </div>

          {/* Info del estudiante seleccionado */}
          {persona && (
            <div className="col-md-6">
              <div className="d-flex align-items-center gap-2 p-2 rounded" style={{background:"#e0f2fe",border:"1px solid #7dd3fc"}}>
                <i className="bi bi-person-circle text-primary" style={{fontSize:"1.6rem"}}/>
                <div className="flex-grow-1">
                  <div className="fw-bold">{persona.nombres} {persona.apellidos}
                    {badgeEstudianteOPersona(persona)}
                  </div>
                  <small className="text-muted">{persona.tipo_documento_identidad} {persona.numero_documento_identidad}</small>
                  {persona.email && <small className="text-muted ms-2">· {persona.email}</small>}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Panel inferior con pestañas */}
      {persona && (
        <div className="mat-panel">
          <div className="mat-panel-header">
            <h6>
              <i className="bi bi-journal-text me-2"/>
              {persona.nombres} {persona.apellidos}
              <span className="fw-normal opacity-75 ms-2 small">— {persona.numero_documento_identidad}</span>
            </h6>
          </div>

          {/* Pestañas */}
          <ul className="nav nav-tabs mat-tabs px-3 pt-2" style={{borderBottom:"2px solid #7dd3fc"}}>
            <li className="nav-item">
              <button className={`nav-link border-0 bg-transparent ${tabActiva==="estudiante"?"active":""}`}
                onClick={() => setTabActiva("estudiante")}>
                <i className="bi bi-person me-1"/>Datos del Estudiante
              </button>
            </li>
            <li className="nav-item">
              <button className={`nav-link border-0 bg-transparent ${tabActiva==="matricula"?"active":""}`}
                onClick={() => setTabActiva("matricula")}>
                <i className="bi bi-journal-text me-1"/>Matrícula
                {matricula && <span className="ms-1 badge-activa">{matricula.estado_matricula}</span>}
              </button>
            </li>
            <li className="nav-item">
              <button className={`nav-link border-0 bg-transparent ${tabActiva==="acudientes"?"active":""}`}
                onClick={() => { if (matricula) setTabActiva("acudientes"); }}
                disabled={!matricula}
                title={!matricula ? "Registra la matrícula primero" : ""}>
                <i className="bi bi-people me-1"/>Acudientes
              </button>
            </li>
          </ul>

          {tabActiva === "estudiante" && (
            <TabEstudiante persona={persona} onActualizado={p => setPersona(p)}/>
          )}
          {tabActiva === "matricula" && (
            <TabMatricula
              idAnio={parseInt(anioSel)}
              idEstudiante={persona.id_persona}
              grados={grados}
              onMatriculaChange={m => setMatricula(m)}
            />
          )}
          {tabActiva === "acudientes" && matricula && (
            <TabAcudientes idMatricula={matricula.id_matricula}/>
          )}
        </div>
      )}

      {/* Hint inicial */}
      {!persona && (
        <div className="text-center py-5 text-muted">
          <i className="bi bi-journal-text" style={{fontSize:"2.5rem"}}/>
          <p className="mt-2">Selecciona el año escolar y busca el estudiante para iniciar el proceso</p>
        </div>
      )}
    </div>
  );
}
