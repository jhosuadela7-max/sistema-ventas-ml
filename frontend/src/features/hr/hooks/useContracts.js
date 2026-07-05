import { useState, useEffect, useCallback } from 'react';
import * as contractsApi from '../api/contractsApi';

export const useContracts = () => {
    const [contracts, setContracts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchContracts = useCallback(async () => {
        setLoading(true);
        try {
            const data = await contractsApi.getContracts();
            setContracts(data);
            setError(null);
        } catch (err) {
            console.error(err);
            setError("Error al cargar plantillas.");
        } finally {
            setLoading(false);
        }
    }, []);

    const createContract = async (data) => {
        setLoading(true);
        try {
            await contractsApi.createContract(data);
            await fetchContracts(); // Recargar lista automáticamente
            return { success: true };
        } catch (err) {
            return { success: false, error: err.response?.data?.detail || "Error al guardar" };
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchContracts();
    }, [fetchContracts]);

    return { contracts, loading, error, createContract, refreshContracts: fetchContracts };
};