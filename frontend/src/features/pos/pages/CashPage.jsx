import React, { useState, useEffect } from 'react';
import { usePOS } from '../context/POSContext';
import { useAuth } from '../../../context/AuthContext'; 
import { useNavigate } from 'react-router-dom';

// Importamos el servicio de Finanzas
import { financeService } from '../../finance/services/financeService';

import CloseCashModal from '../components/Cash/CloseCashModal';
import OpenCashModal from '../components/Cash/OpenCashModal'; 
// 🔥 CORRECCIÓN: Agregué 'Plus' a los imports
import { DollarSign, AlertTriangle, TrendingUp, TrendingDown, Wallet, Lock, QrCode, CreditCard, EyeOff, ShieldCheck, X, CheckSquare, Square, Plus } from 'lucide-react';

const CashPage = () => {
  const { cashSession, isLoadingSession } = usePOS();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [showCloseModal, setShowCloseModal] = useState(false);
  const [showOpenModal, setShowOpenModal] = useState(false);
  const [showPreCloseCheck, setShowPreCloseCheck] = useState(false);

  // Estado para guardar el total de gastos de esta sesión
  const [sessionExpenses, setSessionExpenses] = useState(0);

  // Estado para el Checkbox de confirmación obligatoria
  const [expensesConfirmed, setExpensesConfirmed] = useState(false);

  const isManager = user?.role === 'Admin' || user?.role === 'Super Admin' || user?.is_superuser;

  // --- Cargar gastos de esta sesión ---
  useEffect(() => {
    const loadSessionExpenses = async () => {
      if (cashSession?.id) {
        try {
          const expenses = await financeService.getExpenses(cashSession.id);
          const total = expenses.reduce((sum, item) => sum + parseFloat(item.amount), 0);
          setSessionExpenses(total);
        } catch (error) {
          console.error("Error calculando gastos de caja", error);
        }
      }
    };
    loadSessionExpenses();
  }, [cashSession]);

  // Loading...
  if (isLoadingSession) {
    return (
      <div className="flex items-center justify-center h-full text-slate-500 animate-pulse">
        <p>Sincronizando caja...</p>
      </div>
    );
  }

  // Caja Cerrada...
  if (!cashSession) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-10 text-center">
        <div className="bg-orange-100 p-8 rounded-full mb-6">
          <Lock size={64} className="text-orange-500" />
        </div>
        <h2 className="text-4xl font-black text-slate-800 mb-3">Caja Cerrada</h2>
        <button onClick={() => setShowOpenModal(true)} className="bg-blue-600 text-white px-10 py-4 rounded-2xl font-black shadow-lg hover:scale-105 transition-all">
           ABRIR TURNO AHORA
        </button>
        {showOpenModal && <OpenCashModal isOpen={true} onClose={() => setShowOpenModal(false)} />} 
      </div>
    );
  }

  // --- CÁLCULOS ---
  const openingAmount = parseFloat(cashSession.opening_amount) || 0;
  const salesCash = parseFloat(cashSession.total_sales_cash) || 0;
  
  // (Fondo + Ventas Efectivo) - GASTOS
  const expectedPhysicalTotal = (openingAmount + salesCash) - sessionExpenses; 
  
  const salesYape = parseFloat(cashSession.total_sales_yape) || 0;
  const salesCard = parseFloat(cashSession.total_sales_card) || 0;
  const totalGlobalSales = salesCash + salesYape + salesCard;

  const renderAmount = (amount, colorClass = "") => {
    if (isManager) return <span className={colorClass}>S/ {amount.toFixed(2)}</span>;
    return <span className="text-slate-400 tracking-widest text-2xl mt-1 select-none">••••••</span>;
  };

  return (
    <div className="p-6 lg:p-10 max-w-7xl mx-auto h-full overflow-y-auto animate-in fade-in custom-scrollbar">
      
      {/* HEADER */}
      <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white flex items-center gap-3">
            <Wallet className="text-blue-600" size={32} /> Gestión de Caja
          </h1>
          <p className="text-slate-500 flex items-center gap-2 mt-2 font-medium">
             <span className="w-2 h-2 rounded-full bg-green-500"></span> Turno activo
          </p>
        </div>
        
        {isManager && (
            <div className="bg-blue-600 text-white px-6 py-3 rounded-2xl shadow-lg text-right">
                <p className="text-[10px] font-bold opacity-80 uppercase tracking-widest">Venta Total</p>
                <p className="text-2xl font-black">S/ {totalGlobalSales.toFixed(2)}</p>
            </div>
        )}
      </header>

      {/* --- SECCIÓN 1: DINERO FÍSICO --- */}
      <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-4">Control de Efectivo</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        
        {/* 1. Fondo Inicial */}
        <div className="bg-white dark:bg-slate-800 p-5 rounded-3xl shadow-sm border border-slate-100">
          <div className="flex items-center gap-2 mb-2">
            <div className="p-1.5 bg-blue-50 rounded-lg text-blue-600"><DollarSign size={16}/></div>
            <span className="font-bold text-[10px] uppercase text-slate-400">Fondo Inicial</span>
          </div>
          <p className="text-2xl font-black text-slate-800 dark:text-white">S/ {openingAmount.toFixed(2)}</p>
        </div>

        {/* 2. Entradas (Ventas) */}
        <div className="bg-white dark:bg-slate-800 p-5 rounded-3xl shadow-sm border border-slate-100">
          <div className="flex items-center gap-2 mb-2">
            <div className="p-1.5 bg-green-50 rounded-lg text-green-600"><TrendingUp size={16}/></div>
            <span className="font-bold text-[10px] uppercase text-slate-400">Entradas</span>
          </div>
          <p className="text-2xl font-black text-green-600">
             {renderAmount(salesCash, "text-green-600")}
          </p>
        </div>

        {/* 3. SALIDAS (GASTOS) */}
        <div className="bg-white dark:bg-slate-800 p-5 rounded-3xl shadow-sm border border-red-100 ring-1 ring-red-50">
          <div className="flex items-center gap-2 mb-2">
            <div className="p-1.5 bg-red-50 rounded-lg text-red-600"><TrendingDown size={16}/></div>
            <span className="font-bold text-[10px] uppercase text-red-400">Salidas / Gastos</span>
          </div>
          <p className="text-2xl font-black text-red-500">
             - S/ {sessionExpenses.toFixed(2)}
          </p>
        </div>

        {/* 4. Total Esperado */}
        <div className="bg-slate-100 dark:bg-slate-900 p-5 rounded-3xl border border-slate-200">
           <div className="flex items-center gap-2 mb-2">
            <div className="p-1.5 bg-slate-200 rounded-lg text-slate-600"><Lock size={16}/></div>
            <span className="font-bold text-[10px] uppercase text-slate-500">En Caja (Efectivo)</span>
          </div>
          <p className="text-3xl font-black text-slate-800 dark:text-white">
             {renderAmount(expectedPhysicalTotal)}
          </p>
        </div>

      </div>

      {/* --- SECCIÓN 2: DINERO DIGITAL --- */}
      <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-4">Pagos Digitales</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
        <div className="bg-[#742384] text-white p-6 rounded-3xl shadow-lg relative overflow-hidden flex justify-between items-center">
          <div>
              <div className="flex items-center gap-2 mb-1 opacity-90">
                 <QrCode size={18}/> <span className="text-xs font-bold uppercase">Yape / Plin</span>
              </div>
              <p className="text-3xl font-black">{isManager ? `S/ ${salesYape.toFixed(2)}` : '••••••'}</p>
          </div>
        </div>

        <div className="bg-slate-800 text-white p-6 rounded-3xl shadow-lg relative overflow-hidden flex justify-between items-center">
          <div>
              <div className="flex items-center gap-2 mb-1 opacity-90">
                 <CreditCard size={18}/> <span className="text-xs font-bold uppercase">Tarjetas</span>
              </div>
              <p className="text-3xl font-black">{isManager ? `S/ ${salesCard.toFixed(2)}` : '••••••'}</p>
          </div>
        </div>
      </div>

      {/* SECCIÓN DE CIERRE */}
      <div className="bg-slate-900 rounded-[2.5rem] p-8 text-center shadow-2xl flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="text-left max-w-xl">
                <h3 className="text-2xl font-bold text-white mb-2">Cierre de Turno</h3>
                <p className="text-slate-400 text-sm">
                   Asegúrate de registrar todos los gastos antes de contar el dinero.
                </p>
            </div>
            
            <button 
            onClick={() => {
                setExpensesConfirmed(false); // Reseteamos el check al abrir
                setShowPreCloseCheck(true);
            }}
            className="bg-red-600 hover:bg-red-500 text-white px-8 py-4 rounded-2xl font-black text-sm uppercase tracking-widest shadow-lg transition-all hover:scale-105 active:scale-95 flex items-center gap-3"
            >
            <AlertTriangle size={20} />
            REALIZAR ARQUEO {isManager ? '' : 'CIEGO'}
            </button>
      </div>

      <CloseCashModal isOpen={showCloseModal} onClose={() => setShowCloseModal(false)} />
      
      {/* 🔥 CHECKLIST PRE-CIERRE OBLIGATORIO 🔥 */}
      {showPreCloseCheck && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in">
            <div className="bg-white dark:bg-slate-800 w-full max-w-lg rounded-3xl p-8 shadow-2xl relative border-4 border-red-500">
                <button onClick={() => setShowPreCloseCheck(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600">
                    <X size={24}/>
                </button>
                
                <div className="flex flex-col items-center mb-6 text-center">
                    <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center text-red-600 mb-4 animate-bounce">
                        <AlertTriangle size={32}/>
                    </div>
                    <h3 className="text-2xl font-black text-slate-800 dark:text-white">¡ALTO AHÍ! ✋</h3>
                    <p className="text-slate-500 mt-2">
                        Si tienes gastos sin registrar, el arqueo saldrá con <b>FALTANTE DE DINERO</b> y será descontado.
                    </p>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 mb-6">
                     <p className="text-sm font-bold text-slate-700 mb-2">Resumen Actual:</p>
                     <div className="flex justify-between items-center text-sm">
                        <span>Gastos Registrados:</span>
                        <span className="font-black text-red-600">- S/ {sessionExpenses.toFixed(2)}</span>
                     </div>
                     <button 
                        onClick={() => { setShowPreCloseCheck(false); navigate('/finance/expenses'); }} 
                        className="w-full mt-3 py-2 bg-white border-2 border-slate-200 text-slate-700 font-bold rounded-lg hover:border-blue-500 hover:text-blue-600 transition-colors flex items-center justify-center gap-2"
                     >
                        <Plus size={16}/> TENGO MÁS GASTOS POR REGISTRAR
                     </button>
                </div>

                {/* --- CHECKBOX OBLIGATORIO --- */}
                <div 
                    onClick={() => setExpensesConfirmed(!expensesConfirmed)}
                    className="flex items-start gap-3 p-3 rounded-xl cursor-pointer hover:bg-slate-50 transition-colors select-none mb-6"
                >
                    <div className={`mt-0.5 transition-colors ${expensesConfirmed ? 'text-blue-600' : 'text-slate-300'}`}>
                        {expensesConfirmed ? <CheckSquare size={24} weight="fill"/> : <Square size={24}/>}
                    </div>
                    <p className="text-sm text-slate-600 leading-tight">
                        Declaro bajo responsabilidad que <b>YA REGISTRÉ TODOS LOS GASTOS</b> y estoy listo para contar el dinero.
                    </p>
                </div>

                {/* BOTÓN BLOQUEADO HASTA MARCAR EL CHECK */}
                <button 
                    disabled={!expensesConfirmed}
                    onClick={() => { setShowPreCloseCheck(false); setShowCloseModal(true); }} 
                    className={`w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all
                        ${expensesConfirmed 
                            ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg cursor-pointer transform hover:scale-105' 
                            : 'bg-slate-200 text-slate-400 cursor-not-allowed'}
                    `}
                >
                    {expensesConfirmed ? 'CONTINUAR AL CONTEO' : 'CONFIRMA ARRIBA PRIMERO'}
                </button>
            </div>
        </div>
      )}

    </div>
  );
};

export default CashPage;