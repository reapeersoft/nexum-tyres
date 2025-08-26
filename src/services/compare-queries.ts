/**
 * TEST COMPARATIVO DE CONSULTAS
 * Investigar por qué debugQuery devuelve 0 pero otras consultas funcionan
 */

import { databaseService } from './database';

export const compareQueries = () => {
  console.log('🔬 COMPARE-QUERIES.TS - Comparando métodos de consulta');
  console.log('=====================================================');
  
  try {
    // 1. Test con getUsers() - sabemos que funciona
    console.log('1. 📊 Test con getUsers():');
    const users = databaseService.getUsers();
    console.log('   Resultado:', users.length, 'usuarios');
    users.forEach((user, i) => {
      console.log(`   ${i+1}. ${user.email}`);
    });
    
    // 2. Test con consulta SQL directa - sabemos que funciona
    console.log('2. 🔍 Test con query() directa:');
    const sqlUsers = databaseService.query('SELECT email FROM users ORDER BY email');
    console.log('   Resultado:', sqlUsers.length, 'usuarios');
    sqlUsers.forEach((user, i) => {
      console.log(`   ${i+1}. ${user.email}`);
    });
    
    // 3. Test con debugQuery - el que falla
    console.log('3. 🐛 Test con debugQuery():');
    const debugUsers = databaseService.debugQuery('SELECT email FROM users ORDER BY email');
    console.log('   Resultado:', debugUsers.length, 'usuarios');
    debugUsers.forEach((user, i) => {
      console.log(`   ${i+1}. ${user.email}`);
    });
    
    // 4. Test específico para admin@wheels.com
    console.log('4. 🎯 Test específico para admin@wheels.com:');
    
    console.log('   4a. Con query():');
    const queryAdmin = databaseService.query('SELECT * FROM users WHERE email = ?', ['admin@wheels.com']);
    console.log('       Resultado:', queryAdmin.length, 'usuarios');
    if (queryAdmin.length > 0) {
      console.log('       Usuario:', queryAdmin[0]);
    }
    
    console.log('   4b. Con debugQuery():');
    const debugAdmin = databaseService.debugQuery('SELECT * FROM users WHERE email = ?', ['admin@wheels.com']);
    console.log('       Resultado:', debugAdmin.length, 'usuarios');
    if (debugAdmin.length > 0) {
      console.log('       Usuario:', debugAdmin[0]);
    }
    
    // 5. Verificar si las instancias de DB son diferentes
    console.log('5. 🔍 Verificando instancias de base de datos:');
    const globalDB = (window as any).SHARED_DATABASE;
    console.log('   window.SHARED_DATABASE existe:', !!globalDB);
    
    // 6. Test manual del proceso de login
    console.log('6. 🔐 Simulando proceso de login paso a paso:');
    console.log('   6a. Buscando por email con query():');
    const emailSearch = databaseService.query('SELECT * FROM users WHERE email = ?', ['admin@wheels.com']);
    console.log('       Encontrados:', emailSearch.length);
    
    if (emailSearch.length > 0) {
      const user = emailSearch[0];
      console.log('   6b. Verificando credenciales:');
      console.log('       Email match:', user.email === 'admin@wheels.com');
      console.log('       Password match:', user.password_hash === 'admin123');
      console.log('       Is active:', user.is_active === 1);
      
      if (user.email === 'admin@wheels.com' && user.password_hash === 'admin123' && user.is_active === 1) {
        console.log('   ✅ Login manual exitoso!');
      } else {
        console.log('   ❌ Login manual falló');
      }
    }
    
    console.log('=====================================================');
    
  } catch (error) {
    console.error('❌ Error en comparación de consultas:', error);
  }
};

// Auto-ejecutar
if (import.meta.env.DEV) {
  setTimeout(() => {
    console.log('🔬 COMPARE-QUERIES.TS - Ejecutando...');
    compareQueries();
  }, 3000);
}

// Disponible globalmente
(window as any).compareQueries = compareQueries;
