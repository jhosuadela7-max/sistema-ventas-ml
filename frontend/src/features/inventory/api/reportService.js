import apiClient from '../../../api/axios';

const reportService = {
  getDashboardStats: async () => {
    const { data } = await apiClient.get('/products/reports/stats');
    return data;
  }
};

export default reportService;