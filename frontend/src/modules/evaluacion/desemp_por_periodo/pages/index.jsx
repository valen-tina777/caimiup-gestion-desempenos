import { useState, useEffect } from 'react';
import '../estilos_propios.css';
import { getMisGruposAsignaturas } from '../service.api.js';
import ModalDesempenios from '../components/ModalDesempenios.jsx';

export default function DesempeniosPeriodo() {
  const [gruposAsignaturas, setGruposAsignaturas] = useState([]);
  const [cargando,          setCargando]          = useState(true);
  const [modalShow,         setModalShow]         = useState(false);
  const [seleccionado,      setSeleccionado]       = useState(null);
  const [busqueda,          setBusqueda]           = useState('');

  useEffect(() => {
    getMisGruposAsignaturas()
      .then(r => setGruposAsignaturas(r.data))
      .catch(() => setGruposAsignaturas([]))
      .finally(() => setCargando(false));
  }, []);

  // Agrupar por grado+grupo
  const porGrupo = gruposAsignaturas
    .filter(ga =>
      ga.nombre_asignatura.toLowerCase().includes(busqueda.toLowerCase()) ||
      ga.nombre_grupo.toLowerCase().includes(busqueda.toLowerCase()) ||
      ga.nombre_grado.toLowerCase().includes(busqueda.toLowerCase())
    )
    .reduce((acc, ga) => {
      const key = `${ga.id_grupo}`;
      if (!acc[key]) acc[key] = {
        id_grupo: ga.id_grupo,
        nombre_grupo: ga.nombre_grupo,
        nombre_grado: ga.nombre_grado,
        id_anio_escolar: ga.id_anio_escolar,
        asignaturas: [],
      };
      acc[key].asignaturas.push(ga);
      return acc;
    }, {});

  const handleAbrir = (ga) => {
    setSeleccionado(ga);
    setModalShow(true);
  };

  return (
    <div className="container-fluid py-3">

      {/* Header */}
      <div className="dp-header-card">
        <h4 className="mb-0 fw-bold">
          <i className="bi bi-clipboard-check me-2"></i>
          Desempeños por Periodo
        </h4>
        <small className="opacity-75">
          Seleccione una asignatura para vincular desempeños a cada periodo académico.
        </small>
      </div>

      {/* Búsqueda */}
      <div className="mb-3">
        <div className="input-group" style={{ maxWidth: 400 }}>
          <span className="input-group-text bg-white">
            <i className="bi bi-search text-muted"></i>
          </span>
          <input
            type="text"
            className="form-control"
            placeholder="Buscar asignatura, grupo o grado..."
            value={busqueda}
            onChange={e => setBusqueda(e.target.value)}
          />
          {busqueda && (
            <button className="btn btn-outline-secondary" onClick={() => setBusqueda('')}>
              <i className="bi bi-x"></i>
            </button>
          )}
        </div>
      </div>

      {/* Contenido */}
      {cargando ? (
        <div className="dp-spinner-overlay">
          <div className="spinner-border" style={{ color: '#8b3a8b' }}></div>
        </div>
      ) : Object.keys(porGrupo).length === 0 ? (
        <div className="text-center text-muted py-5">
          <i className="bi bi-inbox fs-2 d-block mb-2"></i>
          {busqueda
            ? 'No se encontraron resultados para la búsqueda.'
            : 'No tiene grupos-asignaturas asignados en el año escolar activo.'}
        </div>
      ) : (
        Object.values(porGrupo).map(grupo => (
          <div key={grupo.id_grupo} className="mb-4">
            {/* Encabezado grupo */}
            <div className="d-flex align-items-center gap-2 mb-2">
              <span className="badge fs-6 px-3 py-2" style={{ background: '#4a1942' }}>
                {grupo.nombre_grupo}
              </span>
              <span className="fw-semibold text-secondary">{grupo.nombre_grado}</span>
            </div>

            {/* Tarjetas de asignaturas */}
            <div className="row g-3">
              {grupo.asignaturas.map(ga => (
                <div className="col-sm-6 col-md-4 col-lg-3" key={ga.id_asignatura}>
                  <div className="dp-grupo-card" onClick={() => handleAbrir(ga)}>
                    <div className="dp-asignatura-nombre">{ga.nombre_asignatura}</div>
                    <div className="dp-area-nombre">
                      <i className="bi bi-folder2 me-1"></i>{ga.nombre_area}
                    </div>
                    <div className="mt-2">
                      <small className="text-muted" style={{ color: '#8b3a8b' }}>
                        <i className="bi bi-pencil-square me-1"></i>Gestionar desempeños
                      </small>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))
      )}

      {/* Modal */}
      <ModalDesempenios
        show={modalShow}
        onClose={() => setModalShow(false)}
        grupoAsignatura={seleccionado}
      />
    </div>
  );
}
