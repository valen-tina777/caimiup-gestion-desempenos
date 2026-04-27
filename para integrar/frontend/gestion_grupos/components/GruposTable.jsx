import React from 'react';

export default function GruposTable({ grupos, hayResultados, hayBusqueda, onEditar, onVer }) {

  const getNombreDocenteTitular = (grupo) => {
    const docente = grupo.docente_titular;
    if (!docente) return <span className="text-muted fst-italic">No asignado</span>;

    const persona = docente.persona;
    if (!persona) return <span className="text-muted fst-italic">Sin información</span>;
    const nombreCompleto = `${persona.nombres || ""} ${persona.apellidos || ""}`.trim();
    return nombreCompleto || <span className="text-muted fst-italic">Docente sin nombre</span>;
  };

  const getAnioEscolar = (grupo) => {
    if (!grupo.anio_escolar || !grupo.anio_escolar.fecha_inicio) return "N/A";
    return grupo.anio_escolar.fecha_inicio.substring(0, 4);
  };

  const getGrado = (grupo) => {
    return grupo.grado?.nombre_grado || "N/A";
  };

  // Estado: Sin resultados tras la búsqueda
  if (hayBusqueda && !hayResultados) {
    return (
      <div className="card border-0 shadow-sm overflow-hidden">
        <div className="text-center py-5">
          <h4 className="text-muted mb-2">🔍 No se encontraron resultados</h4>
          <p className="text-muted mb-0">No hay grupos que coincidan con "<strong>{hayBusqueda}</strong>". Intente con otro término.</p>
        </div>
      </div>
    );
  }

  // Estado: Grupos cargados pero vacíos (sin grupos para ese año/grado)
  if (!hayResultados) {
    return (
      <div className="card border-0 shadow-sm overflow-hidden">
        <div className="text-center py-5">
          <h4 className="text-muted mb-2">📋 Sin grupos</h4>
          <p className="text-muted mb-0">No hay grupos registrados para esta combinación de año y grado.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card border-0 shadow-sm overflow-hidden">
      <div className="table-responsive">
        <table className="table table-hover align-middle mb-0">
          <thead className="table-dark">
            <tr>
              <th className="ps-4">Nombre Grupo</th>
              <th>Grado</th>
              <th>Año Escolar</th>
              <th>Docente Titular</th>
              <th className="text-center">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {grupos.map((g) => (
              <tr key={g.id_grupo}>
                <td className="ps-4 fw-bold text-primary">{g.nombre_grupo}</td>
                <td>{getGrado(g)}</td>
                <td>{getAnioEscolar(g)}</td>
                <td>{getNombreDocenteTitular(g)}</td>
                <td className="text-center">
                  <div className="d-flex gap-2 justify-content-center">
                    <button className="btn btn-outline-info btn-sm fw-bold" onClick={() => onVer(g.id_grupo)}>
                      📚 Asignaturas
                    </button>
                    <button className="btn btn-warning btn-sm text-dark fw-bold" onClick={() => onEditar(g)}>
                      ✏️ Editar
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}