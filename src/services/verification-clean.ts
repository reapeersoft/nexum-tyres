/**
 * Script de verificación de la integración SQLite
 * Este archivo puede ser importado temporalmente para verificar la funcionalidad
 */

import { databaseService } from './database';

export const verifyDatabaseIntegration = async () => {
  try {
    console.log('🔍 Verificando integración de base de datos...');
    
    // 1. Verificar estadísticas
    const stats = databaseService.getDatabaseStats();
    console.log('📊 Estadísticas de la base de datos:', stats);
    
    // 2. Verificar usuarios
    const users = databaseService.getUsers();
    console.log('👥 Usuarios encontrados:', users.length);
    users.forEach(user => {
      console.log(`  - ${user.name} (${user.email}) - ${user.role}`);
    });
    
    // 3. Verificar empresas
    const companies = databaseService.getCompanies();
    console.log('🏢 Empresas encontradas:', companies.length);
    companies.forEach(company => {
      console.log(`  - ${company.name} (${company.status})`);
    });
    
    // 4. Verificar login del super admin
    const superAdmin = databaseService.getUserByEmailAndPassword('admin@wheels.com', 'admin123');
    console.log('🔐 Login super admin:', superAdmin ? '✅ OK' : '❌ FALLO');
    
    // 5. Verificar login del admin de empresa
    const companyAdmin = databaseService.getUserByEmailAndPassword('admin@transportesnorte.com', 'admin123');
    console.log('🔐 Login admin empresa:', companyAdmin ? '✅ OK' : '❌ FALLO');
    
    // 6. Verificar tablas disponibles
    const tables = databaseService.getTables();
    console.log('📊 Tablas disponibles:', tables.join(', '));
    
    // 7. Verificar inicialización
    const isInitialized = databaseService.isDatabaseInitialized();
    console.log('🔧 Base de datos inicializada:', isInitialized ? '✅ SÍ' : '❌ NO');
    
    console.log('✅ Verificación completada exitosamente!');
    
    return {
      success: true,
      stats,
      users: users.length,
      companies: companies.length,
      isInitialized,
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

// Auto-ejecutar en desarrollo
if (import.meta.env.DEV) {
  // Esperar a que la base de datos esté inicializada
  setTimeout(async () => {
    try {
      const result = await verifyDatabaseIntegration();
      (window as any).verificationResult = result;
      console.log('🎯 Resultado de verificación guardado en window.verificationResult');
    } catch (error) {
      console.log('⏳ Base de datos aún no inicializada, reintentando en 2 segundos...');
      setTimeout(() => verifyDatabaseIntegration(), 2000);
    }
  }, 3000);
}
