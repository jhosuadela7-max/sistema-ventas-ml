import React, { useEffect, useState } from 'react';
import servicesApi from '../../api/servicesApi';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend 
} from 'recharts';
import { 
  TrendingUp, Users, Wrench, AlertCircle, DollarSign, Calendar 
} from 'lucide-react';

const ServiceReports = () => {
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState({
    totalEarnings: 0,
    pendingTickets: 0,
    completedTickets: 0,
    warrantyCount: 0,
    statusData: [],
    technicianData: [] 
  });

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

  useEffect(() => {
    calculateMetrics();
  }, []);

  const calculateMetrics = async () => {
    try {
      setLoading(true);
      const tickets = await servicesApi.getTickets();

      // 1. FILTROS
      const closedTickets = tickets.filter(t => t.status === 'ENTREGADO');
      const pending = tickets.filter(t => ['PENDIENTE', 'DIAGNOSTICO', 'EN_PROCESO'].includes(t.status)).length;
      const warranties = tickets.filter(t => t.intake_condition?.includes('GARANTÍA') || t.problem_description?.includes('GARANTÍA')).length;

      // 2. INGRESOS TOTALES
      const totalMoney = closedTickets.reduce((sum, t) => sum + (parseFloat(t.total_price) || 0), 0);

      // 3. GRÁFICA DE PASTEL (Estados)
      const statusCounts = tickets.reduce((acc, t) => {
        acc[t.status] = (acc[t.status] || 0) + 1;
        return acc;
      }, {});
      
      const pieData = Object.keys(statusCounts).map(key => ({
        name: key,
        value: statusCounts[key]
      }));

      // 4. GRÁFICA DE BARRAS (Productividad REAL por Técnico)
      const techStats = {};

      closedTickets.forEach(t => {
        // Obtenemos el nombre del técnico (o 'Admin' si es null)
        const techName = t.technician?.full_name || 'Admin';
        const saleAmount = parseFloat(t.total_price) || 0;

        if (!techStats[techName]) {
            techStats[techName] = { name: techName, sales: 0, tickets: 0 };
        }
        
        techStats[techName].sales += saleAmount;
        techStats[techName].tickets += 1;
      });

      // Convertimos el objeto a array para la gráfica
      const realTechData = Object.values(techStats);

      // Si no hay datos (todo en 0), mostramos vacío o un placeholder
      if (realTechData.length === 0) {
          realTechData.push({ name: 'Sin ventas', sales: 0 });
      }

      setMetrics({
        totalEarnings: totalMoney,
        pendingTickets: pending,
        completedTickets: closedTickets.length,
        warrantyCount: warranties,
        statusData: pieData,
        technicianData: realTechData // <--- AHORA USA DATOS REALES
      });

    } catch (error) {
      console.error("Error calculando reportes", error);
    } finally {
      setLoading(false);
    }
  };

  const Card = ({ title, value, icon, color }) => (
    <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 flex items-center gap-4">
      <div className={`p-4 rounded-xl ${color} text-white shadow-lg`}>
        {icon}
      </div>
      <div>
        <p className="text-sm text-gray-500 dark:text-slate-400 font-bold uppercase">{title}</p>
        <h3 className="text-2xl font-black text-gray-800 dark:text-white">{value}</h3>
      </div>
    </div>
  );

  if (loading) return <div className="p-10 text-center text-gray-400">Calculando métricas...</div>;

  return (
    <div className="p-6 min-h-screen bg-gray-50 dark:bg-slate-900 transition-colors">
      
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
          <TrendingUp className="text-green-600"/> Reportes y Ganancias
        </h1>
        <p className="text-gray-500 dark:text-slate-400">Panorama general del rendimiento de tu taller.</p>
      </div>

      {/* 1. TARJETAS DE KPI */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card 
          title="Ingresos Totales" 
          value={`S/ ${metrics.totalEarnings.toFixed(2)}`} 
          icon={<DollarSign size={24}/>} 
          color="bg-green-600"
        />
        <Card 
          title="Equipos en Taller" 
          value={metrics.pendingTickets} 
          icon={<Wrench size={24}/>} 
          color="bg-blue-600"
        />
        <Card 
          title="Reparaciones Éxito" 
          value={metrics.completedTickets} 
          icon={<Users size={24}/>} 
          color="bg-indigo-600"
        />
        <Card 
          title="Garantías (RMA)" 
          value={metrics.warrantyCount} 
          icon={<AlertCircle size={24}/>} 
          color="bg-red-500"
        />
      </div>

      {/* 2. GRÁFICAS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        
        {/* GRÁFICA DE BARRAS: PRODUCTIVIDAD REAL */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700">
          <h3 className="font-bold text-gray-700 dark:text-white mb-6 flex items-center gap-2">
            <Users size={18} className="text-blue-500"/> Ventas por Técnico (Entregados)
          </h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics.technicianData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                <XAxis dataKey="name" stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val)=> `S/${val}`}/>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
                  cursor={{ fill: '#f3f4f6' }}
                />
                <Bar dataKey="sales" name="Ventas (S/)" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* GRÁFICA DE PASTEL: ESTADOS */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700">
          <h3 className="font-bold text-gray-700 dark:text-white mb-6 flex items-center gap-2">
            <Calendar size={18} className="text-orange-500"/> Distribución de Estados
          </h3>
          <div className="h-80 w-full flex justify-center items-center">
             <ResponsiveContainer width="100%" height="100%">
               <PieChart>
                 <Pie
                   data={metrics.statusData}
                   cx="50%"
                   cy="50%"
                   innerRadius={60}
                   outerRadius={100}
                   fill="#8884d8"
                   paddingAngle={5}
                   dataKey="value"
                   label={({name, percent}) => `${name} ${(percent * 100).toFixed(0)}%`}
                 >
                   {metrics.statusData.map((entry, index) => (
                     <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                   ))}
                 </Pie>
                 <Tooltip />
                 <Legend verticalAlign="bottom" height={36}/>
               </PieChart>
             </ResponsiveContainer>
          </div>
        </div>

      </div>

    </div>
  );
};

export default ServiceReports;