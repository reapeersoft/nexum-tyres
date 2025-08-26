import React, { useState, useEffect } from 'react';
import { databaseService } from '@/services/database';
import { debugAuthentication } from '@/services/verification-debug';
import { emergencyLoginFix } from '@/services/login-fix';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { User, Company } from '@/lib/models';

export const DatabaseTest: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [testResults, setTestResults] = useState<string[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);

  const addResult = (message: string) => {
    setTestResults(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  const runDatabaseTests = async () => {
    setIsLoading(true);
    setTestResults([]);

    try {
      addResult("🧪 Iniciando pruebas de base de datos...");

      // Test 1: Verificar que la DB está inicializada
      const isInitialized = await databaseService.isDatabaseInitialized();
      addResult(`✅ Base de datos inicializada: ${isInitialized}`);

      // Test 2: Obtener compañías
      const companiesResult = await databaseService.getCompanies();
      setCompanies(companiesResult);
      addResult(`✅ Compañías encontradas: ${companiesResult.length}`);

      // Test 3: Obtener usuarios
      const usersResult = await databaseService.getUsers();
      setUsers(usersResult);
      addResult(`✅ Usuarios encontrados: ${usersResult.length}`);

      // Test 4: Buscar usuario de prueba
      const testUser = await databaseService.getUserByEmail('admin@wheels.com');
      addResult(`✅ Usuario super admin encontrado: ${testUser ? 'Sí' : 'No'}`);

      // Test 5: Verificar credenciales de login
      const loginTest = await databaseService.getUserByEmailAndPassword('admin@wheels.com', 'admin123');
      addResult(`✅ Login de super admin: ${loginTest ? 'Funcionando' : 'ERROR - No funciona'}`);

      // Test 6: Verificar estructura de tablas
      const tables = await databaseService.getTables();
      addResult(`✅ Tablas en la DB: ${tables.join(', ')}`);

      // Test 7: Listar todos los emails de usuarios (para debug)
      const allUsers = await databaseService.getUsers();
      const userEmails = allUsers.map(u => u.email).join(', ');
      addResult(`📧 Emails en la DB: ${userEmails}`);

      addResult("🎉 Todas las pruebas completadas exitosamente!");

    } catch (error) {
      console.error('Error en pruebas:', error);
      addResult(`❌ Error: ${error instanceof Error ? error.message : 'Error desconocido'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const clearDatabase = async () => {
    setIsLoading(true);
    try {
      addResult("🗑️ Limpiando base de datos...");
      await databaseService.clearAllData();
      addResult("✅ Base de datos limpiada");
      
      // Reinicializar
      addResult("🔄 Reinicializando datos de prueba...");
      await databaseService.seedData();
      addResult("✅ Datos de prueba cargados");
      
      // Actualizar listas
      const companiesResult = await databaseService.getCompanies();
      const usersResult = await databaseService.getUsers();
      setCompanies(companiesResult);
      setUsers(usersResult);
      
    } catch (error) {
      console.error('Error al limpiar DB:', error);
      addResult(`❌ Error: ${error instanceof Error ? error.message : 'Error desconocido'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const forceReinitialize = async () => {
    setIsLoading(true);
    try {
      addResult("🔄 Forzando reinicialización completa...");
      await databaseService.forceReinitialize();
      addResult("✅ Base de datos reinicializada desde cero");
      
      // Actualizar listas
      const companiesResult = await databaseService.getCompanies();
      const usersResult = await databaseService.getUsers();
      setCompanies(companiesResult);
      setUsers(usersResult);
      
    } catch (error) {
      console.error('Error al reinicializar DB:', error);
      addResult(`❌ Error: ${error instanceof Error ? error.message : 'Error desconocido'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const runEmergencyFix = async () => {
    setIsLoading(true);
    try {
      addResult("� Ejecutando arreglo de emergencia para login...");
      const result = await emergencyLoginFix();
      
      if (result) {
        addResult("✅ Arreglo de emergencia completado!");
        addResult("🎯 Intenta hacer login con admin@wheels.com / admin123");
      } else {
        addResult("❌ Error en el arreglo de emergencia");
      }
      
      // Actualizar listas después del arreglo
      const companiesResult = await databaseService.getCompanies();
      const usersResult = await databaseService.getUsers();
      setCompanies(companiesResult);
      setUsers(usersResult);
      
    } catch (error) {
      console.error('Error en arreglo de emergencia:', error);
      addResult(`❌ Error: ${error instanceof Error ? error.message : 'Error desconocido'}`);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // Cargar datos iniciales
    runDatabaseTests();
  }, []);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Pruebas de Base de Datos SQLite</h1>
        <div className="space-x-2">
          <Button 
            onClick={runDatabaseTests} 
            disabled={isLoading}
          >
            {isLoading ? 'Ejecutando...' : 'Ejecutar Pruebas'}
          </Button>
          <Button 
            variant="secondary"
            onClick={runEmergencyFix} 
            disabled={isLoading}
          >
            � Arreglo Emergencia
          </Button>
          <Button 
            variant="destructive"
            onClick={clearDatabase} 
            disabled={isLoading}
          >
            Limpiar DB
          </Button>
          <Button 
            variant="outline"
            onClick={forceReinitialize} 
            disabled={isLoading}
          >
            🔄 Reinicializar
          </Button>
        </div>
      </div>

      {/* Información de credenciales */}
      <Card className="border-blue-200 bg-blue-50">
        <CardHeader>
          <CardTitle className="text-blue-800">🔐 Credenciales de Prueba</CardTitle>
        </CardHeader>
        <CardContent className="text-blue-700">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <strong>Super Admin:</strong><br />
              Email: admin@wheels.com<br />
              Password: admin123
            </div>
            <div>
              <strong>Admin de Empresa:</strong><br />
              Email: admin@transportesnorte.com<br />
              Password: admin123
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Resultados de pruebas */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Resultados de Pruebas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-black text-green-400 p-4 rounded-lg font-mono text-sm max-h-96 overflow-y-auto">
              {testResults.length === 0 && (
                <div className="text-gray-500">Ejecute las pruebas para ver los resultados...</div>
              )}
              {testResults.map((result, index) => (
                <div key={index} className="mb-1">
                  {result}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Estadísticas */}
        <Card>
          <CardHeader>
            <CardTitle>Estadísticas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="text-sm text-muted-foreground">Compañías</div>
              <div className="text-2xl font-bold">{companies.length}</div>
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Usuarios</div>
              <div className="text-2xl font-bold">{users.length}</div>
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Usuarios Activos</div>
              <div className="text-2xl font-bold text-green-600">
                {users.filter(u => u.isActive).length}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Lista de Compañías */}
        <Card>
          <CardHeader>
            <CardTitle>Compañías ({companies.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {companies.map((company) => (
                <div key={company.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <div className="font-medium">{company.name}</div>
                    <div className="text-sm text-muted-foreground">{company.subscription.plan}</div>
                  </div>
                  <Badge variant={company.status === 'active' ? 'default' : 'secondary'}>
                    {company.status}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Lista de Usuarios */}
        <Card>
          <CardHeader>
            <CardTitle>Usuarios ({users.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {users.map((user) => (
                <div key={user.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <div className="font-medium">{user.name}</div>
                    <div className="text-sm text-muted-foreground">{user.email}</div>
                    <div className="text-xs text-muted-foreground">{user.role}</div>
                  </div>
                  <Badge variant={user.isActive ? 'default' : 'secondary'}>
                    {user.isActive ? 'Activo' : 'Inactivo'}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default DatabaseTest;
