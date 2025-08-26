/**
 * TEST SIMPLE DE SINGLETON
 */

import { databaseService } from './database';

export const simpleTest = () => {
  console.log('🔧 SIMPLE-TEST.TS - Test básico de singleton');
  console.log('============================================');
  
  try {
    // 1. Verificar instancia global
    const globalInstance = (window as any).GLOBAL_DATABASE_SERVICE;
    console.log('1. 🌍 Instancia global existe:', !!globalInstance);
    console.log('   databaseService === globalInstance:', databaseService === globalInstance);
    
    // 2. Test básico de datos
    const users = databaseService.getUsers();
    console.log('2. 👥 getUsers():', users.length, 'usuarios');
    
    // 3. Test SQL directo
    const sqlCount = databaseService.query('SELECT COUNT(*) as count FROM users')[0]?.count || 0;
    console.log('3. 🔍 SQL COUNT:', sqlCount, 'usuarios');
    
    // 4. Test de login
    const loginResult = databaseService.getUserByEmailAndPassword('admin@wheels.com', 'admin123');
    console.log('4. 🔐 Login test:', loginResult ? '✅ ÉXITO' : '❌ FALLO');
    
    if (loginResult) {
      console.log('   Usuario:', loginResult.name, '(' + loginResult.email + ')');
      console.log('🎉 ¡TODO FUNCIONANDO CORRECTAMENTE!');
      console.log('🎯 Prueba hacer login en la aplicación ahora');
    } else {
      console.log('❌ Login falló - revisar database service');
    }
    
    console.log('============================================');
    
  } catch (error) {
    console.error('❌ Error en simple test:', error);
  }
};

// Auto-ejecutar después de que database se haya inicializado
if (import.meta.env.DEV) {
  setTimeout(() => {
    console.log('🔧 SIMPLE-TEST.TS - Ejecutando...');
    simpleTest();
  }, 2000);
}

// Disponible globalmente
(window as any).simpleTest = simpleTest;
