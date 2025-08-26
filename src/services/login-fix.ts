/**
 * Script de emergencia para arreglar problemas de login
 * Este script fuerza la creación correcta del usuario admin
 */

import { databaseService } from './database';

export const emergencyLoginFix = async () => {
  console.clear();
  console.log('🚨 SCRIPT DE EMERGENCIA - ARREGLO DE LOGIN');
  console.log('===========================================');
  
  try {
    // 1. Forzar reinicialización completa
    console.log('1. 🔄 Forzando reinicialización completa de la base de datos...');
    await databaseService.forceReinitialize();
    console.log('   ✅ Base de datos reinicializada');
    
    // 2. Verificar todos los usuarios
    console.log('2. 👥 Verificando usuarios creados...');
    const users = databaseService.getUsers();
    console.log(`   Total de usuarios: ${users.length}`);
    
    users.forEach((user, index) => {
      console.log(`   ${index + 1}. ${user.name} | ${user.email} | ${user.role} | Activo: ${user.isActive}`);
    });
    
    // 3. Verificar datos raw en la tabla
    console.log('3. 🔍 Verificando datos raw en la tabla users...');
    const rawUsers = databaseService.debugQuery('SELECT id, email, password_hash, role, is_active FROM users');
    console.log(`   Total raw: ${rawUsers.length}`);
    
    rawUsers.forEach((user, index) => {
      console.log(`   ${index + 1}. ${user.email} | Pass: "${user.password_hash}" | Active: ${user.is_active} | Role: ${user.role}`);
    });
    
    // 4. Buscar específicamente el admin
    console.log('4. 🔎 Buscando usuario admin específicamente...');
    const adminRaw = databaseService.debugQuery('SELECT * FROM users WHERE email = ?', ['admin@wheels.com']);
    if (adminRaw.length > 0) {
      console.log('   ✅ Admin encontrado:', adminRaw[0]);
    } else {
      console.log('   ❌ Admin NO encontrado en la base de datos');
      
      // Debug adicional: buscar sin filtro para ver todos los emails
      console.log('   🔍 Buscando todos los emails en la tabla...');
      const allEmails = databaseService.debugQuery('SELECT id, email, LENGTH(email) as email_length FROM users');
      allEmails.forEach((user, index) => {
        console.log(`   ${index + 1}. ID: ${user.id} | Email: "${user.email}" | Length: ${user.email_length}`);
      });
      
      // Buscar con LIKE para ver si hay problema de espacios o caracteres
      console.log('   🔍 Buscando con LIKE...');
      const likeSearch = databaseService.debugQuery('SELECT * FROM users WHERE email LIKE ?', ['%admin@wheels.com%']);
      console.log(`   LIKE result: ${likeSearch.length} encontrados`);
      
      // Buscar el primer usuario de la lista para ver si la consulta funciona
      console.log('   🔍 Probando consulta con el primer email de la lista...');
      if (allEmails.length > 0) {
        const firstEmail = allEmails[0].email;
        const firstUserTest = databaseService.debugQuery('SELECT * FROM users WHERE email = ?', [firstEmail]);
        console.log(`   Test con "${firstEmail}": ${firstUserTest.length} encontrados`);
      }
    }
    
    // 5. Probar consulta exacta de login
    console.log('5. 🔐 Probando consulta exacta de login...');
    const loginQuery = 'SELECT * FROM users WHERE email = ? AND password_hash = ? AND is_active = 1';
    const loginTest = databaseService.debugQuery(loginQuery, ['admin@wheels.com', 'admin123']);
    console.log(`   Resultado de consulta de login: ${loginTest.length > 0 ? 'ENCONTRADO' : 'NO ENCONTRADO'}`);
    
    if (loginTest.length > 0) {
      console.log('   📋 Usuario encontrado para login:', loginTest[0]);
    }
    
    // 6. Probar el método real de login
    console.log('6. 🎯 Probando método real getUserByEmailAndPassword...');
    const realLogin = databaseService.getUserByEmailAndPassword('admin@wheels.com', 'admin123');
    console.log(`   Resultado: ${realLogin ? '✅ ÉXITO' : '❌ FALLO'}`);
    
    if (realLogin) {
      console.log('   👤 Usuario autenticado:', {
        id: realLogin.id,
        name: realLogin.name,
        email: realLogin.email,
        role: realLogin.role
      });
    }
    
    // 7. Si no funciona, crear usuario manualmente
    if (!realLogin) {
      console.log('7. 🛠️ Creando usuario admin manualmente...');
      
      // Primero, limpiar localStorage para empezar de cero
      console.log('   🧹 Limpiando localStorage...');
      localStorage.removeItem('wheels_database');
      
      // Forzar una nueva inicialización completa
      console.log('   � Forzando nueva inicialización...');
      await databaseService.forceReinitialize();
      
      // Verificar que el usuario se creó correctamente
      const finalUsers = databaseService.getUsers();
      console.log(`   👥 Usuarios después de reinicialización: ${finalUsers.length}`);
      
      finalUsers.forEach(user => {
        console.log(`     - ${user.name} (${user.email}) - ${user.role} - Activo: ${user.isActive}`);
      });
      
      // Probar login nuevamente
      const finalLogin = databaseService.getUserByEmailAndPassword('admin@wheels.com', 'admin123');
      console.log(`   🎯 Login después de recreación: ${finalLogin ? '✅ ÉXITO' : '❌ FALLO'}`);
      
      if (finalLogin) {
        console.log('   🎉 ¡Usuario recreado y login funcionando!');
      } else {
        console.log('   ⚠️ Aún hay problemas. Verificando datos raw...');
        const rawCheck = databaseService.debugQuery('SELECT * FROM users WHERE email = ?', ['admin@wheels.com']);
        console.log('   📋 Datos raw del admin:', rawCheck);
      }
    }
    
    console.log('===========================================');
    console.log('🎉 SCRIPT DE EMERGENCIA COMPLETADO');
    console.log('Intenta hacer login con: admin@wheels.com / admin123');
    
    return true;
    
  } catch (error) {
    console.error('❌ Error en script de emergencia:', error);
    return false;
  }
};

// Auto-ejecutar inmediatamente
setTimeout(async () => {
  console.log('🚀 Ejecutando script de emergencia de login...');
  await emergencyLoginFix();
}, 1000);

// También disponible globalmente
(window as any).emergencyLoginFix = emergencyLoginFix;
