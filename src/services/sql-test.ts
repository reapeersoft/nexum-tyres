/**
 * Test de SQL.js para verificar la configuración
 * Este archivo se puede importar temporalmente para probar SQL.js
 */

import { loadSqlJsFromCDN } from './sql-cdn';

export const testSqlJs = async () => {
  try {
    console.log('🧪 Iniciando test de SQL.js...');
    
    // Test usando la implementación CDN confiable
    const SQL = await loadSqlJsFromCDN();
    console.log('✅ SQL.js inicializado correctamente:', SQL);
    
    // Test de base de datos
    const db = new SQL.Database();
    console.log('✅ Base de datos creada:', db);
    
    // Test de SQL básico
    db.run("CREATE TABLE test (id INT, name TEXT);");
    db.run("INSERT INTO test VALUES (1, 'Hello World');");
    
    const result = db.exec("SELECT * FROM test;");
    console.log('✅ Query ejecutada:', result);
    
    db.close();
    console.log('✅ Test completado exitosamente!');
    
    return { success: true, message: 'SQL.js funcionando correctamente' };
    
  } catch (error) {
    console.error('❌ Error en test de SQL.js:', error);
    return { 
      success: false, 
      error: (error as Error).message,
      details: {
        stack: (error as Error).stack,
        name: (error as Error).name
      }
    };
  }
};

// Auto-ejecutar test en desarrollo
if (import.meta.env.DEV) {
  console.log('🔧 Modo desarrollo detectado, ejecutando test de SQL.js...');
  setTimeout(async () => {
    const result = await testSqlJs();
    (window as any).sqlJsTestResult = result;
    console.log('🎯 Resultado del test guardado en window.sqlJsTestResult');
  }, 1000);
}
