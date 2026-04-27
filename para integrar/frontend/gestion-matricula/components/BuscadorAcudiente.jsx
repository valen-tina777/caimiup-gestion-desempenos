import React, { useState } from 'react';
import { Card, InputGroup, Form, Button, Badge, Modal, Alert } from 'react-bootstrap';
import { buscarAcudiente, crearAcudiente } from '../services/matriculaApi';

/**
 * Componente para buscar o registrar un acudiente.
 */
const BuscadorAcudiente = ({
  acudienteSeleccionado,
  onAcudienteSeleccionado,
  onAcudienteLimpiado,
  cargando,
}) => {
  const [documentoBusqueda, setDocumentoBusqueda] = useState('');
  const [error, setError] = useState(null);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [cargandoBusqueda, setCargandoBusqueda] = useState(false);

  const [formData, setFormData] = useState({
    tipo_documento_identidad: 'CC',
    numero_documento_identidad: '',
    nombres: '',
    apellidos: '',
    fecha_nacimiento: '',
    telefono: '',
    email: '',
  });

  const handleBuscar = async () => {
    if (!documentoBusqueda.trim()) return;
    setCargandoBusqueda(true);
    setError(null);
    setMostrarFormulario(false);

    try {
      const data = await buscarAcudiente(documentoBusqueda.trim());
      onAcudienteSeleccionado(data);
      setDocumentoBusqueda(data.numero_documento_identidad);
    } catch (err) {
      const status = err.response?.status;
      if (status === 404) {
        setError('No se encontró una persona con ese documento. Puede registrar un nuevo acudiente.');
        setMostrarFormulario(true);
        setFormData((prev) => ({
          ...prev,
          numero_documento_identidad: documentoBusqueda.trim(),
        }));
      } else {
        const mensaje = err.response?.data?.detail || 'Error al buscar el acudiente.';
        setError(mensaje);
      }
    } finally {
      setCargandoBusqueda(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && documentoBusqueda.trim() && !mostrarFormulario) {
      handleBuscar();
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCrearAcudiente = async () => {
    if (!formData.nombres.trim() || !formData.apellidos.trim() || !formData.fecha_nacimiento) {
      setError('Los campos nombres, apellidos y fecha de nacimiento son obligatorios.');
      return;
    }

    setCargandoBusqueda(true);
    setError(null);

    try {
      const payload = {
        tipo_documento_identidad: formData.tipo_documento_identidad,
        numero_documento_identidad: formData.numero_documento_identidad.trim(),
        nombres: formData.nombres.trim(),
        apellidos: formData.apellidos.trim(),
        fecha_nacimiento: formData.fecha_nacimiento,
        telefono: formData.telefono.trim() || undefined,
        email: formData.email.trim() || undefined,
      };

      const data = await crearAcudiente(payload);
      onAcudienteSeleccionado(data);
      setMostrarFormulario(false);
      setDocumentoBusqueda(data.numero_documento_identidad);
      setFormData({
        tipo_documento_identidad: 'CC',
        numero_documento_identidad: '',
        nombres: '',
        apellidos: '',
        fecha_nacimiento: '',
        telefono: '',
        email: '',
      });
    } catch (err) {
      const status = err.response?.status;
      if (status === 409) {
        setError('Ya existe una persona con ese documento. Intente buscarla en lugar de crearla.');
      } else if (status === 422) {
        setError('Datos inválidos. Verifique que todos los campos sean correctos.');
      } else {
        const mensaje = err.response?.data?.detail || 'Error al crear el acudiente.';
        setError(mensaje);
      }
    } finally {
      setCargandoBusqueda(false);
    }
  };

  const handleLimpiar = () => {
    setDocumentoBusqueda('');
    setError(null);
    setMostrarFormulario(false);
    onAcudienteLimpiado();
    setFormData({
      tipo_documento_identidad: 'CC',
      numero_documento_identidad: '',
      nombres: '',
      apellidos: '',
      fecha_nacimiento: '',
      telefono: '',
      email: '',
    });
  };

  return (
    <>
      <Card className="shadow-sm border-0 mb-3">
        <Card.Header className="bg-success text-white d-flex justify-content-between align-items-center">
          <h6 className="mb-0">👤 Acudiente</h6>
          {acudienteSeleccionado && (
            <Badge bg="success">Seleccionado</Badge>
          )}
        </Card.Header>
        <Card.Body>
          {error && (
            <Alert variant="warning" dismissible onClose={() => setError(null)} className="mb-3">
              <small>{error}</small>
            </Alert>
          )}

          <InputGroup className="mb-3">
            <Form.Control
              type="text"
              placeholder="Documento del acudiente"
              value={documentoBusqueda}
              onChange={(e) => setDocumentoBusqueda(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={cargandoBusqueda || cargando}
              aria-label="Documento del acudiente"
            />
            <Button
              variant="info"
              onClick={handleBuscar}
              disabled={cargandoBusqueda || cargando || !documentoBusqueda.trim()}
            >
              {cargandoBusqueda ? (
                <span className="spinner-border spinner-border-sm" />
              ) : (
                'Buscar'
              )}
            </Button>
            {acudienteSeleccionado && (
              <Button variant="outline-secondary" onClick={handleLimpiar}>
                ✕
              </Button>
            )}
          </InputGroup>

          {acudienteSeleccionado && (
            <Card className="border-success bg-success-subtle">
              <Card.Body>
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <h6 className="text-success mb-1">
                      {acudienteSeleccionado.nombres} {acudienteSeleccionado.apellidos}
                    </h6>
                    <p className="mb-0 text-muted small">
                      Documento: <strong>{acudienteSeleccionado.numero_documento_identidad}</strong>
                    </p>
                    {acudienteSeleccionado.telefono && (
                      <p className="mb-0 text-muted small">
                        Tel: {acudienteSeleccionado.telefono}
                      </p>
                    )}
                    {acudienteSeleccionado.email && (
                      <p className="mb-0 text-muted small">
                        Email: {acudienteSeleccionado.email}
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

      {/* Modal para crear acudiente */}
      <Modal show={mostrarFormulario} onHide={() => { setMostrarFormulario(false); setError(null); }} centered>
        <Modal.Header closeButton>
          <Modal.Title>Registrar Nuevo Acudiente</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {error && (
            <Alert variant="danger" dismissible onClose={() => setError(null)}>
              <small>{error}</small>
            </Alert>
          )}
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Tipo de Documento</Form.Label>
              <Form.Select
                name="tipo_documento_identidad"
                value={formData.tipo_documento_identidad}
                onChange={handleInputChange}
              >
                <option value="CC">Cédula de Ciudadanía (CC)</option>
                <option value="TI">Tarjeta de Identidad (TI)</option>
                <option value="CE">Cédula de Extranjería (CE)</option>
                <option value="PA">Pasaporte (PA)</option>
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Número de Documento</Form.Label>
              <Form.Control
                type="text"
                name="numero_documento_identidad"
                value={formData.numero_documento_identidad}
                onChange={handleInputChange}
                readOnly
                className="bg-light"
              />
              <Form.Text className="text-muted">
                Completado automáticamente con su búsqueda.
              </Form.Text>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Nombres *</Form.Label>
              <Form.Control
                type="text"
                name="nombres"
                value={formData.nombres}
                onChange={handleInputChange}
                maxLength={50}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Apellidos *</Form.Label>
              <Form.Control
                type="text"
                name="apellidos"
                value={formData.apellidos}
                onChange={handleInputChange}
                maxLength={50}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Fecha de Nacimiento *</Form.Label>
              <Form.Control
                type="date"
                name="fecha_nacimiento"
                value={formData.fecha_nacimiento}
                onChange={handleInputChange}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Teléfono</Form.Label>
              <Form.Control
                type="tel"
                name="telefono"
                value={formData.telefono}
                onChange={handleInputChange}
                maxLength={20}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                maxLength={100}
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={() => { setMostrarFormulario(false); setError(null); }}>
            Cancelar
          </Button>
          <Button
            variant="primary"
            onClick={handleCrearAcudiente}
            disabled={cargandoBusqueda || cargando}
          >
            {cargandoBusqueda ? (
              <>
                <span className="spinner-border spinner-border-sm me-1" />
                Registrando...
              </>
            ) : (
              'Registrar Acudiente'
            )}
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default BuscadorAcudiente;
