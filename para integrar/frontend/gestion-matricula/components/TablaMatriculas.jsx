import React from 'react';
import { Card, Table, Badge } from 'react-bootstrap';

/**
 * Componente para mostrar la lista de matrículas registradas.
 *
 * @param {Array} matriculas - Lista de matrículas a mostrar.
 * @param {boolean} cargando - Estado de carga.
 */
const TablaMatriculas = ({ matriculas, cargando }) => {
  if (cargando) {
    return (
      <Card className="shadow-sm border-0">
        <Card.Header className="bg-dark text-white">
          <h6 className="mb-0">📋 Historial de Matrículas</h6>
        </Card.Header>
        <Card.Body className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Cargando...</span>
          </div>
          <p className="text-muted mt-2 mb-0">Cargando matrículas...</p>
        </Card.Body>
      </Card>
    );
  }

  if (!matriculas?.length) {
    return (
      <Card className="shadow-sm border-0">
        <Card.Header className="bg-dark text-white">
          <h6 className="mb-0">📋 Historial de Matrículas</h6>
        </Card.Header>
        <Card.Body className="text-center py-5">
          <p className="text-muted mb-0">No hay matrículas registradas aún.</p>
        </Card.Body>
      </Card>
    );
  }

  return (
    <Card className="shadow-sm border-0">
      <Card.Header className="bg-dark text-white d-flex justify-content-between align-items-center">
        <h6 className="mb-0">📋 Historial de Matrículas</h6>
        <Badge bg="light" text="dark">
          Total: {matriculas.length}
        </Badge>
      </Card.Header>
      <Card.Body className="p-0">
        <Table hover responsive className="mb-0 align-middle">
          <thead className="table-light">
            <tr>
              <th>#</th>
              <th>Estudiante</th>
              <th>Documento</th>
              <th>Grupo</th>
              <th>Fecha Matrícula</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {matriculas.map((mat, index) => {
              const estudiante = mat.estudiante || mat.persona || {};
              const grupo = mat.grupo || {};
              return (
                <tr key={mat.id_matricula || index}>
                  <td>{index + 1}</td>
                  <td>
                    {estudiante.nombres && estudiante.apellidos
                      ? `${estudiante.nombres} ${estudiante.apellidos}`
                      : mat.nombre_estudiante || 'N/A'}
                  </td>
                  <td>
                    {estudiante.numero_documento_identidad || mat.documento || 'N/A'}
                  </td>
                  <td>
                    <Badge bg="info">
                      {grupo.nombre_grupo || mat.nombre_grupo || 'N/A'}
                    </Badge>
                  </td>
                  <td>
                    {mat.fecha_matricula
                      ? new Date(mat.fecha_matricula).toLocaleDateString('es-ES')
                      : 'N/A'}
                  </td>
                  <td>
                    <Badge
                      bg={
                        mat.estado === 'activa' || mat.estado === 'Activa'
                          ? 'success'
                          : mat.estado === 'cancelada' || mat.estado === 'Cancelada'
                          ? 'danger'
                          : 'warning'
                      }
                    >
                      {mat.estado || 'Activa'}
                    </Badge>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      </Card.Body>
    </Card>
  );
};

export default TablaMatriculas;
