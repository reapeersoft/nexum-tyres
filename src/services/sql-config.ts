/**
 * Configuración adicional para SQL.js WASM
 * Este archivo ayuda a resolver problemas de importación de SQL.js
 */

// Configuración para SQL.js en modo de desarrollo
if (import.meta.env.DEV) {
  // Precargar SQL.js para evitar problemas de importación
  console.log('🔧 Configurando SQL.js para desarrollo...');
}
