import apiClient from '../../../api/axios';

export const financeService = {
  // --- CATEGORIES ---
  getCategories: async () => {
    const response = await apiClient.get('/finance/categories');
    return response.data;
  },
  
  // --- GASTOS ---
  // Modificamos para aceptar un ID de sesión opcional
  getExpenses: async (sessionId = null) => {
    // Si hay ID, lo agregamos a la URL
    const url = sessionId 
      ? `/finance/expenses?pos_session_id=${sessionId}` 
      : '/finance/expenses';
      
    const response = await apiClient.get(url);
    return response.data;
  },
  
  createExpense: async (expenseData) => {
    const response = await apiClient.post('/finance/expenses', expenseData);
    return response.data;
  },

  // --- PROVIDERS (UPDATED) ---
  // Uses the new specific endpoint to fetch ID and Name only
  getProviders: async () => {
    try {
      const response = await apiClient.get('/finance/providers-list'); 
      return response.data;
    } catch (error) {
      console.warn("Could not load providers, using empty list.", error);
      return []; 
    }
  },

  // --- ACCOUNTS PAYABLE ---
  getPayables: async (pendingOnly = false) => {
    const response = await apiClient.get(`/finance/payables?pending_only=${pendingOnly}`);
    return response.data;
  },

  createPayable: async (payableData) => {
    const response = await apiClient.post('/finance/payables', payableData);
    return response.data;
  },

// ...
  // --- EXTRAS ---
  getActiveSession: async () => {
    try {
      // 🔥 CORRECCIÓN: Cambiamos la URL a la que acabamos de crear
      // Antes: '/pos/sessions/my-active'
      const response = await apiClient.get('/finance/check-open-session'); 
      return response.data; 
    } catch (error) {
      // Si da 404 (no hay sesión), retornamos null y el check se deshabilita
      return null;
    }
  },
// ...

  // --- REPORTS ---
  getFinancialSummary: async () => {
    const response = await apiClient.get('/finance/summary');
    return response.data;
  },

  getBalanceHistory: async (days = 7) => {
    const response = await apiClient.get(`/finance/stats/balance-history?days=${days}`);
    return response.data;
  }
};