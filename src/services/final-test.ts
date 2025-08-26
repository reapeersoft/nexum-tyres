/**
 * TEST FINAL - DEBUG DETALLADO DE LOGIN
 */

import { databaseService } from './database';

export const finalLoginTest = () => {
  console.log('🎯 FINAL-TEST.TS - TEST FINAL - DEBUG DETALLADO DE LOGIN');
  console.log('=========================================');
  
  try {
    // 1. Confirmar estado de la base de datos
    console.log('1. 📊 Estado de la base de datos:');
    const isInit = databaseService.isDatabaseInitialized();
    console.log(`   Inicializada: ${isInit}`);
    
    const users = databaseService.getUsers();
    console.log(`   Usuarios en getUsers(): ${users.length}`);
    
    const sqlCount = databaseService.debugQuery('SELECT COUNT(*) as count FROM users');
    console.log(`   Usuarios en SQL: ${sqlCount[0]?.count || 0}`);
    
    const companies = databaseService.getCompanies();
    console.log(`   Empresas en getCompanies(): ${companies.length}`);
    
    const companiesCount = databaseService.debugQuery('SELECT COUNT(*) as count FROM companies');
    console.log(`   Empresas en SQL: ${companiesCount[0]?.count || 0}`);
    
    // 2. Mostrar todos los usuarios en la base de datos
    console.log('2. 👥 Usuarios en la base de datos:');
    const allUsers = databaseService.debugQuery('SELECT email, password_hash, is_active FROM users');
    allUsers.forEach((user, index) => {
      console.log(`   ${index + 1}. "${user.email}" | Password: "${user.password_hash}" | Active: ${user.is_active}`);
    });
    
    // 2.5. Mostrar empresas en la base de datos
    console.log('2.5. 🏢 Empresas en la base de datos:');
    const allCompanies = databaseService.debugQuery('SELECT name, business_name, status FROM companies');
    allCompanies.forEach((company, index) => {
      console.log(`   ${index + 1}. "${company.name}" | Razón Social: "${company.business_name}" | Estado: ${company.status}`);
    });
    
    // 3. Intentar login con debug detallado
    console.log('3. 🔐 Intentando login con debug detallado...');
    console.log('   Llamando a getUserByEmailAndPassword("admin@wheels.com", "admin123")...');
    
    const result = databaseService.getUserByEmailAndPassword('admin@wheels.com', 'admin123');
    
    console.log('=========================================');
    if (result) {
      console.log('✅ ¡LOGIN EXITOSO!');
      console.log(`👤 Usuario: ${result.name} (${result.email})`);
      console.log(`🔑 Role: ${result.role}`);
      console.log('🎉 ¡El problema está resuelto!');
    } else {
      console.log('❌ LOGIN FALLÓ');
      console.log('🔍 Revisa los logs de debug arriba para identificar la causa');
    }
    console.log('=========================================');
    
    return !!result;
    
  } catch (error) {
    console.error('❌ Error en test final:', error);
    return false;
  }
};

// Auto-ejecutar al final de todo
setTimeout(() => {
  console.log('🎯 FINAL-TEST.TS - Ejecutando test final de login...');
  const success = finalLoginTest();
  (window as any).finalLoginTestResult = success;
}, 4000); // Ejecutar al final de todos los otros tests

// Disponible globalmente para ejecución manual
(window as any).finalLoginTest = finalLoginTest;
