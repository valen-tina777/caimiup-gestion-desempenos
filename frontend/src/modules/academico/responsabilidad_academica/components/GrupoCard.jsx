export default function GrupoCard({ grupo, onEditar, onEliminar, onAsignaturas }) {
  const badgeClass = {
    Planeado: 'badge-planeado',
    Activo:   'badge-activo',
    Cerrado:  'badge-cerrado',
  }[grupo.estado_grupo] || 'badge-planeado';

  return (
    <div className="gg-grupo-card">
      <div className="d-flex align-items-start justify-content-between">
        <span className="gg-grupo-nombre">{grupo.nombre_grupo}</span>
        <span className={`badge ${badgeClass}`}>{grupo.estado_grupo}</span>
      </div>

      {grupo.jornada && (
        <div className="gg-grupo-info">
          <i className="bi bi-clock me-1"></i>{grupo.jornada}
          {grupo.aula && <span className="ms-2"><i className="bi bi-door-open me-1"></i>{grupo.aula}</span>}
          {grupo.capacidad_maxima && <span className="ms-2"><i className="bi bi-people me-1"></i>{grupo.capacidad_maxima}</span>}
        </div>
      )}

      <div className="gg-grupo-docente">
        <i className="bi bi-person-badge"></i>
        {grupo.nombre_docente_titular
          ? <span title="Docente titular">{grupo.nombre_docente_titular}</span>
          : <span className="text-muted fst-italic">Sin titular</span>}
      </div>

      <div className="gg-grupo-actions">
        <button
          className="btn btn-sm btn-outline-secondary"
          title="Editar grupo"
          onClick={() => onEditar(grupo)}
        >
          <i className="bi bi-pencil"></i>
        </button>
        <button
          className="btn btn-sm btn-outline-primary"
          title="Asignar docentes por asignatura"
          onClick={() => onAsignaturas(grupo)}
        >
          <i className="bi bi-journal-bookmark"></i>
        </button>
        <button
          className="btn btn-sm btn-outline-danger"
          title="Eliminar grupo"
          onClick={() => onEliminar(grupo)}
        >
          <i className="bi bi-trash"></i>
        </button>
      </div>
    </div>
  );
}
