import client from '../../../api/axios';

// DEFINICIÓN DE LA RUTA BASE DEL MÓDULO
const HR_BASE = '/hr';

export const hrService = {
  // ==========================================
  // 1. GESTIÓN DE HORARIOS (Schedules)
  // ==========================================
  getSchedules: async () => {
    const response = await client.get(`${HR_BASE}/schedules`);
    return response.data;
  },
  
  createSchedule: async (data) => {
    const response = await client.post(`${HR_BASE}/schedules`, data);
    return response.data;
  },

  updateSchedule: async (id, data) => {
    const response = await client.put(`${HR_BASE}/schedules/${id}`, data);
    return response.data;
  },

  deleteSchedule: async (id) => {
    const response = await client.delete(`${HR_BASE}/schedules/${id}`);
    return response.data;
  },

  // ==========================================
  // 2. GESTIÓN DE NÓMINAS (Payrolls)
  // ==========================================
  getPayrolls: async () => {
    const response = await client.get(`${HR_BASE}/payrolls`);
    return response.data;
  },

  createPayroll: async (data) => {
    const response = await client.post(`${HR_BASE}/payrolls`, data);
    return response.data;
  },

  updatePayroll: async (id, data) => {
    const response = await client.put(`${HR_BASE}/payrolls/${id}`, data);
    return response.data;
  },

  deletePayroll: async (id) => {
    const response = await client.delete(`${HR_BASE}/payrolls/${id}`);
    return response.data;
  },

  // ==========================================
  // 3. GESTIÓN DE CONTRATOS (Templates)
  // ==========================================
  getContracts: async () => {
    const response = await client.get(`${HR_BASE}/contracts`);
    return response.data;
  },

  createContract: async (data) => {
    const response = await client.post(`${HR_BASE}/contracts`, data);
    return response.data;
  },

  updateContract: async (id, data) => {
    const response = await client.put(`${HR_BASE}/contracts/${id}`, data);
    return response.data;
  },

  deleteContract: async (id) => {
    const response = await client.delete(`${HR_BASE}/contracts/${id}`);
    return response.data;
  },

  // ==========================================
  // 4. GESTIÓN DE COLABORADORES (Employees)
  // ==========================================
  getEmployees: async () => {
    const response = await client.get(`${HR_BASE}/employees`);
    return response.data;
  },

  createEmployee: async (data) => {
    const response = await client.post(`${HR_BASE}/employees`, data);
    return response.data;
  },

  updateEmployee: async (id, data) => {
    const response = await client.put(`${HR_BASE}/employees/${id}`, data);
    return response.data;
  },

  deleteEmployee: async (id) => {
    const response = await client.delete(`${HR_BASE}/employees/${id}`);
    return response.data;
  },

  deleteUser: async (userId) => {
    const response = await client.delete(`/auth/users/${userId}`);
    return response.data;
  },

  // ==========================================
  // 5. GESTIÓN DE ASISTENCIA (Attendance) - ¡NUEVO!
  // ==========================================
  
  // Obtener registros de hoy (para dashboard diario)
  getTodayAttendance: async () => {
    const response = await client.get(`${HR_BASE}/attendance/today`);
    return response.data;
  },

  // Obtener historial de un empleado (para calendario mensual)
  // NOTA: Si no tienes endpoint específico en backend, puedes filtrar en front
  // pero lo ideal es tener uno. Asumiremos que usas el de 'today' o crearás uno 'history'.
  // Para este ejemplo, usaremos getTodayAttendance filtrado o simulado si no hay endpoint.
  getEmployeeHistory: async (employeeId) => {
      // Si creaste el endpoint en backend úsalo: 
      // const response = await client.get(`${HR_BASE}/attendance/history/${employeeId}`);
      // Si no, por ahora retornamos el de hoy como array (temporal)
      const response = await client.get(`${HR_BASE}/attendance/today`); 
      return response.data.filter(r => r.employee_id === parseInt(employeeId));
  },

  // Operaciones del Empleado (Módulo Ventas)
  registerCheckIn: async (employeeId) => {
    const response = await client.post(`${HR_BASE}/attendance/check-in`, { 
      employee_id: employeeId,
      origin: 'SISTEMA_VENTAS' 
    });
    return response.data;
  },

  registerBreakStart: async (employeeId) => {
    const response = await client.post(`${HR_BASE}/attendance/break-start`, { employee_id: employeeId });
    return response.data;
  },

  registerBreakEnd: async (employeeId) => {
    const response = await client.post(`${HR_BASE}/attendance/break-end`, { employee_id: employeeId });
    return response.data;
  },

  registerCheckOut: async (employeeId) => {
    const response = await client.post(`${HR_BASE}/attendance/check-out`, { employee_id: employeeId });
    return response.data;
  },

  // Justificar (Vendedor)
  justifyAttendance: async (attendanceId, reason) => {
    const response = await client.put(`${HR_BASE}/attendance/justify`, {
      attendance_id: attendanceId,
      reason: reason
    });
    return response.data;
  },

  // Revisar/Aprobar (RRHH Admin)
  reviewAttendance: async (attendanceId, status) => {
    // status: 'APPROVED' | 'REJECTED'
    const response = await client.put(`${HR_BASE}/attendance/review`, {
      attendance_id: attendanceId,
      status: status
    });
    return response.data;
  }
};

export default hrService;