/**
 * Script de verificación de la integración SQLite
 * Este archivo puede ser importado temporalmente para verificar la funcionalidad
 */

import { databaseService } from './database';

export const verifyDatabaseIntegration = async () => {
  try {
    console.log('🔍 VERIFICATION.TS - Verificando integración de base de datos...');
    console.log('=========================================');
    
    // 0. Verificar singleton primero
    console.log('🔄 SINGLETON CHECK: Verificando instancia global...');
    const globalInstance = (window as any).GLOBAL_DATABASE_SERVICE;
    console.log('🔄 SINGLETON CHECK: Instancia global existe:', !!globalInstance);
    console.log('🔄 SINGLETON CHECK: databaseService === globalInstance:', databaseService === globalInstance);
    
    // 0.1. Verificar si la base de datos está inicializada
    const isInitialized = databaseService.isDatabaseInitialized();
    console.log('🔧 Base de datos inicializada:', isInitialized ? '✅ SÍ' : '❌ NO');
    
    if (!isInitialized) {
      console.log('⚠️ Intentando inicializar la base de datos...');
      await databaseService.initialize();
      console.log('✅ Base de datos inicializada manualmente');
    }
    
    // 1. Verificar estadísticas con logs SQL
    console.log('🔍 SQL DEBUG: Ejecutando consultas de estadísticas...');
    const stats = databaseService.getDatabaseStats();
    console.log('📊 Estadísticas de la base de datos:', stats);
    
    // Verificar consultas SQL directas para estadísticas
    const userCountSQL = databaseService.query('SELECT COUNT(*) as count FROM users WHERE is_active = 1');
    const companyCountSQL = databaseService.query('SELECT COUNT(*) as count FROM companies WHERE is_active = 1');
    console.log('🔍 SQL QUERY: COUNT users =', userCountSQL);
    console.log('🔍 SQL QUERY: COUNT companies =', companyCountSQL);
    
    // 2. Verificar usuarios con consultas SQL detalladas
    console.log('🔍 SQL DEBUG: Ejecutando consultas de usuarios...');
    const users = databaseService.getUsers();
    console.log('👥 Usuarios encontrados:', users.length);
    
    // Consulta SQL directa para ver todos los usuarios
    const allUsersSQL = databaseService.query('SELECT email, name, role, is_active FROM users ORDER BY email');
    console.log('🔍 SQL QUERY: SELECT * FROM users');
    console.log('🔍 SQL RESULT: Usuarios en DB:', allUsersSQL);
    
    if (users.length === 0) {
      console.log('⚠️ No hay usuarios en la base de datos. Creando datos de prueba...');
      await databaseService.forceReinitialize();
      const usersAfterReinit = databaseService.getUsers();
      console.log('👥 Usuarios después de reinicializar:', usersAfterReinit.length);
      usersAfterReinit.forEach(user => {
        console.log(`  - ${user.name} (${user.email}) - ${user.role}`);
      });
    } else {
      users.forEach(user => {
        console.log(`  - ${user.name} (${user.email}) - ${user.role}`);
      });
    }
    
    // 3. Verificar empresas con logs SQL
    console.log('🔍 SQL DEBUG: Ejecutando consultas de empresas...');
    const companies = databaseService.getCompanies();
    console.log('🏢 Empresas encontradas:', companies.length);
    
    // Consulta SQL directa para empresas
    const allCompaniesSQL = databaseService.query('SELECT name, status, is_active FROM companies ORDER BY name');
    console.log('🔍 SQL QUERY: SELECT * FROM companies');
    console.log('🔍 SQL RESULT: Empresas en DB:', allCompaniesSQL);
    
    companies.forEach(company => {
      console.log(`  - ${company.name} (${company.status})`);
    });
    
    // 4. Verificar login del super admin con logs SQL detallados
    console.log('🔍 SQL DEBUG: Ejecutando consultas detalladas para super admin...');
    
    // Consulta directa SQL para verificar datos
    const sqlUsers = databaseService.query('SELECT email, password_hash, name, role, is_active FROM users WHERE email = ?', ['admin@wheels.com']);
    console.log('🔍 SQL QUERY: SELECT * FROM users WHERE email = "admin@wheels.com"');
    console.log('🔍 SQL RESULT:', sqlUsers);
    
    // Verificar todas las consultas SQL que hace getUserByEmailAndPassword
    console.log('🔍 SQL DEBUG: Todas las consultas SQL durante login...');
    const superAdmin = databaseService.getUserByEmailAndPassword('admin@wheels.com', 'admin123');
    console.log('🔐 Login super admin:', superAdmin ? '✅ OK' : '❌ FALLO');
    
    // 5. Verificar login del admin de empresa con logs SQL
    console.log('🔍 SQL DEBUG: Ejecutando consultas detalladas para admin empresa...');
    
    const sqlCompanyAdmin = databaseService.query('SELECT email, password_hash, name, role, is_active FROM users WHERE email = ?', ['admin@transportesnorte.com']);
    console.log('🔍 SQL QUERY: SELECT * FROM users WHERE email = "admin@transportesnorte.com"');
    console.log('🔍 SQL RESULT:', sqlCompanyAdmin);
    
    const companyAdmin = databaseService.getUserByEmailAndPassword('admin@transportesnorte.com', 'admin123');
    console.log('🔐 Login admin empresa:', companyAdmin ? '✅ OK' : '❌ FALLO');
    
    // 6. Verificar tablas disponibles con consulta SQL
    console.log('🔍 SQL DEBUG: Ejecutando consulta de tablas disponibles...');
    const tables = databaseService.getTables();
    console.log('📊 Tablas disponibles:', tables.join(', '));
    
    // Consulta SQL directa para verificar esquema
    const tablesSQL = databaseService.query("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name");
    console.log('🔍 SQL QUERY: SELECT name FROM sqlite_master WHERE type="table"');
    console.log('🔍 SQL RESULT: Tablas en esquema:', tablesSQL.map(t => t.name));
    
    // 7. Verificar inicialización final
    const finalInitStatus = databaseService.isDatabaseInitialized();
    console.log('🔧 Estado final de la base de datos:', finalInitStatus ? '✅ SÍ' : '❌ NO');
    
    console.log('✅ Verificación completada exitosamente!');
    
    return {
      success: true,
      stats,
      users: users.length,
      companies: companies.length,
      isInitialized: finalInitStatus,
      loginTests: {
        superAdmin: !!superAdmin,
        companyAdmin: !!companyAdmin
      }
    };
    
  } catch (error) {
    console.error('❌ Error en la verificación:', error);
    return {
      success: false,
      error: (error as Error).message
    };
  }
};

// Auto-ejecutar en desarrollo CON PRIORIDAD ALTA
if (import.meta.env.DEV) {
  // Ejecutar inmediatamente con prioridad máxima
  setTimeout(async () => {
    console.log('🚀 VERIFICATION.TS - EJECUTANDO CON PRIORIDAD ALTA');
    console.log('=========================================');
    try {
      const result = await verifyDatabaseIntegration();
      (window as any).verificationResult = result;
      console.log('🎯 Resultado de verificación guardado en window.verificationResult');
    } catch (error) {
      console.log('⏳ Base de datos aún no inicializada, reintentando en 1 segundo...');
      setTimeout(async () => {
        try {
          await verifyDatabaseIntegration();
        } catch (e) {
          console.error('❌ Error en segundo intento:', e);
        }
      }, 1000);
    }
  }, 1000); // Ejecutar antes que final-test.ts (que usa 3000ms)
}
