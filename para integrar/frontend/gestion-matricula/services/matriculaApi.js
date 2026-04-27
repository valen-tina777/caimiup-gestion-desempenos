import axios from 'axios';

const API_URL = 'http://localhost:8000/api/matricula';

/**
 * Obtiene el año escolar activo para matrícula.
 * @returns {Promise<Object>} Datos del año activo.
 */
export const obtenerAnioActivo = async () => {
  const response = await axios.get(`${API_URL}/anio-activo`);
  return response.data;
};

/**
 * Obtiene la lista de grupos disponibles para matrícula.
 * @returns {Promise<Array>} Lista de grupos disponibles.
 */
export const obtenerGruposDisponibles = async () => {
  const response = await axios.get(`${API_URL}/grupos-disponibles`);
  return response.data;
};

/**
 * Busca un estudiante por su número de documento.
 * @param {string} documento - Número de documento del estudiante.
 * @returns {Promise<Object>} Datos del estudiante encontrado.
 */
export const buscarEstudiante = async (documento) => {
  const response = await axios.get(`${API_URL}/buscar-estudiante/${documento}`);
  return response.data;
};

/**
 * Obtiene el resumen de matrícula para un estudiante y grupo específicos.
 * @param {number} id_estudiante - ID del estudiante.
 * @param {number} id_grupo - ID del grupo.
 * @returns {Promise<Object>} Resumen de la matrícula.
 */
export const obtenerResumenMatricula = async (id_estudiante, id_grupo) => {
  const response = await axios.get(`${API_URL}/resumen`, {
    params: { id_estudiante, id_grupo },
  });
  return response.data;
};

/**
 * Registra una nueva matrícula.
 * @param {Object} matriculaData - Datos de la matrícula a crear.
 * @returns {Promise<Object>} Datos de la matrícula creada.
 */
export const crearMatricula = async (matriculaData) => {
  const response = await axios.post(`${API_URL}/`, matriculaData);
  return response.data;
};

/**
 * Obtiene la lista de matrículas con paginación.
 * @param {number} [skip=0] - Cantidad de registros a omitir.
 * @param {number} [limit=50] - Cantidad máxima de registros a retornar.
 * @returns {Promise<Array>} Lista de matrículas.
 */
export const obtenerMatriculas = async (skip = 0, limit = 50) => {
  const response = await axios.get(`${API_URL}/`, {
    params: { skip, limit },
  });
  return response.data;
};

// =========================================
// FUNCIONES PARA ACUDIENTES
// =========================================

const ACUDIENTE_API_URL = 'http://localhost:8000/api/matricula/acudiente';

/**
 * Busca un acudiente por su número de documento.
 * @param {string} documento - Número de documento del acudiente.
 * @returns {Promise<Object>} Datos del acudiente encontrado.
 * @throws 404 si no existe una persona con ese documento.
 */
export const buscarAcudiente = async (documento) => {
  const response = await axios.get(`${ACUDIENTE_API_URL}/${documento}`);
  return response.data;
};

/**
 * Crea un nuevo acudiente en el sistema.
 * @param {Object} acudienteData - Datos del acudiente.
 * @returns {Promise<Object>} El acudiente creado con su id_persona.
 * @throws 409 si ya existe una persona con ese documento.
 */
export const crearAcudiente = async (acudienteData) => {
  const response = await axios.post(ACUDIENTE_API_URL, acudienteData);
  return response.data;
};
