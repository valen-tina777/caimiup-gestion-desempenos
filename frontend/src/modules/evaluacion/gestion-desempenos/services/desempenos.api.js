import axios from 'axios';

const API_URL = 'http://127.0.0.1:8000';

export const obtenerDesempenios = async (idAsignatura) => {
    try {
        // Llama al endpoint GET /asignatura/{id}
        const response = await axios.get(`${API_URL}/evaluacion/desempenos/asignatura/${idAsignatura}`);
        return response.data;
    } catch (error) {
        console.error("Error cargando desempeños:", error);
        return [];
    }
};

export const crearDesempenio = async (desempenio) => {
    try {
        const response = await axios.post(`${API_URL}/evaluacion/desempenos/`, desempenio);
        return response.data;
    } catch (error) {
        throw error; // Lanzamos el error para que la Pantalla muestre la alerta
    }
};

export const eliminarDesempenio = async (id) => {
    await axios.delete(`${API_URL}/evaluacion/desempenos/${id}`);
};

export const editarDesempenio = async (id, datos) => {
    await axios.put(`${API_URL}/evaluacion/desempenos/${id}`, datos);
};

// ... (imports y URL base)

// ... (funciones anteriores obtener, crear, editar, eliminar)

// --- AGREGAR NUEVAS ---
export const asignarPeriodo = async (datos) => {
    await axios.post(`${API_URL}/evaluacion/desempenos/asignar`, datos);
};

export const quitarPeriodo = async (datos) => {
    await axios.post(`${API_URL}/evaluacion/desempenos/quitar`, datos);
};

export const obtenerAsignados = async (grupo, periodo) => {
    const response = await axios.get(`${API_URL}/evaluacion/desempenos/asignados/?grupo=${grupo}&periodo=${periodo}`);
    return response.data;
};


// export const obtenerAsignaturas = async () => {
//     try {
//         const response = await axios.get('http://localhost:8000/evaluacion/desempenos/asignaturas'); 
//         return response.data;
//     } catch (error) {
//         console.error("Error al cargar las asignaturas:", error);
//         return [];
//     }
// };

// Le agregamos el idProfesor como parámetro


export const obtenerAsignaturas = async (idProfesor) => {
    try {
        // Le pasamos el ID al backend en la URL (Query Parameter)
        const response = await axios.get(`http://localhost:8000/evaluacion/desempenos/asignaturas?profesor_id=${idProfesor}`); 
        return response.data;
    } catch (error) {
        console.error("Error al cargar las asignaturas del profesor:", error);
        return [];
    }
};