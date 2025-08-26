import type { SQLJSDatabase } from './sql-types';
import type { 
  User, 
  Company, 
  UserRole,
  CompanyStatus,
  SubscriptionPlan
} from '@/lib/models';
import { getDefaultPermissions } from '@/lib/models';
import { loadSqlJsFromCDN } from './sql-cdn';

/**
 * WHEELS - Servicio de Base de Datos SQLite (Versión Singleton Forzado)
 * 
 * Este archivo gestiona toda la interacción con la base de datos SQLite
 * usando SQL.js para el almacenamiento persistente en el navegador
 * 
 * FORZAMOS SINGLETON GLOBAL PARA EVITAR INSTANCIAS MÚLTIPLES
 */

// Variable global para forzar singleton - MÁS AGRESIVO
declare global {
  interface Window {
    GLOBAL_DATABASE_SERVICE?: DatabaseService;
    DATABASE_SINGLETON_FORCED?: boolean;
  }
}

// FORZAR SINGLETON INMEDIATAMENTE
if (typeof window !== 'undefined') {
  if (!window.DATABASE_SINGLETON_FORCED) {
    console.log('🔒 FORZANDO SINGLETON GLOBAL INMEDIATAMENTE');
    window.DATABASE_SINGLETON_FORCED = true;
  }
}

let globalDatabaseInstance: DatabaseService | null = null;

class DatabaseService {
  private db: SQLJSDatabase | null = null;
  private isInitialized = false;

  constructor() {
    // FORZAR SINGLETON MÁS AGRESIVO: Verificar múltiples lugares
    if (globalDatabaseInstance) {
      console.log('🔄 SINGLETON: Reutilizando instancia globalDatabaseInstance');
      return globalDatabaseInstance;
    }
    
    if (typeof window !== 'undefined' && window.GLOBAL_DATABASE_SERVICE) {
      console.log('🔄 SINGLETON: Reutilizando instancia window.GLOBAL_DATABASE_SERVICE');
      globalDatabaseInstance = window.GLOBAL_DATABASE_SERVICE;
      return window.GLOBAL_DATABASE_SERVICE;
    }
    
    console.log('🆕 SINGLETON: Creando nueva instancia de DatabaseService');
    globalDatabaseInstance = this;
    
    // Guardar inmediatamente en window
    if (typeof window !== 'undefined') {
      window.GLOBAL_DATABASE_SERVICE = this;
      console.log('💾 SINGLETON: Instancia guardada en window.GLOBAL_DATABASE_SERVICE');
    }
    
    // FORZAR COMPARTIR LA MISMA DATABASE FÍSICA
    if (typeof window !== 'undefined' && (window as any).SHARED_DATABASE) {
      console.log('🔗 SHARED DB: Reutilizando base de datos física compartida');
      this.db = (window as any).SHARED_DATABASE;
      this.isInitialized = true;
    }
  }

  /**
   * Inicializa la base de datos SQLite
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      console.log('🚀 Iniciando configuración de SQL.js...');
      
      // Usar implementación CDN directa más confiable
      const SQL = await loadSqlJsFromCDN();
      console.log('✅ SQL.js inicializado correctamente desde CDN');

      // Verificar si existe una base de datos guardada en localStorage
      const savedDb = localStorage.getItem('wheels_database');
      
      if (savedDb) {
        try {
          // Cargar base de datos existente
          const uint8Array = new Uint8Array(JSON.parse(savedDb));
          this.db = new SQL.Database(uint8Array);
          console.log('📁 Base de datos cargada desde localStorage');
          
          // Verificar que todas las tablas existen
          await this.verifyAndCreateMissingTables();
          
        } catch (parseError) {
          console.warn('⚠️ Error al cargar DB guardada, creando nueva:', parseError);
          this.db = new SQL.Database();
          await this.createTables();
          await this.seedInitialData();
        }
      } else {
        // Crear nueva base de datos
        this.db = new SQL.Database();
        await this.createTables();
        await this.seedInitialData();
        console.log('🗃️ Nueva base de datos creada');
      }

      this.isInitialized = true;
      
      // GUARDAR LA BASE DE DATOS FÍSICA EN WINDOW PARA COMPARTIR
      if (typeof window !== 'undefined') {
        (window as any).SHARED_DATABASE = this.db;
        console.log('🔗 SHARED DB: Base de datos física guardada para compartir');
      }
      
      console.log('✅ Base de datos SQLite inicializada correctamente');
    } catch (error) {
      console.error('❌ Error al inicializar la base de datos:', error);
      throw new Error(`Error al inicializar SQLite: ${(error as Error).message}`);
    }
  }

  /**
   * Crea todas las tablas necesarias para el sistema multi-tenant
   */
  private async createTables(): Promise<void> {
    if (!this.db) throw new Error('Base de datos no inicializada');

    const createTablesSQL = `
      -- Tabla de empresas
      CREATE TABLE IF NOT EXISTS companies (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        business_name TEXT NOT NULL,
        tax_id TEXT NOT NULL UNIQUE,
        email TEXT NOT NULL,
        phone TEXT NOT NULL,
        address_street TEXT NOT NULL,
        address_city TEXT NOT NULL,
        address_state TEXT NOT NULL,
        address_country TEXT NOT NULL,
        address_postal_code TEXT NOT NULL,
        status TEXT NOT NULL CHECK (status IN ('active', 'suspended', 'trial', 'expired')),
        subscription_plan TEXT NOT NULL CHECK (subscription_plan IN ('basic', 'professional', 'enterprise')),
        subscription_start_date TEXT NOT NULL,
        subscription_end_date TEXT NOT NULL,
        subscription_monthly_price REAL NOT NULL,
        max_vehicles INTEGER NOT NULL,
        max_users INTEGER NOT NULL,
        admin_user_id TEXT,
        is_active INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        created_by TEXT NOT NULL
      );

      -- Tabla de usuarios
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        name TEXT NOT NULL,
        role TEXT NOT NULL CHECK (role IN ('super_admin', 'company_admin', 'operator', 'viewer')),
        company_id TEXT,
        avatar TEXT,
        phone TEXT,
        first_name TEXT NOT NULL,
        last_name TEXT NOT NULL,
        position TEXT,
        department TEXT,
        preferences_language TEXT NOT NULL DEFAULT 'es',
        preferences_timezone TEXT NOT NULL DEFAULT 'UTC',
        preferences_notifications_email INTEGER NOT NULL DEFAULT 1,
        preferences_notifications_sms INTEGER NOT NULL DEFAULT 0,
        preferences_notifications_push INTEGER NOT NULL DEFAULT 1,
        is_active INTEGER NOT NULL DEFAULT 1,
        last_login TEXT,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (company_id) REFERENCES companies(id)
      );

      -- Tabla de vehículos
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
    `;

    this.db.exec(createTablesSQL);
    console.log('📊 Tablas creadas correctamente');
  }

  /**
   * Verifica que todas las tablas necesarias existen y crea las que faltan
   */
  async verifyAndCreateMissingTables(): Promise<void> {
    if (!this.db) throw new Error('Base de datos no inicializada');

    try {
      // Verificar si la tabla de vehículos existe
      const tablesQuery = `
        SELECT name FROM sqlite_master 
        WHERE type='table' AND name IN ('companies', 'users', 'vehicles')
      `;
      
      const existingTables = this.db.exec(tablesQuery);
      const tableNames = existingTables.length > 0 
        ? existingTables[0].values.map(row => row[0]) 
        : [];
      
      console.log('🔍 Tablas existentes:', tableNames);
      
      const requiredTables = ['companies', 'users', 'vehicles'];
      const missingTables = requiredTables.filter(table => !tableNames.includes(table));
      
      if (missingTables.length > 0) {
        console.log('⚠️ Tablas faltantes detectadas:', missingTables);
        
        // Si falta la tabla de vehículos, crearla específicamente
        if (missingTables.includes('vehicles')) {
          console.log('🚛 Creando tabla vehicles que falta...');
          const createVehiclesSQL = `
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
          `;
          this.db.exec(createVehiclesSQL);
          console.log('✅ Tabla vehicles creada exitosamente');
        }
        
        // Si faltan otras tablas, crear todas
        if (missingTables.length > 1 || (missingTables.length === 1 && !missingTables.includes('vehicles'))) {
          console.log('🔧 Recreando todas las tablas...');
          await this.createTables();
        }
        
        // Guardar cambios
        this.persistToStorage();
      } else {
        console.log('✅ Todas las tablas requeridas están presentes');
      }
      
    } catch (error) {
      console.error('❌ Error verificando tablas:', error);
      // Si hay error, recrear todas las tablas
      console.log('🔄 Recreando todas las tablas por seguridad...');
      await this.createTables();
    }
  }

  /**
   * Llena la base de datos con datos iniciales
   */
  private async seedInitialData(): Promise<void> {
    if (!this.db) throw new Error('Base de datos no inicializada');

    try {
      // Crear empresas de demo
      await this.createDemoCompanies();
      
      // Crear usuarios de demo
      await this.createDemoUsers();

      console.log('🌱 Datos iniciales insertados correctamente');
      this.persistToStorage();
    } catch (error) {
      console.error('❌ Error al insertar datos iniciales:', error);
      throw error;
    }
  }

  /**
   * Crea las empresas de demostración
   */
  private async createDemoCompanies(): Promise<void> {
    if (!this.db) return;

    const companies = [
      {
        id: 'company_1',
        name: 'Transportes del Norte S.A.',
        business_name: 'Transportes del Norte S.A.',
        tax_id: '76123456-7',
        email: 'contacto@transportesnorte.com',
        phone: '+56 2 2345 6789',
        address_street: 'Av. Las Condes 1234',
        address_city: 'Santiago',
        address_state: 'Región Metropolitana',
        address_country: 'Chile',
        address_postal_code: '7550000',
        status: 'active',
        subscription_plan: 'professional',
        subscription_start_date: '2024-01-01T00:00:00Z',
        subscription_end_date: '2024-12-31T23:59:59Z',
        subscription_monthly_price: 299.99,
        max_vehicles: 50,
        max_users: 25,
        admin_user_id: 'user_admin_1',
        created_by: 'super_admin'
      },
      {
        id: 'company_2',
        name: 'Logística Express Chile',
        business_name: 'Logística Express Chile Limitada',
        tax_id: '77234567-8',
        email: 'info@logisticaexpress.cl',
        phone: '+56 2 3456 7890',
        address_street: 'Av. Providencia 2468',
        address_city: 'Santiago',
        address_state: 'Región Metropolitana',
        address_country: 'Chile',
        address_postal_code: '7500000',
        status: 'active',
        subscription_plan: 'enterprise',
        subscription_start_date: '2024-01-01T00:00:00Z',
        subscription_end_date: '2024-12-31T23:59:59Z',
        subscription_monthly_price: 599.99,
        max_vehicles: 200,
        max_users: 100,
        admin_user_id: 'user_admin_2',
        created_by: 'super_admin'
      }
    ];

    const insertCompanySQL = `
      INSERT INTO companies (
        id, name, business_name, tax_id, email, phone,
        address_street, address_city, address_state, address_country, address_postal_code,
        status, subscription_plan, subscription_start_date, subscription_end_date,
        subscription_monthly_price, max_vehicles, max_users, admin_user_id, created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    companies.forEach(company => {
      this.db!.run(insertCompanySQL, [
        company.id, company.name, company.business_name, company.tax_id,
        company.email, company.phone, company.address_street, company.address_city,
        company.address_state, company.address_country, company.address_postal_code,
        company.status, company.subscription_plan, company.subscription_start_date,
        company.subscription_end_date, company.subscription_monthly_price,
        company.max_vehicles, company.max_users, company.admin_user_id, company.created_by
      ]);
    });
  }

  /**
   * Crea usuarios de demostración
   */
  private async createDemoUsers(): Promise<void> {
    if (!this.db) return;

    const users = [
      {
        id: 'user_super_admin',
        email: 'admin@wheels.com',
        password_hash: 'admin123',
        name: 'Administrador WHEELS',
        role: 'super_admin',
        company_id: null,
        first_name: 'Super',
        last_name: 'Admin'
      },
      {
        id: 'user_admin_1',
        email: 'admin@transportesnorte.com',
        password_hash: 'admin123',
        name: 'Carlos Rodriguez',
        role: 'company_admin',
        company_id: 'company_1',
        first_name: 'Carlos',
        last_name: 'Rodriguez',
        position: 'Gerente de Operaciones',
        department: 'Operaciones'
      },
      {
        id: 'user_admin_2',
        email: 'admin@logisticaexpress.cl',
        password_hash: 'admin123',
        name: 'Maria González',
        role: 'company_admin',
        company_id: 'company_2',
        first_name: 'Maria',
        last_name: 'González',
        position: 'Directora de Logística',
        department: 'Logística'
      },
      {
        id: 'user_operator_1',
        email: 'operador@transportesnorte.com',
        password_hash: 'operator123',
        name: 'Pedro Martínez',
        role: 'operator',
        company_id: 'company_1',
        first_name: 'Pedro',
        last_name: 'Martínez',
        position: 'Operador de Flota',
        department: 'Operaciones'
      }
    ];

    const insertUserSQL = `
      INSERT INTO users (
        id, email, password_hash, name, role, company_id,
        first_name, last_name, position, department
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    users.forEach(user => {
      this.db!.run(insertUserSQL, [
        user.id, user.email, user.password_hash, user.name,
        user.role, user.company_id, user.first_name, user.last_name,
        user.position || null, user.department || null
      ]);
    });
  }

  // ===========================
  // MÉTODOS DE CONSULTA
  // ===========================

  /**
   * Ejecuta una consulta SQL y retorna los resultados
   */
  private query(sql: string, params: any[] = []): any[] {
    // FORZAR USO DE BASE DE DATOS COMPARTIDA SI EXISTE
    let dbToUse = this.db;
    
    if (!dbToUse && typeof window !== 'undefined' && (window as any).SHARED_DATABASE) {
      console.log('🔗 QUERY: Usando base de datos compartida porque this.db es null');
      dbToUse = (window as any).SHARED_DATABASE;
    }
    
    if (!dbToUse) throw new Error('Base de datos no inicializada');
    
    try {
      const stmt = dbToUse.prepare(sql);
      
      // BIND de parámetros si existen
      if (params && params.length > 0) {
        stmt.bind(params);
      }
      
      const results: any[] = [];
      while (stmt.step()) {
        results.push(stmt.getAsObject());
      }
      stmt.free();
      return results;
    } catch (error) {
      console.error('Error en consulta SQL:', sql, params, error);
      throw error;
    }
  }

  // ===========================
  // MÉTODOS DE EMPRESAS
  // ===========================

  /**
   * Obtiene todas las empresas
   */
  getCompanies(): Company[] {
    const results = this.query('SELECT * FROM companies WHERE is_active = 1 ORDER BY name');
    return results.map(result => this.parseCompanyFromDb(result));
  }

  /**
   * Obtiene una empresa por ID
   */
  getCompanyById(id: string): Company | null {
    const results = this.query('SELECT * FROM companies WHERE id = ? AND is_active = 1', [id]);
    if (results.length === 0) return null;
    return this.parseCompanyFromDb(results[0]);
  }

  // ===========================
  // MÉTODOS DE USUARIOS
  // ===========================

  /**
   * Obtiene todos los usuarios
   */
  getUsers(): User[] {
    const results = this.query('SELECT * FROM users WHERE is_active = 1 ORDER BY name');
    return results.map(result => this.parseUserFromDb(result));
  }

  /**
   * Obtiene un usuario por ID
   */
  getUserById(id: string): User | null {
    const results = this.query('SELECT * FROM users WHERE id = ? AND is_active = 1', [id]);
    if (results.length === 0) return null;
    return this.parseUserFromDb(results[0]);
  }

  /**
   * Obtiene un usuario por email
   */
  getUserByEmail(email: string): User | null {
    const results = this.query('SELECT * FROM users WHERE email = ? AND is_active = 1', [email]);
    if (results.length === 0) return null;
    return this.parseUserFromDb(results[0]);
  }

  /**
   * Verifica credenciales de usuario (para login)
   */
  getUserByEmailAndPassword(email: string, password: string): User | null {
    console.log(`🔍 DEBUG LOGIN: Buscando usuario con email="${email}" y password="${password}"`);
    
    // Paso 1: Verificar que la base de datos existe
    console.log(`🔍 DEBUG LOGIN: Database instance exists: ${!!this.db}`);
    if (!this.db) return null;
    
    // SOLUCIÓN: Usar debugQuery que sabemos que funciona en lugar de query
    console.log(`🔧 DEBUG LOGIN: Usando debugQuery que funciona...`);
    const emailOnly = this.debugQuery('SELECT * FROM users WHERE email = ?', [email]);
    console.log(`🔍 DEBUG LOGIN: debugQuery solo email encontró ${emailOnly.length} resultados`);
    
    if (emailOnly.length > 0) {
      const user = emailOnly[0];
      console.log(`🔍 DEBUG LOGIN: Usuario encontrado - Email: "${user.email}", Password en DB: "${user.password_hash}", Active: ${user.is_active}`);
      
      // Verificar manualmente las condiciones (más confiable que SQL)
      const emailMatch = user.email === email;
      const passwordMatch = user.password_hash === password;
      const isActive = user.is_active === 1;
      
      console.log(`🔍 DEBUG LOGIN: Email match: ${emailMatch}, Password match: ${passwordMatch}, Is active: ${isActive}`);
      
      if (emailMatch && passwordMatch && isActive) {
        console.log(`✅ DEBUG LOGIN: ¡Login manual exitoso para ${user.email}!`);
        return this.parseUserFromDb(user);
      } else {
        if (!emailMatch) console.log(`❌ Email no coincide`);
        if (!passwordMatch) console.log(`❌ Password no coincide: "${user.password_hash}" vs "${password}"`);
        if (!isActive) console.log(`❌ Usuario no activo: ${user.is_active}`);
      }
    }
    
    console.log(`❌ DEBUG LOGIN: Login falló para ${email}`);
    return null;
  }

  /**
   * Actualiza la fecha de último login de un usuario
   */
  updateUserLastLogin(userId: string): void {
    const now = new Date().toISOString();
    this.db!.run('UPDATE users SET last_login = ?, updated_at = ? WHERE id = ?', [now, now, userId]);
    this.persistToStorage();
  }

  /**
   * Crea un nuevo usuario
   */
  createUser(userData: Omit<User, 'id' | 'createdAt' | 'updatedAt'>, password: string): User {
    const userId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const now = new Date().toISOString();

    console.log('🔧 DEBUG createUser - userData:', {
      email: userData.email,
      name: userData.name,
      role: userData.role,
      companyId: userData.companyId,
      phone: userData.phone
    });

    const insertSQL = `
      INSERT INTO users (
        id, email, password_hash, name, role, company_id, avatar, phone,
        first_name, last_name, position, department,
        preferences_language, preferences_timezone, preferences_notifications_email,
        preferences_notifications_sms, preferences_notifications_push,
        is_active, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const values = [
      userId,
      userData.email,
      password,
      userData.name,
      userData.role,
      userData.companyId || null, // Asegurar que es null en lugar de undefined
      userData.avatar || null,
      userData.phone || null,
      userData.profile?.firstName || userData.name.split(' ')[0],
      userData.profile?.lastName || userData.name.split(' ').slice(1).join(' '),
      userData.profile?.position || null,
      userData.profile?.department || null,
      userData.profile?.preferences?.language || 'es',
      userData.profile?.preferences?.timezone || 'UTC',
      userData.profile?.preferences?.notifications?.email ? 1 : 0,
      userData.profile?.preferences?.notifications?.sms ? 1 : 0,
      userData.profile?.preferences?.notifications?.push ? 1 : 0,
      userData.isActive ? 1 : 0,
      now,
      now
    ];

    console.log('🔧 DEBUG createUser - values:', values);

    try {
      this.db!.run(insertSQL, values);
      console.log('✅ Usuario insertado exitosamente en la base de datos');
    } catch (error) {
      console.error('❌ Error al insertar usuario en la base de datos:', error);
      console.error('SQL:', insertSQL);
      console.error('Values:', values);
      throw error;
    }

    this.persistToStorage();
    
    const createdUser = this.getUserById(userId);
    if (!createdUser) throw new Error('Error al crear usuario');
    return createdUser;
  }

  /**
   * Actualiza un usuario existente
   */
  updateUser(userId: string, updates: Partial<User>): User {
    const now = new Date().toISOString();
    
    const fields = [];
    const values = [];

    if (updates.name !== undefined) {
      fields.push('name = ?');
      values.push(updates.name);
    }
    if (updates.email !== undefined) {
      fields.push('email = ?');
      values.push(updates.email);
    }
    if (updates.phone !== undefined) {
      fields.push('phone = ?');
      values.push(updates.phone);
    }
    if (updates.avatar !== undefined) {
      fields.push('avatar = ?');
      values.push(updates.avatar);
    }
    if (updates.role !== undefined) {
      fields.push('role = ?');
      values.push(updates.role);
    }
    if (updates.companyId !== undefined) {
      fields.push('company_id = ?');
      values.push(updates.companyId);
    }
    if (updates.isActive !== undefined) {
      fields.push('is_active = ?');
      values.push(updates.isActive ? 1 : 0);
    }

    // Actualizar campos del perfil si están presentes
    if (updates.profile) {
      if (updates.profile.firstName !== undefined) {
        fields.push('first_name = ?');
        values.push(updates.profile.firstName);
      }
      if (updates.profile.lastName !== undefined) {
        fields.push('last_name = ?');
        values.push(updates.profile.lastName);
      }
      if (updates.profile.position !== undefined) {
        fields.push('position = ?');
        values.push(updates.profile.position);
      }
      if (updates.profile.department !== undefined) {
        fields.push('department = ?');
        values.push(updates.profile.department);
      }
    }

    if (fields.length > 0) {
      fields.push('updated_at = ?');
      values.push(now);
      values.push(userId);

      const updateSQL = `UPDATE users SET ${fields.join(', ')} WHERE id = ?`;
      console.log(`🔧 UPDATE USER SQL: ${updateSQL}`);
      console.log(`🔧 UPDATE USER VALUES:`, values);
      this.db!.run(updateSQL, values);
      this.persistToStorage();
    }

    const updatedUser = this.getUserById(userId);
    if (!updatedUser) throw new Error('Usuario no encontrado');
    return updatedUser;
  }

  // ===========================
  // MÉTODOS DE EMPRESAS - CRUD
  // ===========================

  /**
   * Crea una nueva empresa
   */
  createCompany(companyData: Omit<Company, 'id' | 'createdAt' | 'updatedAt'>): Company {
    const companyId = `company_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const now = new Date().toISOString();

    const insertSQL = `
      INSERT INTO companies (
        id, name, business_name, tax_id, email, phone,
        address_street, address_city, address_state, address_country, address_postal_code,
        status, subscription_plan, subscription_start_date, subscription_end_date,
        subscription_monthly_price, max_vehicles, max_users, admin_user_id, created_by,
        created_at, updated_at, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    this.db!.run(insertSQL, [
      companyId,
      companyData.name,
      companyData.businessName,
      companyData.taxId,
      companyData.email,
      companyData.phone,
      companyData.address.street,
      companyData.address.city,
      companyData.address.state,
      companyData.address.country,
      companyData.address.postalCode,
      companyData.status,
      companyData.subscription.plan,
      companyData.subscription.startDate.toISOString(),
      companyData.subscription.endDate.toISOString(),
      companyData.subscription.monthlyPrice,
      companyData.maxVehicles,
      companyData.maxUsers,
      companyData.adminUser || null,
      companyData.createdBy,
      now,
      now,
      companyData.isActive ? 1 : 0
    ]);

    this.persistToStorage();

    // Devolver la empresa creada
    const createdCompany = this.getCompanyById(companyId);
    if (!createdCompany) throw new Error('Error al crear empresa');
    return createdCompany;
  }

  // ===========================
  // MÉTODOS DE VEHÍCULOS - CRUD
  // ===========================

  /**
   * Crea un nuevo vehículo
   */
  createVehicle(vehicleData: {
    companyId: string;
    licensePlate: string;
    brand: string;
    model: string;
    year: number;
    type: string;
    driverName?: string;
    odometer?: number;
    sensorsCount?: number;
    notes?: string;
    createdBy: string;
  }): any {
    const vehicleId = `vehicle_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const now = new Date().toISOString();

    console.log('🚛 CREATING VEHICLE:', vehicleData);

    const insertSQL = `
      INSERT INTO vehicles (
        id, company_id, license_plate, brand, model, year, type,
        status, driver_name, odometer, sensors_count, notes,
        is_active, created_at, updated_at, created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    try {
      this.db!.run(insertSQL, [
        vehicleId,
        vehicleData.companyId,
        vehicleData.licensePlate.toUpperCase(),
        vehicleData.brand,
        vehicleData.model,
        vehicleData.year,
        vehicleData.type,
        'active',
        vehicleData.driverName || null,
        vehicleData.odometer || 0,
        vehicleData.sensorsCount || 4,
        vehicleData.notes || null,
        1, // is_active
        now,
        now,
        vehicleData.createdBy
      ]);

      this.persistToStorage();
      console.log('✅ Vehicle created successfully with ID:', vehicleId);

      // Devolver el vehículo creado
      const createdVehicle = this.getVehicleById(vehicleId);
      return createdVehicle;

    } catch (error) {
      console.error('❌ Error creating vehicle:', error);
      throw new Error(`Error al crear vehículo: ${(error as Error).message}`);
    }
  }

  /**
   * Obtiene un vehículo por ID
   */
  getVehicleById(id: string): any | null {
    try {
      const results = this.debugQuery('SELECT * FROM vehicles WHERE id = ? AND is_active = 1', [id]);
      if (results.length === 0) return null;
      return this.parseVehicleFromDb(results[0]);
    } catch (error) {
      console.error('Error getting vehicle by ID:', error);
      return null;
    }
  }

  /**
   * Obtiene todos los vehículos de una empresa
   */
  getVehiclesByCompany(companyId: string): any[] {
    try {
      const results = this.debugQuery(
        'SELECT * FROM vehicles WHERE company_id = ? AND is_active = 1 ORDER BY created_at DESC', 
        [companyId]
      );
      return results.map(result => this.parseVehicleFromDb(result));
    } catch (error) {
      console.error('Error getting vehicles by company:', error);
      return [];
    }
  }

  /**
   * Obtiene todos los vehículos (solo para Super Admin)
   */
  getAllVehicles(): any[] {
    try {
      const results = this.debugQuery(
        'SELECT v.*, c.name as company_name FROM vehicles v LEFT JOIN companies c ON v.company_id = c.id WHERE v.is_active = 1 ORDER BY v.created_at DESC'
      );
      return results.map(result => this.parseVehicleFromDb(result));
    } catch (error) {
      console.error('Error getting all vehicles:', error);
      return [];
    }
  }

  /**
   * Actualiza un vehículo
   */
  updateVehicle(vehicleId: string, updates: any): any {
    const now = new Date().toISOString();
    
    const fields = [];
    const values = [];

    if (updates.licensePlate !== undefined) {
      fields.push('license_plate = ?');
      values.push(updates.licensePlate.toUpperCase());
    }
    if (updates.brand !== undefined) {
      fields.push('brand = ?');
      values.push(updates.brand);
    }
    if (updates.model !== undefined) {
      fields.push('model = ?');
      values.push(updates.model);
    }
    if (updates.year !== undefined) {
      fields.push('year = ?');
      values.push(updates.year);
    }
    if (updates.type !== undefined) {
      fields.push('type = ?');
      values.push(updates.type);
    }
    if (updates.driverName !== undefined) {
      fields.push('driver_name = ?');
      values.push(updates.driverName);
    }
    if (updates.odometer !== undefined) {
      fields.push('odometer = ?');
      values.push(updates.odometer);
    }
    if (updates.sensorsCount !== undefined) {
      fields.push('sensors_count = ?');
      values.push(updates.sensorsCount);
    }
    if (updates.notes !== undefined) {
      fields.push('notes = ?');
      values.push(updates.notes);
    }
    if (updates.status !== undefined) {
      fields.push('status = ?');
      values.push(updates.status);
    }

    if (fields.length > 0) {
      fields.push('updated_at = ?');
      values.push(now);
      values.push(vehicleId);

      const updateSQL = `UPDATE vehicles SET ${fields.join(', ')} WHERE id = ?`;
      console.log('🔧 UPDATE VEHICLE SQL:', updateSQL);
      console.log('🔧 UPDATE VEHICLE VALUES:', values);
      
      this.db!.run(updateSQL, values);
      this.persistToStorage();
    }

    const updatedVehicle = this.getVehicleById(vehicleId);
    if (!updatedVehicle) throw new Error('Vehículo no encontrado');
    return updatedVehicle;
  }

  /**
   * Elimina (desactiva) un vehículo
   */
  deleteVehicle(vehicleId: string): boolean {
    try {
      const now = new Date().toISOString();
      this.db!.run(
        'UPDATE vehicles SET is_active = 0, updated_at = ? WHERE id = ?',
        [now, vehicleId]
      );
      this.persistToStorage();
      return true;
    } catch (error) {
      console.error('Error deleting vehicle:', error);
      return false;
    }
  }

  /**
   * Parsea un vehículo de la base de datos al formato de la aplicación
   */
  private parseVehicleFromDb(dbVehicle: any): any {
    return {
      id: dbVehicle.id,
      companyId: dbVehicle.company_id,
      licensePlate: dbVehicle.license_plate,
      brand: dbVehicle.brand,
      model: dbVehicle.model,
      year: dbVehicle.year,
      type: dbVehicle.type,
      status: dbVehicle.status,
      driverName: dbVehicle.driver_name,
      odometer: dbVehicle.odometer || 0,
      fuelLevel: dbVehicle.fuel_level,
      sensorsCount: dbVehicle.sensors_count || 4,
      notes: dbVehicle.notes,
      isActive: Boolean(dbVehicle.is_active),
      createdAt: new Date(dbVehicle.created_at),
      updatedAt: new Date(dbVehicle.updated_at),
      createdBy: dbVehicle.created_by,
      // Datos adicionales si vienen del JOIN
      companyName: dbVehicle.company_name || null
    };
  }

  // ===========================
  // MÉTODOS DE PARSEO
  // ===========================

  /**
   * Parsea un usuario de la base de datos al formato de la aplicación
   */
  private parseUserFromDb(dbUser: any): User {
    return {
      id: dbUser.id,
      email: dbUser.email,
      name: dbUser.name,
      role: dbUser.role as UserRole,
      companyId: dbUser.company_id,
      avatar: dbUser.avatar,
      phone: dbUser.phone,
      isActive: Boolean(dbUser.is_active),
      lastLogin: dbUser.last_login ? new Date(dbUser.last_login) : undefined,
      permissions: getDefaultPermissions(dbUser.role),
      profile: {
        firstName: dbUser.first_name || dbUser.name.split(' ')[0],
        lastName: dbUser.last_name || dbUser.name.split(' ').slice(1).join(' '),
        position: dbUser.position,
        department: dbUser.department,
        preferences: {
          language: dbUser.preferences_language || 'es',
          timezone: dbUser.preferences_timezone || 'UTC',
          notifications: {
            email: Boolean(dbUser.preferences_notifications_email),
            sms: Boolean(dbUser.preferences_notifications_sms),
            push: Boolean(dbUser.preferences_notifications_push),
            alertTypes: ['pressure', 'temperature']
          },
          dashboard: {
            defaultView: 'vehicles',
            refreshInterval: 15,
            widgets: ['alerts', 'tire-status']
          }
        }
      },
      createdAt: new Date(dbUser.created_at),
      updatedAt: new Date(dbUser.updated_at)
    };
  }

  /**
   * Parsea una empresa de la base de datos al formato de la aplicación
   */
  private parseCompanyFromDb(dbCompany: any): Company {
    return {
      id: dbCompany.id,
      name: dbCompany.name,
      businessName: dbCompany.business_name,
      taxId: dbCompany.tax_id,
      email: dbCompany.email,
      phone: dbCompany.phone,
      address: {
        street: dbCompany.address_street,
        city: dbCompany.address_city,
        state: dbCompany.address_state,
        country: dbCompany.address_country,
        postalCode: dbCompany.address_postal_code
      },
      status: dbCompany.status as CompanyStatus,
      subscription: {
        plan: dbCompany.subscription_plan as SubscriptionPlan,
        startDate: new Date(dbCompany.subscription_start_date),
        endDate: new Date(dbCompany.subscription_end_date),
        isActive: true,
        autoRenew: true,
        monthlyPrice: dbCompany.subscription_monthly_price,
        features: {
          maxVehicles: dbCompany.max_vehicles,
          maxUsers: dbCompany.max_users,
          realTimeMonitoring: true,
          advancedReports: dbCompany.subscription_plan !== 'basic',
          apiAccess: dbCompany.subscription_plan === 'enterprise',
          customAlerts: dbCompany.subscription_plan !== 'basic',
          whiteLabel: dbCompany.subscription_plan === 'enterprise',
          prioritySupport: dbCompany.subscription_plan === 'enterprise'
        }
      },
      settings: {
        timezone: 'UTC',
        currency: 'USD',
        language: 'es',
        dateFormat: 'DD/MM/YYYY',
        units: 'metric',
        primaryColor: '#39FF14',
        secondaryColor: '#64748b'
      },
      adminUser: dbCompany.admin_user_id,
      maxVehicles: dbCompany.max_vehicles,
      maxUsers: dbCompany.max_users,
      isActive: Boolean(dbCompany.is_active),
      createdAt: new Date(dbCompany.created_at),
      updatedAt: new Date(dbCompany.updated_at),
      createdBy: dbCompany.created_by
    };
  }

  // ===========================
  // MÉTODOS DE UTILIDAD Y TESTING
  // ===========================

  /**
   * Verifica si la base de datos está inicializada
   */
  isDatabaseInitialized(): boolean {
    return this.isInitialized && this.db !== null;
  }

  /**
   * Obtiene la lista de tablas de la base de datos
   */
  getTables(): string[] {
    if (!this.db) return [];
    
    const results = this.query("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name");
    return results.map(result => result.name);
  }

  /**
   * Limpia todos los datos de la base de datos (excepto estructura)
   */
  async clearAllData(): Promise<void> {
    if (!this.db) throw new Error('Base de datos no inicializada');

    const tables = ['users', 'companies'];

    tables.forEach(table => {
      this.db!.run(`DELETE FROM ${table}`);
    });

    this.persistToStorage();
  }

  /**
   * Recarga datos de prueba en la base de datos
   */
  async seedData(): Promise<void> {
    await this.seedInitialData();
  }

  /**
   * Persiste la base de datos en localStorage
   */
  private persistToStorage(): void {
    if (!this.db) return;
    
    try {
      const data = this.db.export();
      const jsonData = JSON.stringify(Array.from(data));
      localStorage.setItem('wheels_database', jsonData);
      console.log('💾 Base de datos guardada en localStorage');
    } catch (error) {
      console.error('Error al guardar la base de datos:', error);
    }
  }

  /**
   * Método temporal para debug - permite consultas directas
   */
  debugQuery(sql: string, params: any[] = []): any[] {
    // USAR LA MISMA LÓGICA QUE query() PARA BASE DE DATOS COMPARTIDA
    let dbToUse = this.db;
    
    if (!dbToUse && typeof window !== 'undefined' && (window as any).SHARED_DATABASE) {
      console.log('🔗 DEBUG QUERY: Usando base de datos compartida porque this.db es null');
      dbToUse = (window as any).SHARED_DATABASE;
    }
    
    if (!dbToUse) {
      console.log('❌ DEBUG QUERY: No hay base de datos disponible');
      return [];
    }
    
    try {
      const stmt = dbToUse.prepare(sql);
      
      // BIND de parámetros si existen
      if (params && params.length > 0) {
        stmt.bind(params);
      }
      
      const results: any[] = [];
      while (stmt.step()) {
        results.push(stmt.getAsObject());
      }
      stmt.free();
      return results;
    } catch (error) {
      console.error('Error en debug query:', sql, params, error);
      return [];
    }
  }

  /**
   * Fuerza la reinicialización completa de la base de datos
   */
  async forceReinitialize(): Promise<void> {
    console.log('🔄 Iniciando reinicialización forzada...');
    
    // Limpiar estado actual
    this.isInitialized = false;
    if (this.db) {
      this.db.close();
      this.db = null;
    }
    
    // Limpiar localStorage
    localStorage.removeItem('wheels_database');
    console.log('🗑️ Base de datos limpiada de localStorage');
    
    // Reinicializar desde cero
    await this.initialize();
    console.log('✅ Base de datos reinicializada completamente');
  }

  /**
   * Función de emergencia para recrear tabla de vehículos
   */
  recreateVehiclesTable(): void {
    if (!this.db) {
      console.error('❌ Base de datos no disponible para recrear tabla');
      return;
    }

    try {
      console.log('🚛 Recreando tabla vehicles...');
      
      // Eliminar tabla existente si existe
      this.db.exec('DROP TABLE IF EXISTS vehicles;');
      
      // Crear tabla nueva
      const createVehiclesSQL = `
        CREATE TABLE vehicles (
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
      `;
      
      this.db.exec(createVehiclesSQL);
      this.persistToStorage();
      
      console.log('✅ Tabla vehicles recreada exitosamente');
      
    } catch (error) {
      console.error('❌ Error recreando tabla vehicles:', error);
      throw error;
    }
  }

  /**
   * Obtiene estadísticas de la base de datos para testing
   */
  getDatabaseStats(): {
    companies: number;
    users: number;
    drivers: number;
    vehicles: number;
    tires: number;
    sensors: number;
    alerts: number;
  } {
    try {
      return {
        companies: this.query('SELECT COUNT(*) as count FROM companies WHERE is_active = 1')[0]?.count || 0,
        users: this.query('SELECT COUNT(*) as count FROM users WHERE is_active = 1')[0]?.count || 0,
        drivers: 0, // No implementado aún
        vehicles: 0, // No implementado aún
        tires: 0, // No implementado aún
        sensors: 0, // No implementado aún
        alerts: 0 // No implementado aún
      };
    } catch (error) {
      console.error('Error getting database stats:', error);
      return { companies: 0, users: 0, drivers: 0, vehicles: 0, tires: 0, sensors: 0, alerts: 0 };
    }
  }
}

// FORZAR SINGLETON GLOBAL ULTRA-AGRESIVO: Una sola instancia para toda la aplicación
// CREAR LA INSTANCIA INMEDIATAMENTE AL IMPORTAR EL MÓDULO
let GLOBAL_SINGLETON_INSTANCE: DatabaseService;

if (typeof window !== 'undefined') {
  if (!window.GLOBAL_DATABASE_SERVICE) {
    console.log('🌍 GLOBAL: Creando instancia global única de DatabaseService AL IMPORTAR');
    GLOBAL_SINGLETON_INSTANCE = new DatabaseService();
    window.GLOBAL_DATABASE_SERVICE = GLOBAL_SINGLETON_INSTANCE;
  } else {
    console.log('🌍 GLOBAL: Reutilizando instancia global existente AL IMPORTAR');
    GLOBAL_SINGLETON_INSTANCE = window.GLOBAL_DATABASE_SERVICE;
  }
} else {
  // Fallback para SSR o casos sin window
  GLOBAL_SINGLETON_INSTANCE = new DatabaseService();
}

// ALWAYS export the same singleton instance
export const databaseService = GLOBAL_SINGLETON_INSTANCE;

// Función para inicializar la base de datos
export const initializeDatabase = async (): Promise<void> => {
  await databaseService.initialize();
};

// Exportar para debugging en desarrollo
if (import.meta.env.DEV) {
  (window as any).databaseService = databaseService;
  
  // Funciones de utilidad para debugging en consola
  (window as any).recreateVehiclesTable = () => {
    try {
      databaseService.recreateVehiclesTable();
      console.log('✅ Tabla vehicles recreada desde consola');
    } catch (error) {
      console.error('❌ Error recreando tabla:', error);
    }
  };
  
  (window as any).forceReinitializeDB = async () => {
    try {
      await databaseService.forceReinitialize();
      console.log('✅ Base de datos reinicializada desde consola');
    } catch (error) {
      console.error('❌ Error reinicializando:', error);
    }
  };
  
  (window as any).checkTables = () => {
    try {
      const tables = databaseService.debugQuery(`
        SELECT name FROM sqlite_master 
        WHERE type='table' AND name NOT LIKE 'sqlite_%'
      `);
      console.log('📋 Tablas en base de datos:', tables.map(t => t.name));
      return tables;
    } catch (error) {
      console.error('❌ Error verificando tablas:', error);
      return [];
    }
  };
  
  (window as any).testVehicleCreation = () => {
    try {
      const companies = databaseService.getCompanies();
      if (companies.length === 0) {
        console.log('❌ No hay empresas para probar');
        return;
      }
      
      const testVehicle = databaseService.createVehicle({
        companyId: companies[0].id,
        licensePlate: 'TEST-' + Date.now(),
        brand: 'Test Brand',
        model: 'Test Model',
        year: 2023,
        type: 'truck',
        driverName: 'Test Driver',
        odometer: 1000,
        sensorsCount: 4,
        notes: 'Test vehicle from console',
        createdBy: 'console_test'
      });
      
      console.log('✅ Vehículo de prueba creado:', testVehicle);
      return testVehicle;
    } catch (error) {
      console.error('❌ Error en prueba de vehículo:', error);
    }
  };
}
