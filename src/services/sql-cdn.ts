/**
 * Configuración alternativa para SQL.js usando CDN directo
 * Esta implementación evita problemas de importación de módulos
 */

import type { SQLJSStatic } from './sql-types';

export const loadSqlJsFromCDN = async (): Promise<SQLJSStatic> => {
  return new Promise((resolve, reject) => {
    // Verificar si ya está cargado
    if (window.initSqlJs) {
      window.initSqlJs({
        locateFile: (file: string) => `https://sql.js.org/dist/${file}`
      }).then(resolve).catch(reject);
      return;
    }

    // Cargar script desde CDN
    const script = document.createElement('script');
    script.src = 'https://sql.js.org/dist/sql-wasm.js';
    script.async = true;
    
    script.onload = () => {
      console.log('✅ SQL.js CDN script cargado');
      if (window.initSqlJs) {
        window.initSqlJs({
          locateFile: (file: string) => {
            console.log(`📡 Localizando archivo: ${file}`);
            return `https://sql.js.org/dist/${file}`;
          }
        }).then(resolve).catch(reject);
      } else {
        reject(new Error('initSqlJs no disponible después de cargar el script'));
      }
    };
    
    script.onerror = () => {
      reject(new Error('Error al cargar SQL.js desde CDN'));
    };
    
    document.head.appendChild(script);
  });
};
