/**
 * ARCHIVO: src/config/menuConfig.jsx
 * DESCRIPCIÓN: Configuración maestra del menú lateral.
 * ACTUALIZADO: Incluye Finanzas, SAT, POS, Inventario y RRHH.
 */
import React from 'react';
import { 
  // Iconos Generales
  LayoutDashboard, 
  ShoppingCart, 
  Package, 
  Truck, 
  Users, 
  
  // Iconos RRHH
  UserCog,       
  FileSignature,
  Clock,        
  Banknote,     
  CalendarCheck,

  // Iconos Inventario
  Store,          
  ScrollText,     
  BarChart2,      
  ArrowLeftRight, 

  // Iconos POS
  Monitor,       
  DollarSign,    
  Archive,       
  FileText,      
  BarChart,      

  // Iconos SAT (Servicio Técnico)
  Wrench,
  MonitorSmartphone, 
  PlusCircle,        
  UserCheck,         
  ClipboardCheck,    
  PackageCheck,      
  ShieldAlert,       
  ClipboardList,

  // 🔥 ICONOS FINANZAS (NUEVOS) 🔥
  Wallet,
  CreditCard,
  PieChart,
  

  BrainCircuit, TrendingUp, LineChart
} from 'lucide-react';

export const menuItems = [
  // =========================================
  // 1. DASHBOARD
  // =========================================
  { 
    id: 'dashboard', 
    label: 'Dashboard', 
    icon: <LayoutDashboard size={20} />,
    path: '/dashboard', 
    permission: null
  },

  // =========================================
  // 2. PUNTO DE VENTA
  // =========================================
  { 
    id: 'pos', 
    label: 'Punto de Venta', 
    icon: <ShoppingCart size={20} />, 
    permission: 'perm_sales',
    submenu: [
      { 
        id: 'pos_terminal', 
        label: 'Terminal venta', 
        icon: <Monitor size={16}/>,
        path: '/pos/terminal' 
      },
      { 
        id: 'pos_cash', 
        label: 'Gestión de Caja', 
        icon: <DollarSign size={16}/>,
        path: '/pos/cash' 
      },
      { 
        id: 'pos_attendance', 
        label: 'Asistencia', 
        icon: <Clock size={16}/>,
        path: '/pos/attendance'
      },
      { 
        id: 'pos_products', 
        label: 'Productos POS', 
        icon: <Archive size={16}/>,
        path: '/pos/products'
      },
      { 
        id: 'pos_clients', 
        label: 'Clientes VIP', 
        icon: <Users size={16}/>,
        path: '/pos/clients'
      },
      { 
        id: 'pos_invoices', 
        label: 'Comprobantes', 
        icon: <FileText size={16}/>,
        path: '/pos/invoices'
      },
      { 
        id: 'pos_payments', 
        label: 'Reporte Pagos', 
        icon: <DollarSign size={16}/>,
        path: '/pos/payments'
      },
      { 
        id: 'pos_reports', 
        label: 'Reportes POS', 
        icon: <BarChart size={16}/>,
        permission: 'is_superuser',
        path: '/pos/reports'
      }
    ]
  },

  // =========================================
  // 3. INVENTARIO
  // =========================================
  { 
    id: 'inventory', 
    label: 'Inventario', 
    icon: <Package size={20} />, 
    permission: 'perm_inventory',
    submenu: [
      { 
        id: 'inv_products', 
        label: 'Gestión Productos', 
        icon: <Package size={16}/>,
        path: '/inventory/inv_products' 
      },
      { 
        id: 'inv_warehouses', 
        label: 'Almacenes', 
        icon: <Store size={16}/>,
        path: '/inventory/inv_warehouses' 
      },
      { 
        id: 'inv_providers', 
        label: 'Proveedores', 
        icon: <Truck size={16}/>,
        path: '/providers' 
      },
      { 
        id: 'inv_movements', 
        label: 'Movimientos', 
        icon: <ArrowLeftRight size={16}/>,
        path: '/inventory/inv_movements' 
      },
      { 
        id: 'inv_kardex', 
        label: 'Kardex Físico/Val.', 
        icon: <ScrollText size={16}/>,
        path: '/inventory/inv_kardex' 
      },
      { 
        id: 'inv_reports', 
        label: 'Reportes Inv.', 
        icon: <BarChart2 size={16}/>,
        path: '/inventory/reports' 
      }
    ]
  },

  // =========================================
  // 4. FINANZAS (NUEVO)
  // =========================================
  { 
    id: 'finance', 
    label: 'Finanzas', 
    icon: <Wallet size={20} />, 
    permission: 'perm_finance', 
    submenu: [
      { 
        id: 'fin_expenses', 
        label: 'Gastos Operativos', 
        icon: <Wallet size={16}/>,
        path: '/finance/expenses' 
      },
      { 
        id: 'fin_payables', 
        label: 'Cuentas por Pagar', 
        icon: <CreditCard size={16}/>,
        path: '/finance/payables' 
      },
      { 
        id: 'fin_reports', 
        label: 'Resultados (P&L)', 
        icon: <PieChart size={16}/>,
        path: '/finance/reports' 
      }
    ]
  },

  // =========================================
  // 5. RRHH / PERSONAL
  // =========================================
  { 
    id: 'hr', 
    label: 'Personal', 
    icon: <Users size={20} />, 
    permission: 'perm_hr', 
    submenu: [
      { 
        id: 'hr_users', 
        label: 'Colaboradores', 
        icon: <UserCog size={16}/>,
        path: '/hr/users'
      },
      { 
        id: 'hr_contracts', 
        label: 'Gestión Contratos', 
        icon: <FileSignature size={16}/>,
        path: '/hr/contracts'
      },
      { 
        id: 'hr_schedules', 
        label: 'Conf. Horarios', 
        icon: <Clock size={16}/>,
        path: '/hr/schedules'
      },
      { 
        id: 'hr_payroll_config', 
        label: 'Conf. Nóminas', 
        icon: <Banknote size={16}/>,
        path: '/hr/payroll'
      },
      { 
        id: 'hr_attendance', 
        label: 'Reporte Asistencia', 
        icon: <CalendarCheck size={16}/>,
        path: '/hr/attendance-report'
      }
    ]
  },

  // =========================================
  // 6. SERVICIO TÉCNICO (SAT)
  // =========================================
  {
    id: 'services',
    label: 'Servicio Técnico',
    icon: <Wrench size={20} />, 
    // permission: 'perm_service', 
    submenu: [
      {
        id: 'services-list',
        label: 'Monitor de Taller',
        path: '/services', 
        icon: <MonitorSmartphone size={16} />
      },
      {
        id: 'services-new',
        label: 'Nueva Recepción',
        path: '/services/new', 
        icon: <PlusCircle size={16} />
      },
      {
        id: 'services-my-tasks',
        label: 'Mis Asignaciones',
        path: '/services/my-tasks',
        icon: <UserCheck size={16} />
      },
      {
        id: 'services-qc',
        label: 'Control de Calidad',
        path: '/services/qc', 
        icon: <ClipboardCheck size={16} />
      },
      {
        id: 'services-delivery',
        label: 'Entregas y Pagos',
        path: '/services/delivery', 
        icon: <PackageCheck size={16} />
      },
      {
        id: 'services-rma',
        label: 'Garantías (RMA)',
        path: '/services/warranties', 
        icon: <ShieldAlert size={16} />
      },
      {
        id: 'services-reports',
        label: 'Reportes y Ganancia',
        path: '/services/reports', 
        icon: <ClipboardList size={16} />
      }
      
    ]
  },
  {
    id: 'ia_predictions',
    label: 'IA Predictiva',
    icon: <BrainCircuit size={20} />,
    path: '/predicciones',
    permission: 'view_predictions', // O el permiso que uses para administradores
 submenu: [
  {
    id: 'ia-sales',
    label: 'Predicción de Ventas',
    icon: <TrendingUp size={16} />,
    path: '/predicciones/ventas'
  },
  {
    id: 'ia-scenarios',
    label: 'Simulador de Precios',
    icon: <LineChart size={16} />,
    path: '/predicciones/simulador'
  },
  // --- LOS NUEVOS MÓDULOS ---
  {
    id: 'ia-inventory',
    label: 'Reabastecimiento Inteligente',
    icon: <PackageCheck size={16} />, // Icono sugerido
    path: '/predicciones/inventario'
  },
  {
    id: 'ia-churn',
    label: 'Riesgo de Fuga',
    icon: <Users size={16} />, // Icono sugerido
    path: '/predicciones/fuga'
  }
]
  },
];