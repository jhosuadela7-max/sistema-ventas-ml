import apiClient from '../../../api/axios';

// Obtener todas las plantillas
export const getContracts = async () => {
    // CORRECCIÓN: Agregamos '/api/v1' al inicio
    const response = await apiClient.get('/api/v1/hr/contracts/'); 
    return response.data;
};

// Crear nueva plantilla
export const createContract = async (data) => {
    // CORRECCIÓN: Agregamos '/api/v1' al inicio
    const response = await apiClient.post('/api/v1/hr/contracts/', data);
    return response.data;
};