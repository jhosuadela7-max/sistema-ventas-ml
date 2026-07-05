/**
 * ARCHIVO: src/context/AuthContext.jsx
 * UBICACIÓN: frontend/src/context/
 * DESCRIPCIÓN: Gestión de sesión conectada al backend FastAPI usando el cliente Axios centralizado.
 */
import React, { createContext, useContext, useState, useEffect } from 'react';
// 1. IMPORTANTE: Usamos la instancia configurada que ya tiene la baseURL '/api/v1'
import client from '../api/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // 2. Al cargar la web, recuperamos la sesión
  useEffect(() => {
    const recoverSession = async () => {
      const token = localStorage.getItem('codart_token');
      
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        // El cliente ya añade '/api/v1', así que la ruta final es:
        // http://localhost:8000/api/v1/auth/me
        const res = await client.get('/auth/me');
        setUser(res.data);
      } catch (e) {
        console.error("Sesión expirada o inválida:", e);
        // Si falla, limpiamos
        localStorage.removeItem('codart_token');
        localStorage.removeItem('codart_user');
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    recoverSession();
  }, []);

  // 3. Función de Login Real
  const login = async (email, password) => {
    try {
      // Formato para FastAPI OAuth2 (x-www-form-urlencoded)
      const formData = new URLSearchParams();
      formData.append('username', email);
      formData.append('password', password);

      // Enviamos credenciales
      const res = await client.post('/auth/login', formData, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
      });

      // Guardamos Token
      const { access_token } = res.data;
      localStorage.setItem('codart_token', access_token);
      
      // Obtenemos perfil actualizado inmediatamente
      const profile = await client.get('/auth/me');
      
      // Actualizamos estado y localStorage de respaldo
      setUser(profile.data);
      localStorage.setItem('codart_user', JSON.stringify(profile.data));
      
      return { success: true };
    } catch (e) {
      const errorMsg = e.response?.data?.detail || "Error de conexión con el servidor";
      return { success: false, message: errorMsg };
    }
  };

  // 4. Función de Logout
  const logout = () => {
    setUser(null);
    localStorage.removeItem('codart_token');
    localStorage.removeItem('codart_user');
    // Forzamos la recarga para limpiar estados de memoria
    window.location.href = '/login';
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  return context;
};

export default AuthProvider;