import { useState, useEffect, useCallback } from 'react';
import {
  obtenerAnioActivo,
  obtenerGruposDisponibles,
  buscarEstudiante,
  obtenerResumenMatricula,
  crearMatricula,
  obtenerMatriculas,
} from '../services/matriculaApi';

/**
 * Hook personalizado para gestionar toda la lógica del módulo de matrícula.
 * Centraliza estados, carga de datos y operaciones CRUD.
 *
 * @returns {Object} Estado y funciones para gestionar la matrícula.
 */
export const useMatricula = () => {
  // Estados de datos
  const [anioActivo, setAnioActivo] = useState(null);
  const [grupos, setGrupos] = useState([]);
  const [matriculas, setMatriculas] = useState([]);
  const [estudianteBuscado, setEstudianteBuscado] = useState(null);
  const [resumenMatricula, setResumenMatricula] = useState(null);

  // Estados de UI
  const [documentoBusqueda, setDocumentoBusqueda] = useState('');
  const [grupoSeleccionado, setGrupoSeleccionado] = useState(null);
  const [acudienteSeleccionado, setAcudienteSeleccionado] = useState(null);

  // Estados de carga y error
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);
  const [mensajeExito, setMensajeExito] = useState(null);

  /**
   * Carga los datos iniciales: año activo, grupos y lista de matrículas.
   */
  const cargarDatosIniciales = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const [anio, gruposData, matriculasData] = await Promise.all([
        obtenerAnioActivo(),
        obtenerGruposDisponibles(),
        obtenerMatriculas(),
      ]);
      setAnioActivo(anio);
      setGrupos(gruposData);
      setMatriculas(matriculasData);
    } catch (err) {
      setError('No se pudieron cargar los datos iniciales. Verifica la conexión con el servidor.');
      console.error('Error cargando datos iniciales:', err);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargarDatosIniciales();
  }, [cargarDatosIniciales]);

  /**
   * Busca un estudiante por su documento.
   * @param {string} documento - Número de documento.
   */
  const buscarEstudiantePorDocumento = async (documento) => {
    if (!documento?.trim()) return;
    setCargando(true);
    setError(null);
    setEstudianteBuscado(null);
    setResumenMatricula(null);
    try {
      const data = await buscarEstudiante(documento.trim());
      setEstudianteBuscado(data);
      setDocumentoBusqueda(documento);
    } catch (err) {
      const status = err.response?.status;
      if (status === 404) {
        setError('NOT_FOUND');
      } else {
        const mensaje = err.response?.data?.detail || 'Error al buscar el estudiante.';
        setError(mensaje);
      }
    } finally {
      setCargando(false);
    }
  };

  /**
   * Obtiene el resumen de matrícula para el estudiante y grupo seleccionados.
   */
  const cargarResumenMatricula = async () => {
    if (!estudianteBuscado?.id_persona || !grupoSeleccionado) {
      setError('Selecciona un estudiante y un grupo antes de continuar.');
      return;
    }
    setCargando(true);
    setError(null);
    try {
      const data = await obtenerResumenMatricula(
        estudianteBuscado.id_persona,
        grupoSeleccionado
      );
      setResumenMatricula(data);
    } catch (err) {
      const mensaje = err.response?.data?.detail || 'Error al obtener el resumen de matrícula.';
      setError(mensaje);
    } finally {
      setCargando(false);
    }
  };

  /**
   * Envía la solicitud de matrícula al backend.
   * @param {Object} datosAdicionales - Datos extra para la matrícula.
   */
  const registrarMatricula = async (datosAdicionales = {}) => {
    if (!estudianteBuscado?.id_persona || !grupoSeleccionado) {
      setError('Debes seleccionar un estudiante y un grupo.');
      return { exito: false };
    }
    setCargando(true);
    setError(null);
    setMensajeExito(null);
    try {
      const payload = {
        id_estudiante: estudianteBuscado.id_persona,
        id_grupo: grupoSeleccionado,
        id_acudiente: acudienteSeleccionado?.id_persona || null,
        ...datosAdicionales,
      };
      await crearMatricula(payload);
      setMensajeExito('Matrícula registrada exitosamente.');
      // Limpiar formulario
      setEstudianteBuscado(null);
      setGrupoSeleccionado(null);
      setDocumentoBusqueda('');
      setResumenMatricula(null);
      // Recargar lista de matrículas Y grupos disponibles (para actualizar cupos)
      const [matriculasData, gruposData] = await Promise.all([
        obtenerMatriculas(),
        obtenerGruposDisponibles(),
      ]);
      setMatriculas(matriculasData);
      setGrupos(gruposData);
      return { exito: true };
    } catch (err) {
      const mensaje = err.response?.data?.detail || 'Error al registrar la matrícula.';
      setError(mensaje);
      return { exito: false };
    } finally {
      setCargando(false);
    }
  };

  /**
   * Limpia los mensajes de éxito.
   */
  const limpiarMensajeExito = () => setMensajeExito(null);

  /**
   * Limpia el estado de búsqueda para una nueva consulta.
   */
  const limpiarBusqueda = () => {
    setEstudianteBuscado(null);
    setDocumentoBusqueda('');
    setResumenMatricula(null);
    setAcudienteSeleccionado(null);
    setError(null);
  };

  /**
   * Establece el acudiente seleccionado.
   */
  const seleccionarAcudiente = (acudiente) => {
    setAcudienteSeleccionado(acudiente);
    setError(null);
  };

  /**
   * Limpia la selección de acudiente.
   */
  const limpiarAcudiente = () => {
    setAcudienteSeleccionado(null);
    setError(null);
  };

  return {
    // Datos
    anioActivo,
    grupos,
    matriculas,
    estudianteBuscado,
    resumenMatricula,

    // Estado de formulario
    documentoBusqueda,
    setDocumentoBusqueda,
    grupoSeleccionado,
    setGrupoSeleccionado,

    // Estados de carga y feedback
    cargando,
    error,
    setError,
    mensajeExito,

    // Acciones
    cargarDatosIniciales,
    buscarEstudiantePorDocumento,
    cargarResumenMatricula,
    registrarMatricula,
    limpiarMensajeExito,
    limpiarBusqueda,

    // Acudiente
    acudienteSeleccionado,
    seleccionarAcudiente,
    limpiarAcudiente,
  };
};

export default useMatricula;
