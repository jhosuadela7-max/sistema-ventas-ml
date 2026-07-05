import React, { createContext, useState, useEffect, useContext } from 'react';
import posService from '../api/posService';

export const POSContext = createContext();

export const POSProvider = ({ children }) => {
  // --- ESTADO GLOBAL DEL POS ---
  const [cashSession, setCashSession] = useState(null); // Datos de la sesión (Caja)
  const [isLoadingSession, setIsLoadingSession] = useState(true);
  
  const [cart, setCart] = useState([]); // Carrito de compras
  const [customer, setCustomer] = useState(null); // Cliente actual

  // 1. VERIFICAR SI HAY CAJA ABIERTA AL CARGAR
  useEffect(() => {
    checkSession();
  }, []);

  const checkSession = async () => {
    try {
      setIsLoadingSession(true);
      const session = await posService.getStatus();
      setCashSession(session);
    } catch (error) {
      // Si da error 404, significa que NO hay caja abierta.
      // Lo dejamos en null para que la UI muestre el modal de apertura.
      setCashSession(null); 
    } finally {
      setIsLoadingSession(false);
    }
  };

  // 2. FUNCIONES DEL CARRITO
  const addToCart = (product) => {
    setCart((prev) => {
      const exists = prev.find((item) => item.id === product.id);
      if (exists) {
        return prev.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1, subtotal: (item.quantity + 1) * item.price_sale }
            : item
        );
      }
      return [...prev, { ...product, quantity: 1, subtotal: product.price_sale }];
    });
  };

  const removeFromCart = (productId) => {
    setCart((prev) => prev.filter((item) => item.id !== productId));
  };
  
  const updateQuantity = (productId, newQty) => {
    setCart((prev) => prev.map(item => 
      item.id === productId 
        ? { ...item, quantity: newQty, subtotal: newQty * item.price_sale }
        : item
    ));
  };

  const clearCart = () => {
    setCart([]);
    setCustomer(null);
  };

  // 3. CÁLCULOS
  const totalAmount = cart.reduce((acc, item) => acc + Number(item.subtotal), 0);

  return (
    <POSContext.Provider value={{
      cashSession,
      isLoadingSession,
      checkSession, // Para recargar cuando abran caja
      cart,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      totalAmount,
      customer,
      setCustomer
    }}>
      {children}
    </POSContext.Provider>
  );
};

export const usePOS = () => useContext(POSContext);