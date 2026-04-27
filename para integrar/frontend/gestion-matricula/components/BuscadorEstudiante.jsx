import React from 'react';
import { Form, InputGroup, Button, Card, Badge } from 'react-bootstrap';

/**
 * Componente para buscar estudiantes por documento.
 *
 * @param {string} documentoBusqueda - Valor actual del input.
 * @param {function} setDocumentoBusqueda - Setter para el valor del input.
 * @param {function} onBuscar - Función que ejecuta la búsqueda.
 * @param {function} onLimpiar - Función que limpia la búsqueda.
 * @param {Object|null} estudianteBuscado - Datos del estudiante encontrado.
 * @param {boolean} cargando - Estado de carga.
 */
const BuscadorEstudiante = ({
  documentoBusqueda,
  setDocumentoBusqueda,
  onBuscar,
  onLimpiar,
  estudianteBuscado,
  cargando,
}) => {
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && documentoBusqueda.trim()) {
      onBuscar();
    }
  };

  return (
    <Card className="shadow-sm border-0 mb-3">
      <Card.Header className="bg-primary text-white">
        <h6 className="mb-0">🔍 Buscador de Estudiante</h6>
      </Card.Header>
      <Card.Body>
        <InputGroup className="mb-3">
          <Form.Control
            type="text"
            placeholder="Ingrese número de documento del estudiante"
            value={documentoBusqueda}
            onChange={(e) => setDocumentoBusqueda(e.target.value)}
            onKeyDown={handleKeyDown}
            aria-label="Documento del estudiante"
          />
          <Button
            variant="primary"
            onClick={onBuscar}
            disabled={cargando || !documentoBusqueda.trim()}
          >
            {cargando ? (
              <>
                <span className="spinner-border spinner-border-sm me-1" role="status" />
                Buscando...
              </>
            ) : (
              'Buscar'
            )}
          </Button>
          {estudianteBuscado && (
            <Button variant="outline-secondary" onClick={onLimpiar}>
              Limpiar
            </Button>
          )}
        </InputGroup>

        {estudianteBuscado && (
          <Card className="border-success bg-success-subtle mt-2">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <h6 className="text-success mb-1">
                    {estudianteBuscado.nombres} {estudianteBuscado.apellidos}
                  </h6>
                  <p className="mb-0 text-muted small">
                    Documento: <strong>{estudianteBuscado.numero_documento_identidad}</strong>
                  </p>
                  {estudianteBuscado.email && (
                    <p className="mb-0 text-muted small">
                      Email: {estudianteBuscado.email}
                    </p>
                  )}
                </div>
                <Badge bg="success">Encontrado</Badge>
              </div>
            </Card.Body>
          </Card>
        )}
      </Card.Body>
    </Card>
  );
};

export default BuscadorEstudiante;
