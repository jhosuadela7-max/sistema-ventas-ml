import React from 'react';
import { Edit, UserCheck, UserX, Trash2 } from 'lucide-react';

const EmployeeList = ({ employees, loading }) => {
  if (loading) {
    return <div className="p-10 text-center text-gray-500 animate-pulse">Cargando personal...</div>;
  }

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-slate-200">
        <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex justify-between items-center">
            <h3 className="text-gray-700 font-bold text-lg">Directorio de Personal</h3>
            <span className="text-xs font-bold text-blue-600 bg-blue-100 px-3 py-1 rounded-full">
                Total: {employees.length}
            </span>
        </div>
        <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
                <thead className="bg-gray-100 text-gray-600 uppercase text-xs tracking-wider">
                    <tr>
                        <th className="p-4">DNI</th>
                        <th className="p-4">Colaborador</th>
                        <th className="p-4">Cargo / Rol</th>
                        <th className="p-4">Sueldo Base</th>
                        <th className="p-4">Turno</th>
                        <th className="p-4 text-center">Estado</th>
                        <th className="p-4 text-right">Acciones</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 text-gray-700 text-sm">
                    {employees.map((emp) => (
                        <tr key={emp.id} className="hover:bg-blue-50 transition">
                            <td className="p-4 font-mono text-slate-500">{emp.dni || '---'}</td>
                            <td className="p-4">
                                <div className="font-bold text-gray-900">{emp.user?.full_name || emp.user?.first_name + ' ' + emp.user?.last_name}</div>
                                <div className="text-xs text-gray-500">{emp.user?.email}</div>
                            </td>
                            <td className="p-4">
                                <span className="bg-slate-100 text-slate-600 px-2 py-1 rounded text-xs font-bold uppercase">
                                    {emp.position}
                                </span>
                            </td>
                            <td className="p-4 text-green-600 font-bold">S/. {parseFloat(emp.base_salary).toFixed(2)}</td>
                            <td className="p-4">{emp.shift?.name || "Sin turno"}</td>
                            <td className="p-4 text-center">
                                <span className={`px-2 py-1 rounded-full text-xs font-bold flex items-center justify-center gap-1 ${emp.user?.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                    {emp.user?.is_active ? <><UserCheck size={12}/> ACTIVO</> : <><UserX size={12}/> INACTIVO</>}
                                </span>
                            </td>
                            <td className="p-4 text-right flex justify-end gap-2">
                                <button className="text-slate-400 hover:text-blue-600 transition-colors"><Edit size={18}/></button>
                                <button className="text-slate-400 hover:text-red-600 transition-colors"><Trash2 size={18}/></button>
                            </td>
                        </tr>
                    ))}
                    {employees.length === 0 && (
                        <tr>
                            <td colSpan="7" className="p-8 text-center text-gray-400 italic">No hay empleados registrados.</td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    </div>
  );
};

export default EmployeeList;