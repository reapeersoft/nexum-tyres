/**
 * FORZAR SINGLETON - Script agresivo para resolver múltiples instancias
 */

export const forceSingleton = () => {
  console.clear();
  console.log('🔒 FORCE-SINGLETON.TS - FORZANDO SINGLETON AGRESIVO');
  console.log('=====================================================');
  
  // 1. Limpiar cualquier instancia existente
  console.log('1. 🧹 Limpiando instancias existentes...');
  delete (window as any).GLOBAL_DATABASE_SERVICE;
  delete (window as any).DATABASE_SINGLETON_FORCED;
  console.log('   ✅ Variables globales limpiadas');
  
  // 2. Forzar nuevo import del database service
  console.log('2. 🔄 Reimportando database service...');
  
  // 3. Crear instancia global única
  import('./database').then(({ databaseService }) => {
    console.log('3. 🌍 Creando instancia global única...');
    (window as any).FORCED_SINGLETON_SERVICE = databaseService;
    
    // 4. Verificar que es singleton
    console.log('4. 🔍 Verificando singleton...');
    const test1 = databaseService;
    const test2 = (window as any).GLOBAL_DATABASE_SERVICE;
    const test3 = (window as any).FORCED_SINGLETON_SERVICE;
    
    console.log('   test1 === test2:', test1 === test2);
    console.log('   test1 === test3:', test1 === test3);
    console.log('   test2 === test3:', test2 === test3);
    
    // 5. Test de funcionalidad
    console.log('5. 🧪 Test de funcionalidad...');
    const users = databaseService.getUsers();
    console.log(`   getUsers(): ${users.length} usuarios`);
    
    const sqlCount = databaseService.query('SELECT COUNT(*) as count FROM users')[0]?.count || 0;
    console.log(`   SQL COUNT: ${sqlCount} usuarios`);
    
    // 6. Test de login
    console.log('6. 🔐 Test de login...');
    const loginResult = databaseService.getUserByEmailAndPassword('admin@wheels.com', 'admin123');
    console.log(`   Login: ${loginResult ? '✅ ÉXITO' : '❌ FALLO'}`);
    
    if (loginResult) {
      console.log('🎉 ¡SINGLETON FORZADO EXITOSAMENTE!');
      console.log('🎯 Ahora puedes hacer login en la aplicación');
    } else {
      console.log('❌ Singleton forzado pero login aún falla');
      console.log('🔍 Necesita investigación adicional');
    }
    
    console.log('=====================================================');
  });
};

// Auto-ejecutar INMEDIATAMENTE con máxima prioridad
setTimeout(() => {
  console.log('🔒 FORCE-SINGLETON.TS - Ejecutando...');
  forceSingleton();
}, 100); // Ejecutar antes que cualquier otra cosa

// Disponible globalmente
(window as any).forceSingleton = forceSingleton;
