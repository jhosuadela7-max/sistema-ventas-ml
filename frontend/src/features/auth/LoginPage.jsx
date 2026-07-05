/**
 * ARCHIVO: src/features/auth/LoginPage.jsx
 * UBICACIÓN: src/features/auth/
 * DESCRIPCIÓN: Login corregido importando el cliente Axios configurado.
 */
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Mail, Lock, Loader2, ShieldCheck, Eye, EyeOff, ChevronRight, Cpu 
} from 'lucide-react';

// 1. IMPORTANTE: Importamos el cliente axios que YA tiene la baseURL '/api/v1'
import client from '../../api/axios'; 
import { useAuth } from '../../context/AuthContext';
import { useUI } from '../../context/UIContext';

const LoginPage = () => {
  const { user } = useAuth(); // Solo traemos 'user' para verificar sesión
  const { notify } = useUI();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Redirección si ya hay sesión
  useEffect(() => {
    if (user) navigate('/'); 
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);

    try {
      // 2. SOLUCIÓN AL 404:
      // Usamos 'client' directamente. Al estar configurado, 
      // enviará a: http://localhost:8000/api/v1/auth/login
      
      // FastAPI OAuth2 espera x-www-form-urlencoded
      const formData = new URLSearchParams();
      formData.append('username', email); // El backend espera 'username', aunque sea email
      formData.append('password', password);

      const response = await client.post('/auth/login', formData, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
      });

      // 3. ÉXITO: Guardamos token y redirigimos
      if (response.data && response.data.access_token) {
        notify("Credenciales verificadas. Accediendo...", "success");
        
        // Guardamos el token manualmente
        localStorage.setItem('codart_token', response.data.access_token);
        
        // 4. TRUCO IMPORTANTE:
        // Usamos window.location.href en lugar de navigate para forzar 
        // una recarga completa. Esto asegura que el AuthContext lea el 
        // nuevo token desde localStorage al iniciarse.
        window.location.href = '/'; 
      }

    } catch (error) {
      console.error("Error Login:", error);
      
      // Manejo de errores específicos
      if (error.response?.status === 401 || error.response?.status === 400) {
        notify("Usuario o contraseña incorrectos", "error");
      } else if (error.response?.status === 404) {
        notify("Error de ruta (404). Verifica el prefijo /api/v1", "error");
      } else {
        notify("El servidor no responde. Intenta más tarde.", "error");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-md relative z-10 animate-in fade-in zoom-in duration-700">
      
      <div className="text-center mb-10">
        <div className="w-20 h-20 bg-gradient-to-br from-[#0066ff] to-[#4f46e5] rounded-[2rem] flex items-center justify-center mx-auto shadow-[0_0_30px_rgba(0,102,255,0.3)] mb-6 border border-white/10 ring-4 ring-[#0066ff]/5">
          <ShieldCheck size={42} className="text-white" strokeWidth={2.5} />
        </div>
        <h1 className="text-5xl font-black text-white tracking-tighter uppercase italic leading-none">
          CODART <span className="text-[#ccff00]">ERP</span>
        </h1>
        <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.5em] mt-4 animate-pulse italic">
          Secure Access Protocol v1.0.0
        </p>
      </div>

      <div className="bg-[#1e293b] border border-slate-800 p-10 rounded-[3rem] shadow-2xl relative overflow-hidden group hover:border-slate-700 transition-colors duration-500">
        <form onSubmit={handleSubmit} className="space-y-6">
          
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
              <Cpu size={12} className="text-[#0066ff]" /> Usuario
            </label>
            <div className="relative group/input">
              <Mail className="absolute left-5 top-4 text-slate-500 group-focus-within/input:text-[#0066ff] transition-colors" size={18} />
              <input 
                type="email" required autoComplete="username"
                placeholder="admin@codart.com"
                className="w-full bg-[#0f172a] border border-slate-800 rounded-2xl py-4 pl-14 pr-6 text-white outline-none focus:border-[#0066ff] transition-all font-medium"
                value={email} onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
              <Lock size={12} className="text-[#ccff00]" /> Contraseña
            </label>
            <div className="relative group/input">
              <Lock className="absolute left-5 top-4 text-slate-500 group-focus-within/input:text-[#ccff00] transition-colors" size={18} />
              <input 
                type={showPassword ? "text" : "password"} required autoComplete="current-password"
                placeholder="••••••••"
                className="w-full bg-[#0f172a] border border-slate-800 rounded-2xl py-4 pl-14 pr-14 text-white outline-none focus:border-[#ccff00] transition-all font-medium"
                value={password} onChange={(e) => setPassword(e.target.value)}
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-5 top-4 text-slate-600 hover:text-white transition-colors">
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button 
            type="submit" disabled={isSubmitting}
            className="w-full bg-[#0066ff] hover:bg-blue-600 text-white font-black py-5 rounded-2xl shadow-[0_0_20px_rgba(0,102,255,0.3)] uppercase tracking-[0.2em] text-xs flex items-center justify-center gap-3 transition-all active:scale-[0.98] disabled:opacity-50 mt-4"
          >
            {isSubmitting ? <Loader2 size={18} className="animate-spin" /> : <>INGRESAR <ChevronRight size={16} /></>}
          </button>

        </form>
      </div>
      
      <footer className="mt-12 text-center">
        <p className="text-[9px] text-slate-700 font-bold uppercase tracking-[0.3em]">DH IMPORT SYSTEMS • SECURITY</p>
      </footer>
    </div>
  );
};

export default LoginPage;