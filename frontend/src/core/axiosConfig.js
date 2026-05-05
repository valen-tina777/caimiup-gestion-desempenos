// frontend/src/core/axiosConfig.js
import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:8000/api'
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

/**
 * Extrae /modulo/funcionalidad de la ruta del archivo
 * @param {string} metaUrl - Pasar siempre import.meta.url
 */
export const getModuleBase = (metaUrl) => {
    try {
        const url = new URL(metaUrl);
        const pathSegments = url.pathname.split('/');
        
        // Buscamos la carpeta 'modules'
        const modulesIdx = pathSegments.indexOf('modules');
        
        if (modulesIdx !== -1 && pathSegments[modulesIdx + 2]) {
            const modulo = pathSegments[modulesIdx + 1];
            const funcionalidad = pathSegments[modulesIdx + 2];
            return `/${modulo}/${funcionalidad}`;
        }
    } catch (e) {
        console.error("Error al generar BASE dinámica:", e);
    }
    return ''; // Fallback
}

export default api