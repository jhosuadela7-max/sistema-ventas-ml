/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  darkMode: 'class', // IMPORTANTE: Permite controlar el tema manualmente desde React
  theme: {
    extend: {
      colors: {
        codart: {
          // --- MODO OSCURO (Tus colores originales y ajustes) ---
          bg: "#0b0f14",        // Fondo Oscuro
          panel: "#121826",     // Paneles Oscuros
          
          // --- MODO CLARO (Tus colores solicitados) ---
          light: "#FAFAF9",     // Fondo Claro (Blanco Cálido)
          lightPanel: "#FFFFFF",// Paneles Claros
          textDark: "#1e293b",  // Texto para modo claro (Slate 800 - Muy legible)

          // --- PALETA DE MARCA (Se usa en ambos modos) ---
          orange: "#ff9819",    // Naranja Vibrante
          green: "#38ff19",     // Verde Neón
          blue: "#3064f2",      // Azul Intenso
          
          // Alias semánticos para facilitar uso
          primary: "#3064f2",   
          success: "#38ff19",
          warning: "#ff9819",
        },
      },
    },
  },
  plugins: [],
}