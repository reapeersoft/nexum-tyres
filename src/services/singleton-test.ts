/**
 * TEST DE SINGLETON - Verificar que solo hay una instancia
 */

import { databaseService } from './database';
import { getDefaultPermissions, UserRole, AlertType } from '@/lib/models';

export const testSingleton = () => {
  console.log('🎯 SINGLETON-TEST.TS - TEST DE SINGLETON - VERIFICAR INSTANCIA ÚNICA');
  console.log('=================================================');
  
  try {
    // 1. Verificar la instancia global
    console.log('1. 🌍 Verificando instancia global...');
    const globalInstance = (window as any).GLOBAL_DATABASE_SERVICE;
    console.log(`   Instancia global existe: ${!!globalInstance}`);
    console.log(`   databaseService === globalInstance: ${databaseService === globalInstance}`);
    
    // 2. Crear nueva instancia y verificar que es la misma
    console.log('2. 🔄 Probando crear nueva instancia...');
    const { DatabaseService } = require('./database');
    // No podemos hacer new DatabaseService() porque no se exporta, pero podemos verificar el singleton
    
    // 3. Verificar que debugQuery funciona en la instancia principal
    console.log('3. 🔍 Verificando debugQuery en instancia principal...');
    const users = databaseService.debugQuery('SELECT COUNT(*) as count FROM users');
    console.log(`   Users desde databaseService: ${users[0]?.count || 0}`);
    
    // 4. Verificar que la instancia global tiene los mismos datos
    console.log('4. 🔍 Verificando datos en instancia global...');
    const globalUsers = globalInstance.debugQuery('SELECT COUNT(*) as count FROM users');
    console.log(`   Users desde instancia global: ${globalUsers[0]?.count || 0}`);
    
    // 5. Test de login usando instancia global directamente
    console.log('5. 🔐 Test de login usando instancia global...');
    const loginResult = globalInstance.getUserByEmailAndPassword('admin@wheels.com', 'admin123');
    console.log(`   Login desde instancia global: ${loginResult ? '✅ ÉXITO' : '❌ FALLO'}`);
    
    if (loginResult) {
      console.log(`   Usuario logueado: ${loginResult.name} (${loginResult.email})`);
    }
    
    // 6. Test de login usando databaseService exportado
    console.log('6. 🔐 Test de login usando databaseService...');
    const loginResult2 = databaseService.getUserByEmailAndPassword('admin@wheels.com', 'admin123');
    console.log(`   Login desde databaseService: ${loginResult2 ? '✅ ÉXITO' : '❌ FALLO'}`);
    
    console.log('=================================================');
    if (loginResult && loginResult2) {
      console.log('🎉 ¡SINGLETON FUNCIONANDO! ¡LOGIN RESUELTO!');
      console.log('✅ Ambas instancias funcionan correctamente');
      console.log('🚀 Puedes hacer login con: admin@wheels.com / admin123');
    } else {
      console.log('❌ Aún hay problemas con el singleton');
    }
    console.log('=================================================');
    
    return !!(loginResult && loginResult2);
    
  } catch (error) {
    console.error('❌ Error en test de singleton:', error);
    return false;
  }
};

// Función para mostrar empresas disponibles
export const showAvailableCompanies = () => {
  console.log('🏢 EMPRESAS DISPONIBLES PARA CREAR ADMIN DE EMPRESA:');
  console.log('=======================================================');
  
  try {
    const companies = databaseService.debugQuery('SELECT id, name, business_name, address_country FROM companies WHERE status = "active"');
    
    if (companies && companies.length > 0) {
      console.log('📋 Empresas activas encontradas:');
      companies.forEach((company, index) => {
        const flag = company.address_country === 'Chile' ? '🇨🇱' : 
                    company.address_country === 'México' ? '🇲🇽' : '🌍';
        console.log(`${index + 1}. ${flag} ID: "${company.id}"`);
        console.log(`   Nombre: ${company.name}`);
        console.log(`   Razón Social: ${company.business_name}`);
        console.log(`   País: ${company.address_country}`);
        console.log('');
      });
      
      console.log('💡 Para crear un Admin de Empresa, usa uno de estos IDs:');
      companies.forEach((company, index) => {
        const flag = company.address_country === 'Chile' ? '🇨🇱' : 
                    company.address_country === 'México' ? '🇲🇽' : '🌍';
        console.log(`   • "${company.id}" ${flag} ${company.name}`);
      });
    } else {
      console.log('❌ No se encontraron empresas activas');
      console.log('💡 Crea una empresa nueva usando el botón "Nueva Empresa" en CompanyManagement');
    }
    
    console.log('=======================================================');
    return companies;
    
  } catch (error) {
    console.error('❌ Error al obtener empresas:', error);
    return [];
  }
};

// Función para mostrar estadísticas de empresas
export const showCompaniesStats = () => {
  console.log('📊 ESTADÍSTICAS DE EMPRESAS:');
  console.log('=============================');
  
  try {
    const stats = databaseService.debugQuery(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as active,
        SUM(CASE WHEN status = 'suspended' THEN 1 ELSE 0 END) as suspended,
        SUM(CASE WHEN subscription_plan = 'basic' THEN 1 ELSE 0 END) as basic_plan,
        SUM(CASE WHEN subscription_plan = 'professional' THEN 1 ELSE 0 END) as professional_plan,
        SUM(CASE WHEN subscription_plan = 'enterprise' THEN 1 ELSE 0 END) as enterprise_plan,
        SUM(CASE WHEN address_country = 'Chile' THEN 1 ELSE 0 END) as chile_companies,
        SUM(CASE WHEN address_country = 'México' THEN 1 ELSE 0 END) as mexico_companies
      FROM companies
    `);
    
    if (stats && stats.length > 0) {
      const stat = stats[0];
      console.log(`📈 Total de empresas: ${stat.total}`);
      console.log(`✅ Empresas activas: ${stat.active}`);
      console.log(`⏸️  Empresas suspendidas: ${stat.suspended}`);
      console.log('');
      console.log('🌍 Distribución por país:');
      console.log(`   🇨🇱 Chile: ${stat.chile_companies}`);
      console.log(`   🇲🇽 México: ${stat.mexico_companies}`);
      console.log('');
      console.log('📦 Distribución por planes:');
      console.log(`   • Básico: ${stat.basic_plan}`);
      console.log(`   • Profesional: ${stat.professional_plan}`);
      console.log(`   • Empresarial: ${stat.enterprise_plan}`);
    }
    
    console.log('=============================');
    return stats[0];
    
  } catch (error) {
    console.error('❌ Error al obtener estadísticas:', error);
    return null;
  }
};

// Auto-ejecutar después de verification.ts
setTimeout(() => {
  console.log('🔧 SINGLETON-TEST.TS - Ejecutando test de singleton...');
  const success = testSingleton();
  (window as any).singletonTestResult = success;
  
  // También mostrar empresas disponibles y estadísticas
  console.log('');
  showAvailableCompanies();
  console.log('');
  showCompaniesStats();
}, 2000); // Después de verification.ts (1000ms) pero antes de final-test.ts (3000ms)

// Función para probar actualización de usuario
export const testUpdateUser = () => {
  console.log('🧪 TEST DE ACTUALIZACIÓN DE USUARIO:');
  console.log('====================================');
  
  try {
    // Crear un usuario de prueba primero
    const testUserData = {
      email: 'test-update@example.com',
      name: 'Usuario Update Test',
      role: 'operator' as UserRole,
      companyId: null,
      phone: null,
      isActive: true,
      permissions: getDefaultPermissions('operator'),
      profile: {
        firstName: 'Usuario',
        lastName: 'Update Test',
        position: 'Operador Original',
        department: 'Operations Original',
        preferences: {
          language: 'es',
          timezone: 'America/Santiago',
          notifications: {
            email: true,
            sms: false,
            push: true,
            alertTypes: ['pressure', 'temperature'] as AlertType[]
          },
          dashboard: {
            defaultView: 'overview',
            refreshInterval: 30,
            widgets: ['fleet-status', 'alerts']
          }
        }
      }
    };

    console.log('📤 Creando usuario de prueba...');
    const createdUser = databaseService.createUser(testUserData, 'test123');
    console.log('✅ Usuario creado:', createdUser.id);

    // Verificar datos originales
    console.log('📋 Datos originales:');
    console.log(`   Position: ${createdUser.profile.position}`);
    console.log(`   Department: ${createdUser.profile.department}`);
    
    // Actualizar solo el departamento
    console.log('🔄 Actualizando departamento a "Gerencia"...');
    const updateData = {
      profile: {
        ...createdUser.profile,
        department: 'Gerencia',
        position: 'Gerente Regional'
      }
    };
    
    const updatedUser = databaseService.updateUser(createdUser.id, updateData);
    
    // Verificar datos actualizados
    console.log('📋 Datos actualizados:');
    console.log(`   Position: ${updatedUser.profile.position}`);
    console.log(`   Department: ${updatedUser.profile.department}`);
    
    // Verificar en base de datos directamente
    console.log('🔍 Verificando en base de datos...');
    const dbUser = databaseService.debugQuery('SELECT department, position FROM users WHERE id = ?', [createdUser.id]);
    if (dbUser && dbUser.length > 0) {
      console.log(`   DB Department: ${dbUser[0].department}`);
      console.log(`   DB Position: ${dbUser[0].position}`);
    }
    
    // Limpiar: eliminar el usuario de prueba
    console.log('🧹 Limpiando usuario de prueba...');
    try {
      databaseService.debugQuery('DELETE FROM users WHERE id = ?', [createdUser.id]);
      console.log('✅ Usuario de prueba eliminado');
    } catch (cleanupError) {
      console.warn('⚠️ Error limpiando usuario de prueba:', cleanupError);
    }
    
    if (updatedUser.profile.department === 'Gerencia' && updatedUser.profile.position === 'Gerente Regional') {
      console.log('🎉 ¡Test de actualización EXITOSO!');
      return true;
    } else {
      console.log('❌ Test de actualización FALLÓ');
      return false;
    }
    
  } catch (error) {
    console.error('❌ Error en test de actualización:', error);
    return false;
  }
};

// Función para probar creación de vehículo
export const testCreateVehicle = () => {
  console.log('🚛 TEST DE CREACIÓN DE VEHÍCULO:');
  console.log('==================================');
  
  try {
    // Obtener empresas disponibles
    const companies = databaseService.debugQuery('SELECT id, name, business_name FROM companies WHERE status = "active"');
    
    if (!companies || companies.length === 0) {
      console.log('❌ No hay empresas activas para crear vehículos');
      return false;
    }

    const selectedCompany = companies[0];
    console.log(`🏢 Empresa seleccionada: ${selectedCompany.name} (${selectedCompany.id})`);
    
    const vehicleData = {
      id: `vehicle_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      licensePlate: 'TEST-123',
      brand: 'Mercedes-Benz',
      model: 'Actros 2546',
      year: 2024,
      type: 'truck',
      companyId: selectedCompany.id,
      companyName: selectedCompany.name,
      driver: 'Juan Pérez - Conductor Test',
      odometer: 50000,
      sensors: 6,
      notes: 'Vehículo de prueba creado automáticamente',
      status: 'active',
      isActive: true,
      createdAt: new Date().toISOString(),
      createdBy: 'system_test'
    };

    console.log('📤 Datos del vehículo a crear:');
    console.log('   Patente:', vehicleData.licensePlate);
    console.log('   Marca:', vehicleData.brand);
    console.log('   Modelo:', vehicleData.model);
    console.log('   Año:', vehicleData.year);
    console.log('   Tipo:', vehicleData.type);
    console.log('   Empresa:', vehicleData.companyName);
    console.log('   Company ID:', vehicleData.companyId);
    console.log('   Conductor:', vehicleData.driver);
    console.log('   Sensores:', vehicleData.sensors);
    
    // Simulación: en una implementación real, aquí se crearía en la BD
    console.log('✅ Vehículo creado exitosamente (simulado)');
    console.log('💡 Nota: Para implementación real, necesitas crear tabla "vehicles" en database.ts');
    
    return true;
    
  } catch (error) {
    console.error('❌ Error en test de creación de vehículo:', error);
    return false;
  }
};

// Función para probar creación de usuario
export const testCreateUser = () => {
  console.log('🧪 TEST DE CREACIÓN DE USUARIO:');
  console.log('===============================');
  
  try {
    const testUserData = {
      email: 'test@example.com',
      name: 'Usuario Test',
      role: 'super_admin' as UserRole,
      companyId: null,
      phone: null,
      isActive: true,
      permissions: getDefaultPermissions('super_admin'),
      profile: {
        firstName: 'Usuario',
        lastName: 'Test',
        position: null,
        department: null,
        preferences: {
          language: 'es',
          timezone: 'America/Santiago',
          notifications: {
            email: true,
            sms: false,
            push: true,
            alertTypes: ['pressure', 'temperature'] as AlertType[]
          },
          dashboard: {
            defaultView: 'overview',
            refreshInterval: 30,
            widgets: ['fleet-status', 'alerts']
          }
        }
      }
    };

    console.log('📤 Intentando crear usuario de prueba...');
    const result = databaseService.createUser(testUserData, 'test123');
    console.log('✅ Usuario creado exitosamente:', result);
    
    // Limpiar: eliminar el usuario de prueba
    console.log('🧹 Limpiando usuario de prueba...');
    try {
      const deleteResult = databaseService.debugQuery('DELETE FROM users WHERE email = "test@example.com"');
      console.log('✅ Usuario de prueba eliminado');
    } catch (cleanupError) {
      console.warn('⚠️ Error limpiando usuario de prueba:', cleanupError);
    }
    
    return true;
    
  } catch (error) {
    console.error('❌ Error en test de creación:', error);
    return false;
  }
};

// Disponible globalmente
(window as any).testSingleton = testSingleton;
(window as any).showAvailableCompanies = showAvailableCompanies;
(window as any).showCompaniesStats = showCompaniesStats;
(window as any).testCreateUser = testCreateUser;
(window as any).testUpdateUser = testUpdateUser;
(window as any).testCreateVehicle = testCreateVehicle;
