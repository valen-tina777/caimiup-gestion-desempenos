import React from 'react';
import { Link } from 'react-router-dom';
import { Button, Alert, Row, Col, Card } from 'react-bootstrap';
import useMatricula from '../hooks/useMatricula';
import BuscadorEstudiante from '../components/BuscadorEstudiante';
import SelectorGrupo from '../components/SelectorGrupo';
import TablaMatriculas from '../components/TablaMatriculas';
import BuscadorAcudiente from '../components/BuscadorAcudiente';

/**
 * Página principal del módulo de Gestión de Matrícula.
 * Orquesta todos los componentes y gestiona el flujo de matrícula.
 */
const GestionMatriculaPage = () => {
  const {
    // Datos
    anioActivo,
    grupos,
    matriculas,
    estudianteBuscado,
    resumenMatricula,

    // Formulario
    documentoBusqueda,
    setDocumentoBusqueda,
    grupoSeleccionado,
    setGrupoSeleccionado,

    // Estados
    cargando,
    error,
    setError,
    mensajeExito,

    // Acciones
    buscarEstudiantePorDocumento,
    cargarResumenMatricula,
    registrarMatricula,
    limpiarMensajeExito,
    limpiarBusqueda,

    // Acudiente
    acudienteSeleccionado,
    seleccionarAcudiente,
    limpiarAcudiente,
  } = useMatricula();

  /**
   * Maneja el registro de matrícula confirmando con el usuario.
   */
  const handleRegistrarMatricula = async () => {
    if (!estudianteBuscado || !grupoSeleccionado) return;

    const nombreEstudiante = `${estudianteBuscado.nombres} ${estudianteBuscado.apellidos}`;
    const nombreGrupo = grupos.find((g) => g.id_grupo === grupoSeleccionado)?.nombre_grupo || '';

    const confirmacion = window.confirm(
      `¿Confirmar matrícula de ${nombreEstudiante} en el grupo "${nombreGrupo}"?`
    );

    if (!confirmacion) return;

    const resultado = await registrarMatricula();
    if (resultado.exito) {
      // El hook ya limpia el formulario y muestra el mensaje de éxito
    }
  };

  return (
    <div className="container-fluid py-4">
      {/* Encabezado */}
      <div className="row mb-4">
        <div className="col">
          <h2 className="fw-bold mb-1">Gestión de Matrícula</h2>
          <p className="text-muted mb-0">
            Administra el proceso de inscripción de estudiantes a grupos
            {anioActivo && ` — Año lectivo: ${anioActivo.anio}`}
          </p>
        </div>
      </div>

      {/* Alertas de feedback */}
      {error && error === 'NOT_FOUND' && (
        <Alert variant="warning" dismissible>
          <strong>Estudiante no encontrado.</strong> No existe un estudiante registrado con ese
          documento de identidad.{' '}
          <Link to="/estudiantes" className="alert-link">
            Ir a Gestión de Estudiantes para registrarlo
          </Link>
        </Alert>
      )}
      {error && error !== 'NOT_FOUND' && (
        <Alert variant="danger" dismissible onClose={() => setError(null)}>
          <strong>Error:</strong> {error}
        </Alert>
      )}
      {mensajeExito && (
        <Alert
          variant="success"
          onClose={limpiarMensajeExito}
          dismissible
        >
          <strong>Éxito:</strong> {mensajeExito}
        </Alert>
      )}

      <Row>
        {/* Columna izquierda: Formulario */}
        <Col lg={5} xl={4} className="mb-4">
          {/* Buscador de estudiante */}
          <BuscadorEstudiante
            documentoBusqueda={documentoBusqueda}
            setDocumentoBusqueda={setDocumentoBusqueda}
            onBuscar={() => buscarEstudiantePorDocumento(documentoBusqueda)}
            onLimpiar={limpiarBusqueda}
            estudianteBuscado={estudianteBuscado}
            cargando={cargando}
          />

          {/* Selector de grupo */}
          <SelectorGrupo
            grupos={grupos}
            grupoSeleccionado={grupoSeleccionado}
            setGrupoSeleccionado={setGrupoSeleccionado}
            anioActivo={anioActivo}
          />

          {/* Buscador/Registro de Acudiente */}
          {estudianteBuscado && (
            <BuscadorAcudiente
              acudienteSeleccionado={acudienteSeleccionado}
              onAcudienteSeleccionado={seleccionarAcudiente}
              onAcudienteLimpiado={limpiarAcudiente}
              cargando={cargando}
            />
          )}

          {/* Resumen y botón de registro */}
          {estudianteBuscado && grupoSeleccionado && (
            <Card className="shadow-sm border-0 mb-3">
              <Card.Header className="bg-success text-white">
                <h6 className="mb-0">✅ Resumen de Matrícula</h6>
              </Card.Header>
              <Card.Body>
                <dl className="row mb-0">
                  <dt className="col-sm-5 small text-muted">Estudiante:</dt>
                  <dd className="col-sm-7 mb-2">
                    {estudianteBuscado.nombres} {estudianteBuscado.apellidos}
                  </dd>
                  <dt className="col-sm-5 small text-muted">Documento:</dt>
                  <dd className="col-sm-7 mb-2">
                    {estudianteBuscado.numero_documento_identidad}
                  </dd>
                  <dt className="col-sm-5 small text-muted">Grupo:</dt>
                  <dd className="col-sm-7 mb-2">
                    {grupos.find((g) => g.id_grupo === grupoSeleccionado)?.nombre_grupo}
                  </dd>
                  {resumenMatricula && (
                    <>
                      <dt className="col-sm-5 small text-muted">Año Escolar:</dt>
                      <dd className="col-sm-7 mb-2">
                        {resumenMatricula.anio_escolar?.anio || 'N/A'}
                        {resumenMatricula.anio_escolar?.fecha_inicio && (
                          <small className="text-muted ms-2">
                            ({new Date(resumenMatricula.anio_escolar.fecha_inicio).toLocaleDateString('es-ES')} — {new Date(resumenMatricula.anio_escolar.fecha_fin).toLocaleDateString('es-ES')})
                          </small>
                        )}
                      </dd>
                      {resumenMatricula.grupo && (
                        <>
                          <dt className="col-sm-5 small text-muted">Grado:</dt>
                          <dd className="col-sm-7 mb-2">
                            {resumenMatricula.grupo.nombre_grado}
                          </dd>
                          <dt className="col-sm-5 small text-muted">Docente Titular:</dt>
                          <dd className="col-sm-7 mb-2">
                            {resumenMatricula.grupo.nombre_docente_titular || 'Por asignar'}
                          </dd>
                          <dt className="col-sm-5 small text-muted">Cupos Disponibles:</dt>
                          <dd className="col-sm-7 mb-2">
                            <span className={`badge ${resumenMatricula.grupo.cupos_disponibles > 0 ? 'bg-success' : 'bg-danger'}`}>
                              {resumenMatricula.grupo.cupos_disponibles} de {resumenMatricula.grupo.capacidad_maxima}
                            </span>
                          </dd>
                        </>
                      )}
                      {resumenMatricula.acudiente && (
                        <>
                          <dt className="col-sm-5 small text-muted">Acudiente:</dt>
                          <dd className="col-sm-7 mb-2">
                            {resumenMatricula.acudiente.nombres} {resumenMatricula.acudiente.apellidos}
                          </dd>
                          <dt className="col-sm-5 small text-muted">Doc. Acudiente:</dt>
                          <dd className="col-sm-7 mb-2">
                            {resumenMatricula.acudiente.numero_documento_identidad}
                          </dd>
                        </>
                      )}
                      {!resumenMatricula.acudiente && (
                        <>
                          <dt className="col-sm-5 small text-muted">Acudiente:</dt>
                          <dd className="col-sm-7 mb-2">
                            <span className="badge bg-warning text-dark">Sin asignar</span>
                          </dd>
                        </>
                      )}
                      <dt className="col-sm-5 small text-muted">Fecha Matrícula:</dt>
                      <dd className="col-sm-7 mb-0">
                        {new Date(resumenMatricula.fecha_matricula).toLocaleDateString('es-ES')}
                      </dd>
                    </>
                  )}
                </dl>
              </Card.Body>
              <Card.Footer className="bg-white border-0">
                <Row className="g-2">
                  <Col>
                    <Button
                      variant="outline-secondary"
                      onClick={cargarResumenMatricula}
                      disabled={cargando}
                      className="w-100"
                    >
                      {cargando ? 'Cargando...' : 'Ver Resumen'}
                    </Button>
                  </Col>
                  <Col>
                    <Button
                      variant="success"
                      onClick={handleRegistrarMatricula}
                      disabled={cargando}
                      className="w-100"
                    >
                      {cargando ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-1" />
                          Registrando...
                        </>
                      ) : (
                        'Registrar Matrícula'
                      )}
                    </Button>
                  </Col>
                </Row>
              </Card.Footer>
            </Card>
          )}

          {/* Mensaje cuando no se ha seleccionado ambos */}
          {(!estudianteBuscado || !grupoSeleccionado) && (
            <Card className="shadow-sm border-0 mb-3">
              <Card.Body className="text-center text-muted py-4">
                <p className="mb-0">
                  {!estudianteBuscado
                    ? '🔎 Busca un estudiante para comenzar'
                    : '📚 Selecciona un grupo para continuar'}
                </p>
              </Card.Body>
            </Card>
          )}
        </Col>

        {/* Columna derecha: Tabla de matrículas */}
        <Col lg={7} xl={8}>
          <TablaMatriculas matriculas={matriculas} cargando={cargando} />
        </Col>
      </Row>
    </div>
  );
};

export default GestionMatriculaPage;
