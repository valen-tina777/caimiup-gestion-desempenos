import React, { useMemo, useState } from 'react';
import { Card, Form, Badge, Alert } from 'react-bootstrap';

/**
 * Componente para seleccionar un grupo disponible para matrícula.
 * Incluye filtro por grado académico.
 */
const SelectorGrupo = ({
  grupos,
  grupoSeleccionado,
  setGrupoSeleccionado,
  anioActivo,
}) => {
  const [gradoFiltro, setGradoFiltro] = useState('');

  // Extraer grados únicos de la lista de grupos
  const gradosUnicos = useMemo(() => {
    const grados = [...new Set(grupos.map((g) => g.nombre_grado).filter(Boolean))];
    return grados.sort();
  }, [grupos]);

  // Filtrar grupos según el grado seleccionado
  const gruposFiltrados = useMemo(() => {
    if (!gradoFiltro) return grupos;
    return grupos.filter((g) => g.nombre_grado === gradoFiltro);
  }, [grupos, gradoFiltro]);

  if (!grupos.length) {
    return (
      <Card className="shadow-sm border-0 mb-3">
        <Card.Header className="bg-secondary text-white">
          <h6 className="mb-0">📚 Selector de Grupo</h6>
        </Card.Header>
        <Card.Body>
          <p className="text-muted mb-0">No hay grupos disponibles en este momento.</p>
        </Card.Body>
      </Card>
    );
  }

  return (
    <Card className="shadow-sm border-0 mb-3">
      <Card.Header className="bg-secondary text-white d-flex justify-content-between align-items-center">
        <h6 className="mb-0">📚 Selector de Grupo</h6>
        {anioActivo && (
          <Badge bg="info">
            Año: {anioActivo.anio}
          </Badge>
        )}
      </Card.Header>
      <Card.Body>
        {/* Filtro por grado */}
        {gradosUnicos.length > 1 && (
          <Form.Group className="mb-3">
            <Form.Label className="small text-muted fw-bold">Filtrar por grado:</Form.Label>
            <Form.Select
              value={gradoFiltro}
              onChange={(e) => {
                setGradoFiltro(e.target.value);
                // Si el grupo seleccionado no está en el filtro, limpiar selección
                if (grupoSeleccionado && e.target.value) {
                  const grupoAunValido = grupos.find(
                    (g) => g.id_grupo === grupoSeleccionado && g.nombre_grado === e.target.value
                  );
                  if (!grupoAunValido) {
                    setGrupoSeleccionado(null);
                  }
                }
              }}
              size="sm"
            >
              <option value="">Todos los grados</option>
              {gradosUnicos.map((grado) => (
                <option key={grado} value={grado}>{grado}</option>
              ))}
            </Form.Select>
          </Form.Group>
        )}

        {/* Mensaje cuando el filtro no retorna resultados */}
        {gradoFiltro && gruposFiltrados.length === 0 && (
          <Alert variant="info" className="mb-3">
            No hay grupos disponibles para el grado <strong>{gradoFiltro}</strong>.
          </Alert>
        )}

        <Form.Select
          value={grupoSeleccionado || ''}
          onChange={(e) => setGrupoSeleccionado(Number(e.target.value))}
          aria-label="Seleccionar grupo"
          className="form-select-lg"
        >
          <option value="">-- Seleccione un grupo --</option>
          {gruposFiltrados.map((grupo) => (
            <option key={grupo.id_grupo} value={grupo.id_grupo}>
              {grupo.nombre_grupo}
              {grupo.nombre_grado ? ` — ${grupo.nombre_grado}` : ''}
              {grupo.capacidad_maxima
                ? ` (${grupo.matriculas_actuales || 0}/${grupo.capacidad_maxima})`
                : ''}
            </option>
          ))}
        </Form.Select>

        {grupoSeleccionado && gruposFiltrados.find((g) => g.id_grupo === grupoSeleccionado) && (
          <div className="mt-3 p-2 border rounded bg-light">
            {(() => {
              const g = gruposFiltrados.find((gr) => gr.id_grupo === grupoSeleccionado);
              if (!g) return null;
              return (
                <div>
                  <strong>{g.nombre_grupo}</strong>
                  {g.nombre_grado && <span className="ms-2 text-muted">Grado: {g.nombre_grado}</span>}
                  {g.capacidad_maxima && (
                    <div className="mt-1">
                      <small className="text-muted">
                        Cupos disponibles:{' '}
                        <span className="fw-bold">
                          {g.capacidad_maxima - (g.matriculas_actuales || 0)}
                        </span>
                      </small>
                      <div className="progress mt-1" style={{ height: '6px' }}>
                        <div
                          className="progress-bar bg-success"
                          role="progressbar"
                          style={{
                            width: `${
                              ((g.matriculas_actuales || 0) / g.capacidad_maxima) * 100
                            }%`,
                          }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        )}
      </Card.Body>
    </Card>
  );
};

export default SelectorGrupo;
