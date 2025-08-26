/**
 * Test específico para debug de consultas SQL
 */

import { databaseService } from './database';

export const testSqlQueries = () => {
  console.clear();
  console.log('🧪 TEST ESPECÍFICO DE CONSULTAS SQL');
  console.log('=====================================');
  
  try {
    // 1. Verificar que la base de datos esté inicializada
    const isInit = databaseService.isDatabaseInitialized();
    console.log(`1. DB inicializada: ${isInit ? '✅' : '❌'}`);
    
    if (!isInit) {
      console.log('❌ Base de datos no inicializada');
      return;
    }
    
    // 2. Probar consulta simple
    console.log('2. 🔍 Probando consulta simple SELECT * FROM users...');
    const allUsers = databaseService.debugQuery('SELECT * FROM users');
    console.log(`   Resultado: ${allUsers.length} usuarios encontrados`);
    
    // 3. Mostrar los primeros caracteres de cada email para verificar encoding
    console.log('3. 📝 Verificando encoding de emails...');
    allUsers.forEach((user, index) => {
      const email = user.email;
      const emailBytes = [];
      for (let i = 0; i < email.length; i++) {
        emailBytes.push(email.charCodeAt(i));
      }
      console.log(`   ${index + 1}. "${email}" | Bytes: [${emailBytes.slice(0, 10).join(', ')}${emailBytes.length > 10 ? '...' : ''}]`);
    });
    
    // 4. Probar consulta con parámetro específico
    console.log('4. 🎯 Probando consulta con parámetro admin@wheels.com...');
    const paramQuery = databaseService.debugQuery('SELECT COUNT(*) as count FROM users WHERE email = ?', ['admin@wheels.com']);
    console.log(`   Count con parámetro: ${paramQuery[0]?.count}`);
    
    // 5. Probar consulta hardcodeada
    console.log('5. 🎯 Probando consulta hardcodeada...');
    const hardQuery = databaseService.debugQuery("SELECT COUNT(*) as count FROM users WHERE email = 'admin@wheels.com'");
    console.log(`   Count hardcodeada: ${hardQuery[0]?.count}`);
    
    // 6. Probar con TRIM por si hay espacios
    console.log('6. ✂️ Probando con TRIM...');
    const trimQuery = databaseService.debugQuery('SELECT COUNT(*) as count FROM users WHERE TRIM(email) = ?', ['admin@wheels.com']);
    console.log(`   Count con TRIM: ${trimQuery[0]?.count}`);
    
    // 7. Verificar la tabla completa
    console.log('7. 📊 Estructura completa de la tabla users...');
    const tableInfo = databaseService.debugQuery('PRAGMA table_info(users)');
    console.log('   Columnas:', tableInfo.map(col => col.name).join(', '));
    
    // 8. Probar login completo paso a paso
    console.log('8. 🔐 Probando login paso a paso...');
    
    // Paso 8a: Email solo
    const emailTest = databaseService.debugQuery('SELECT * FROM users WHERE email = ?', ['admin@wheels.com']);
    console.log(`   8a. Solo email: ${emailTest.length} resultados`);
    
    if (emailTest.length > 0) {
      const user = emailTest[0];
      console.log(`   8b. Usuario encontrado: ${user.name}, Password en DB: "${user.password_hash}"`);
      
      // Paso 8c: Email + password
      const fullTest = databaseService.debugQuery('SELECT * FROM users WHERE email = ? AND password_hash = ?', ['admin@wheels.com', 'admin123']);
      console.log(`   8c. Email + password: ${fullTest.length} resultados`);
      
      // Paso 8d: Email + password + active
      const activeTest = databaseService.debugQuery('SELECT * FROM users WHERE email = ? AND password_hash = ? AND is_active = 1', ['admin@wheels.com', 'admin123']);
      console.log(`   8d. Email + password + active: ${activeTest.length} resultados`);
      
      if (activeTest.length > 0) {
        console.log('   ✅ ¡La consulta completa funciona!');
      } else {
        console.log(`   ❌ Falla en step 8d. is_active value: ${user.is_active}`);
      }
    }
    
  } catch (error) {
    console.error('❌ Error en test:', error);
  }
  
  console.log('=====================================');
  console.log('🎯 TEST COMPLETADO');
};

// Auto-ejecutar
setTimeout(() => {
  console.log('🚀 Ejecutando test de consultas SQL...');
  testSqlQueries();
}, 500);

// Disponible globalmente
(window as any).testSqlQueries = testSqlQueries;
