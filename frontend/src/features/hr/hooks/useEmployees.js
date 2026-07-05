import { useState, useEffect, useCallback } from 'react';
import { hrService } from '../api/hrService';

export const useEmployees = () => {
    const [employees, setEmployees] = useState([]);
    const [shifts, setShifts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Cargar datos (Memoizado)
    const loadData = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const [empData, shiftsData] = await Promise.all([
                hrService.getAllEmployees(),
                hrService.getShifts()
            ]);
            setEmployees(empData);
            setShifts(shiftsData);
        } catch (err) {
            console.error(err);
            setError("Error cargando datos. Revisa la consola.");
        } finally {
            setLoading(false);
        }
    }, []);

    // Cargar al iniciar
    useEffect(() => {
        loadData();
    }, [loadData]);

    // Función para crear
    const createEmployee = async (form) => {
        setLoading(true);
        try {
            await hrService.createFullEmployee(form);
            await loadData(); // Recargar lista automáticamente
            return { success: true };
        } catch (err) {
            return { success: false, error: err.response?.data?.detail || "Error al crear" };
        } finally {
            setLoading(false);
        }
    };

    return { employees, shifts, loading, error, createEmployee, refresh: loadData };
};