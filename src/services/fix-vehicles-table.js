// SOLUCIÓN RÁPIDA PARA EL ERROR "no such table: vehicles"
// Ejecuta este código en la consola del navegador

console.log('🔧 INICIANDO SOLUCIÓN RÁPIDA PARA TABLA VEHICLES');

try {
  // 1. Verificar estado actual
  console.log('1️⃣ Verificando estado actual...');
  
  if (typeof window.checkTables === 'function') {
    const existingTables = window.checkTables();
    console.log('📋 Tablas encontradas:', existingTables);
  }
  
  // 2. Recrear tabla de vehículos si la función está disponible
  if (typeof window.recreateVehiclesTable === 'function') {
    console.log('2️⃣ Recreando tabla vehicles...');
    window.recreateVehiclesTable();
  } else {
    console.log('2️⃣ Función de recreación no disponible, usando método directo...');
    
    // Método directo para recrear tabla
    if (window.databaseService) {
      const db = window.databaseService;
      
      // Ejecutar SQL directamente para crear tabla
      db.debugQuery(`
        CREATE TABLE IF NOT EXISTS vehicles (
          id TEXT PRIMARY KEY,
          company_id TEXT NOT NULL,
          license_plate TEXT NOT NULL,
          brand TEXT NOT NULL,
          model TEXT NOT NULL,
          year INTEGER NOT NULL,
          type TEXT NOT NULL CHECK (type IN ('truck', 'bus', 'van', 'trailer', 'pickup', 'car')),
          status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'maintenance', 'inactive', 'out_of_service')),
          driver_name TEXT,
          odometer INTEGER DEFAULT 0,
          fuel_level REAL DEFAULT NULL,
          sensors_count INTEGER DEFAULT 4,
          notes TEXT,
          is_active INTEGER NOT NULL DEFAULT 1,
          created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
          updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
          created_by TEXT NOT NULL,
          FOREIGN KEY (company_id) REFERENCES companies(id),
          UNIQUE(license_plate, company_id)
        );
      `);
      
      console.log('✅ Tabla vehicles creada directamente');
    }
  }
  
  // 3. Verificar que la tabla se creó correctamente
  console.log('3️⃣ Verificando tabla creada...');
  if (window.checkTables) {
    const tablesAfter = window.checkTables();
    const hasVehicles = tablesAfter.some(t => t.name === 'vehicles');
    console.log('🚛 Tabla vehicles existe:', hasVehicles ? '✅ SÍ' : '❌ NO');
  }
  
  // 4. Probar creación de vehículo
  if (typeof window.testVehicleCreation === 'function') {
    console.log('4️⃣ Probando creación de vehículo...');
    const testResult = window.testVehicleCreation();
    if (testResult) {
      console.log('🎉 ¡PROBLEMA RESUELTO! Ahora puedes crear vehículos');
    }
  }
  
} catch (error) {
  console.error('❌ Error en solución rápida:', error);
  console.log('🔄 Intentando reinicialización completa...');
  
  if (typeof window.forceReinitializeDB === 'function') {
    window.forceReinitializeDB().then(() => {
      console.log('✅ Reinicialización completa exitosa');
      console.log('🔄 Recarga la página para aplicar cambios');
    });
  }
}

console.log('🏁 SOLUCIÓN RÁPIDA COMPLETADA');
console.log('📝 Si el problema persiste, ejecuta: window.forceReinitializeDB()');
