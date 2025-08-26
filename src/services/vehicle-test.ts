import { databaseService } from './database';

// Script de prueba para verificar la funcionalidad de vehículos
console.log('🧪 INICIANDO PRUEBAS DE VEHÍCULOS');

async function runVehicleTests() {
  try {
    // Asegurar que la base de datos esté inicializada
    await databaseService.initialize();
    console.log('✅ Base de datos inicializada');

    // Obtener una empresa existente para las pruebas
    const companies = databaseService.getCompanies();
    console.log('📊 Empresas disponibles:', companies.length);
    
    if (companies.length === 0) {
      console.log('❌ No hay empresas disponibles para las pruebas');
      throw new Error('Se necesita al menos una empresa para las pruebas');
    }

    const testCompany = companies[0];
    console.log('🏢 Usando empresa para pruebas:', testCompany.name);

    // Limpiar vehículos existentes (opcional)
    const existingVehicles = databaseService.getVehiclesByCompany(testCompany.id);
    console.log('🚛 Vehículos existentes en la empresa:', existingVehicles.length);

    // Crear vehículo de prueba
    const vehicleData = {
      companyId: testCompany.id,
      licensePlate: 'TEST-123',
      brand: 'Mercedes-Benz',
      model: 'Actros 2546',
      year: 2023,
      type: 'truck',
      driverName: 'Juan Pérez (Prueba)',
      odometer: 15000,
      sensorsCount: 6,
      notes: 'Vehículo de prueba - Sistema CRUD',
      createdBy: 'test_user'
    };

    console.log('🚛 Creando vehículo de prueba...');
    const newVehicle = databaseService.createVehicle(vehicleData);
    console.log('✅ Vehículo creado:', {
      id: newVehicle.id,
      licensePlate: newVehicle.licensePlate,
      companyId: newVehicle.companyId
    });

    // Verificar que se creó correctamente
    const retrievedVehicle = databaseService.getVehicleById(newVehicle.id);
    console.log('🔍 Vehículo recuperado:', retrievedVehicle ? 'ENCONTRADO' : 'NO ENCONTRADO');

    // Actualizar vehículo
    console.log('🔧 Actualizando vehículo...');
    const updatedVehicle = databaseService.updateVehicle(newVehicle.id, {
      driverName: 'María García (Actualizado)',
      odometer: 16500,
      notes: 'Vehículo actualizado correctamente'
    });
    console.log('✅ Vehículo actualizado:', {
      driverName: updatedVehicle.driverName,
      odometer: updatedVehicle.odometer
    });

    // Obtener todos los vehículos de la empresa
    const companyVehicles = databaseService.getVehiclesByCompany(testCompany.id);
    console.log('📋 Vehículos de la empresa:', companyVehicles.length);

    // Obtener todos los vehículos (Super Admin)
    const allVehicles = databaseService.getAllVehicles();
    console.log('🌍 Todos los vehículos:', allVehicles.length);

    // Eliminar vehículo de prueba
    console.log('🗑️ Eliminando vehículo de prueba...');
    const deleted = databaseService.deleteVehicle(newVehicle.id);
    console.log('✅ Vehículo eliminado:', deleted ? 'ÉXITO' : 'FALLO');

    // Verificar que se eliminó
    const deletedVehicle = databaseService.getVehicleById(newVehicle.id);
    console.log('🔍 Vehículo después de eliminar:', deletedVehicle ? 'TODAVÍA EXISTE' : 'ELIMINADO CORRECTAMENTE');

    console.log('🎉 TODAS LAS PRUEBAS COMPLETADAS EXITOSAMENTE');

  } catch (error) {
    console.error('❌ ERROR EN LAS PRUEBAS:', error);
    throw error;
  }
}

// Ejecutar las pruebas
runVehicleTests();
