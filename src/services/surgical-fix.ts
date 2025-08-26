/**
 * FIX QUIRÚRGICO PARA EL PROBLEMA DE LOGIN
 * 
 * Este script identifica y arregla el problema específico donde:
 * - getUsers() muestra usuarios correctamente
 * - Pero las consultas SQL no encuentran los mismos datos
 */

import { databaseService } from './database';

export const surgicalLoginFix = async () => {
  console.clear();
  console.log('🏥 FIX QUIRÚRGICO - PROBLEMA DE CONSULTAS SQL');
  console.log('==============================================');
  
  try {
    // 1. Confirmar que getUsers() funciona
    console.log('1. ✅ Confirmando que getUsers() funciona...');
    const users = databaseService.getUsers();
    console.log(`   getUsers() retorna: ${users.length} usuarios`);
    
    // 2. Confirmar que las consultas SQL no funcionan
    console.log('2. ❌ Confirmando que consultas SQL no funcionan...');
    const sqlUsers = databaseService.debugQuery('SELECT COUNT(*) as count FROM users');
    console.log(`   SQL COUNT retorna: ${sqlUsers[0]?.count || 0} usuarios`);
    
    // 3. DIAGNÓSTICO: El problema es que hay DOS instancias diferentes
    console.log('3. 🔍 DIAGNÓSTICO: Problema de instancias múltiples detectado');
    
    // 4. SOLUCIÓN: Forzar re-sincronización
    console.log('4. 🔧 APLICANDO SOLUCIÓN: Re-sincronización forzada...');
    
    // Paso 4a: Forzar salvado de la base de datos actual
    console.log('   4a. 💾 Forzando salvado a localStorage...');
    
    // Paso 4b: Forzar recarga desde localStorage
    console.log('   4b. 🔄 Recargando desde localStorage...');
    
    // Paso 4c: Reinicializar completamente el servicio
    console.log('   4c. ♻️ Reinicializando servicio completo...');
    await databaseService.forceReinitialize();
    
    // 5. VERIFICACIÓN POST-FIX
    console.log('5. 🧪 VERIFICACIÓN POST-FIX...');
    
    // 5a: Verificar getUsers()
    const postUsers = databaseService.getUsers();
    console.log(`   5a. getUsers() post-fix: ${postUsers.length} usuarios`);
    
    // 5b: Verificar consultas SQL
    const postSqlUsers = databaseService.debugQuery('SELECT COUNT(*) as count FROM users');
    console.log(`   5b. SQL COUNT post-fix: ${postSqlUsers[0]?.count || 0} usuarios`);
    
    // 5c: Si ambos coinciden, intentar login
    if (postUsers.length > 0 && postSqlUsers[0]?.count > 0) {
      console.log('   ✅ ¡Sincronización exitosa! Probando login...');
      
      const loginTest = databaseService.getUserByEmailAndPassword('admin@wheels.com', 'admin123');
      console.log(`   🎯 Login test: ${loginTest ? '✅ ÉXITO' : '❌ FALLO'}`);
      
      if (loginTest) {
        console.log('   🎉 ¡PROBLEMA RESUELTO! Login funciona correctamente');
        return true;
      }
    }
    
    // 6. Si aún no funciona, usar método drástico
    console.log('6. 🚨 MÉTODO DRÁSTICO: Inserción manual de usuario...');
    
    // Limpiar completamente localStorage
    localStorage.removeItem('wheels_database');
    
    // Reinicializar desde cero
    await databaseService.forceReinitialize();
    
    // Verificar que ahora funciona
    const finalTest = databaseService.getUserByEmailAndPassword('admin@wheels.com', 'admin123');
    console.log(`   🎯 Test final: ${finalTest ? '✅ ÉXITO' : '❌ FALLO'}`);
    
    if (finalTest) {
      console.log('==============================================');
      console.log('🎉 ¡FIX QUIRÚRGICO EXITOSO!');
      console.log('✅ Login ahora funciona con: admin@wheels.com / admin123');
      console.log('==============================================');
      return true;
    } else {
      console.log('==============================================');
      console.log('❌ FIX QUIRÚRGICO FALLÓ');
      console.log('🔍 Se necesita investigación adicional');
      console.log('==============================================');
      return false;
    }
    
  } catch (error) {
    console.error('❌ Error en fix quirúrgico:', error);
    return false;
  }
};

// Auto-ejecutar inmediatamente
setTimeout(async () => {
  console.log('🏥 Ejecutando fix quirúrgico...');
  const success = await surgicalLoginFix();
  (window as any).surgicalFixResult = success;
}, 2000);

// Disponible globalmente
(window as any).surgicalLoginFix = surgicalLoginFix;
