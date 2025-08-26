/**
 * Script de debug específico para problemas de autenticación
 */

import { databaseService } from './database';

export const debugAuthentication = async () => {
  console.clear();
  console.log('🔧 DEBUG: Problemas de autenticación');
  console.log('==========================================');
  
  try {
    // 1. Verificar estado de la base de datos
    const isInitialized = databaseService.isDatabaseInitialized();
    console.log('1. 🔧 Base de datos inicializada:', isInitialized ? '✅ SÍ' : '❌ NO');
    
    if (!isInitialized) {
      console.log('   ⚠️ Inicializando base de datos...');
      await databaseService.initialize();
      console.log('   ✅ Base de datos inicializada');
    }
    
    // 2. Forzar reinicialización para estar seguros
    console.log('2. 🔄 Forzando reinicialización completa...');
    await databaseService.forceReinitialize();
    
    // 3. Verificar usuarios después de reinicializar
    const users = databaseService.getUsers();
    console.log('3. 👥 Usuarios en la base de datos:', users.length);
    
    if (users.length === 0) {
      console.log('   ❌ No hay usuarios después de reinicializar!');
      return false;
    }
    
    // Mostrar todos los usuarios con más detalles
    console.log('   📋 Lista completa de usuarios:');
    users.forEach((user, index) => {
      console.log(`   ${index + 1}. ${user.name} (${user.email}) - ${user.role} - Activo: ${user.isActive}`);
    });
    
    // También mostrar consulta directa de la tabla users
    const allUsersRaw = databaseService.debugQuery('SELECT email, password_hash, role, is_active FROM users');
    console.log('   🔍 Datos raw de usuarios:');
    allUsersRaw.forEach((user, index) => {
      console.log(`   ${index + 1}. ${user.email} - Pass: ${user.password_hash} - Active: ${user.is_active}`);
    });
    
    // 4. Buscar específicamente el admin
    const adminUser = users.find(u => u.email === 'admin@wheels.com');
    console.log('4. 🔍 Usuario admin encontrado:', adminUser ? '✅ SÍ' : '❌ NO');
    
    if (adminUser) {
      console.log('   📋 Detalles del admin:', {
        id: adminUser.id,
        name: adminUser.name,
        email: adminUser.email,
        role: adminUser.role,
        companyId: adminUser.companyId
      });
    }
    
    // 5. Probar login directo
    console.log('5. 🔐 Probando login con admin@wheels.com / admin123...');
    
    // Primero, verificar que el usuario existe con una consulta directa
    const directQuery = 'SELECT * FROM users WHERE email = ?';
    const userCheck = databaseService.debugQuery(directQuery, ['admin@wheels.com']);
    console.log('   📋 Usuario en BD:', userCheck.length > 0 ? userCheck[0] : 'NO ENCONTRADO');
    
    if (userCheck.length > 0) {
      console.log('   📊 Detalles del usuario en BD:', {
        email: userCheck[0].email,
        password_hash: userCheck[0].password_hash,
        is_active: userCheck[0].is_active,
        role: userCheck[0].role
      });
    }
    
    // Probar consulta exacta del método de login
    const loginQuery = 'SELECT * FROM users WHERE email = ? AND password_hash = ? AND is_active = 1';
    const loginQueryResult = databaseService.debugQuery(loginQuery, ['admin@wheels.com', 'admin123']);
    console.log('   🔍 Consulta exacta de login:', loginQueryResult.length > 0 ? 'ENCONTRADO' : 'NO ENCONTRADO');
    
    const loginResult = databaseService.getUserByEmailAndPassword('admin@wheels.com', 'admin123');
    console.log('   Resultado:', loginResult ? '✅ LOGIN EXITOSO' : '❌ LOGIN FALLIDO');
    
    if (loginResult) {
      console.log('   👤 Usuario autenticado:', {
        id: loginResult.id,
        name: loginResult.name,
        email: loginResult.email,
        role: loginResult.role
      });
    }
    
    // 6. Verificar si hay problema con localStorage
    console.log('6. 💾 Verificando localStorage...');
    const dbData = localStorage.getItem('wheels_database');
    console.log('   Datos en localStorage:', dbData ? '✅ EXISTE' : '❌ NO EXISTE');
    
    if (dbData) {
      const dataLength = dbData.length;
      console.log(`   Tamaño de datos: ${dataLength} caracteres`);
    }
    
    console.log('==========================================');
    console.log('🎯 DEBUG COMPLETADO');
    
    return {
      initialized: isInitialized,
      usersCount: users.length,
      adminExists: !!adminUser,
      loginWorks: !!loginResult,
      localStorageExists: !!dbData
    };
    
  } catch (error) {
    console.error('❌ Error en debug:', error);
    return false;
  }
};

// Función para ejecutar desde la consola del navegador
(window as any).debugAuth = debugAuthentication;
