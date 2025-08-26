/**
 * WHEELS - Sistema de Control de Neumáticos
 * Modelo de Datos Completo
 * 
 * Este archivo define todas las interfaces y tipos de datos
 * para el sistema de monitoreo de neumáticos de flotas vehiculares
 */

// ===========================
// TIPOS BASE Y ENUMS
// ===========================

export type UserRole = 'super_admin' | 'company_admin' | 'operator' | 'viewer';
export type VehicleStatus = 'active' | 'maintenance' | 'inactive' | 'out_of_service';
export type TireStatus = 'good' | 'warning' | 'critical' | 'damaged' | 'replaced';
export type TirePosition = 'front_left' | 'front_right' | 'rear_left' | 'rear_right' | 'spare';
export type VehicleType = 'truck' | 'bus' | 'van' | 'trailer' | 'pickup';
export type CompanyStatus = 'active' | 'suspended' | 'trial' | 'expired';
export type SubscriptionPlan = 'basic' | 'professional' | 'enterprise';
export type MaintenanceType = 'preventive' | 'corrective' | 'emergency';
export type MaintenanceStatus = 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
export type AlertSeverity = 'low' | 'medium' | 'high' | 'critical';
export type AlertType = 'pressure' | 'temperature' | 'wear' | 'damage' | 'sensor_failure';

// ===========================
// INTERFACES DE EMPRESA
// ===========================

export interface Company {
  id: string;
  name: string;
  businessName: string;
  taxId: string; // RUT, NIT, RFC, etc.
  email: string;
  phone: string;
  address: CompanyAddress;
  status: CompanyStatus;
  subscription: CompanySubscription;
  settings: CompanySettings;
  adminUser: string; // ID del usuario administrador de la empresa
  maxVehicles: number;
  maxUsers: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string; // ID del super admin que creó la empresa
}

export interface CompanyAddress {
  street: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
}

export interface CompanySubscription {
  plan: SubscriptionPlan;
  startDate: Date;
  endDate: Date;
  isActive: boolean;
  autoRenew: boolean;
  paymentMethod?: string;
  lastPaymentDate?: Date;
  nextPaymentDate?: Date;
  monthlyPrice: number;
  features: SubscriptionFeatures;
}

export interface SubscriptionFeatures {
  maxVehicles: number;
  maxUsers: number;
  realTimeMonitoring: boolean;
  advancedReports: boolean;
  apiAccess: boolean;
  customAlerts: boolean;
  whiteLabel: boolean;
  prioritySupport: boolean;
}

export interface CompanySettings {
  timezone: string;
  currency: string;
  language: string;
  dateFormat: string;
  units: 'metric' | 'imperial';
  logo?: string;
  primaryColor?: string;
  secondaryColor?: string;
  customDomain?: string;
}

// ===========================
// INTERFACES DE USUARIO (ACTUALIZADAS)
// ===========================

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  companyId?: string; // null para super_admin, obligatorio para otros roles
  avatar?: string;
  phone?: string;
  isActive: boolean;
  lastLogin?: Date;
  createdAt: Date;
  updatedAt: Date;
  createdBy?: string; // ID del usuario que lo creó
  permissions: UserPermissions;
  profile: UserProfile;
}

export interface UserProfile {
  firstName: string;
  lastName: string;
  position?: string;
  department?: string;
  employeeId?: string;
  emergencyContact?: {
    name: string;
    phone: string;
    relationship: string;
  };
  preferences: UserPreferences;
}

export interface UserPreferences {
  language: string;
  timezone: string;
  notifications: {
    email: boolean;
    sms: boolean;
    push: boolean;
    alertTypes: AlertType[];
  };
  dashboard: {
    defaultView: string;
    refreshInterval: number;
    widgets: string[];
  };
}

export interface UserPermissions {
  // Permisos generales
  canViewFleet: boolean;
  canEditVehicles: boolean;
  canManageMaintenance: boolean;
  canViewReports: boolean;
  canExportData: boolean;
  
  // Permisos administrativos (solo para company_admin y super_admin)
  canManageUsers: boolean;
  canManageCompany: boolean;
  canConfigureSystem: boolean;
  canViewBilling: boolean;
  
  // Permisos de super administrador (solo para super_admin)
  canCreateCompanies: boolean;
  canManageSubscriptions: boolean;
  canAccessSystemLogs: boolean;
  canManageGlobalSettings: boolean;
  
  // Permisos específicos por módulo
  fleet: {
    canCreate: boolean;
    canEdit: boolean;
    canDelete: boolean;
    canAssignDrivers: boolean;
  };
  
  maintenance: {
    canSchedule: boolean;
    canExecute: boolean;
    canApprove: boolean;
    canViewCosts: boolean;
  };
  
  alerts: {
    canView: boolean;
    canResolve: boolean;
    canConfigure: boolean;
    canSendNotifications: boolean;
  };
}

// ===========================
// INTERFACES DE VEHÍCULOS
// ===========================

export interface Vehicle {
  id: string;
  companyId: string; // Vehículo pertenece a una empresa
  licensePlate: string;
  brand: string;
  model: string;
  year: number;
  type: VehicleType;
  status: VehicleStatus;
  driver?: Driver;
  location: VehicleLocation;
  odometer: number; // Kilometraje total
  fuelLevel?: number; // Nivel de combustible (0-100)
  tires: Tire[];
  sensors: Sensor[];
  maintenanceHistory: MaintenanceRecord[];
  alerts: Alert[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string; // ID del usuario que creó el vehículo
  metadata: VehicleMetadata;
}

export interface VehicleMetadata {
  vin?: string; // Número de identificación del vehículo
  engineNumber?: string;
  maxLoad: number; // Carga máxima en kg
  fuelCapacity: number; // Capacidad del tanque en litros
  tireSpecifications: TireSpecifications;
  insurancePolicy?: string;
  registrationExpiry?: Date;
  lastInspection?: Date;
}

export interface TireSpecifications {
  size: string; // Ej: "295/80R22.5"
  maxPressure: number; // PSI máximo recomendado
  minPressure: number; // PSI mínimo recomendado
  maxTemperature: number; // Temperatura máxima en °C
  recommendedRotationKm: number; // Km para rotación
}

export interface Driver {
  id: string;
  companyId: string; // Conductor pertenece a una empresa
  name: string;
  licenseNumber: string;
  phone: string;
  email?: string;
  avatar?: string;
  isActive: boolean;
  assignedVehicles: string[]; // IDs de vehículos asignados
  createdAt: Date;
  updatedAt: Date;
  createdBy: string; // ID del usuario que creó el conductor
}

export interface VehicleLocation {
  latitude: number;
  longitude: number;
  address?: string;
  city?: string;
  country?: string;
  timestamp: Date;
  speed?: number; // km/h
  heading?: number; // Dirección en grados (0-360)
}

// ===========================
// INTERFACES DE NEUMÁTICOS
// ===========================

export interface Tire {
  id: string;
  vehicleId: string;
  position: TirePosition;
  status: TireStatus;
  brand: string;
  model: string;
  size: string;
  serialNumber?: string;
  installDate: Date;
  currentPressure: number; // PSI actual
  targetPressure: number; // PSI objetivo
  temperature: number; // Temperatura actual en °C
  treadDepth: number; // Profundidad de banda en mm
  mileage: number; // Kilometraje del neumático
  lastInspection?: Date;
  warningThresholds: TireThresholds;
  sensorId?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface TireThresholds {
  minPressure: number;
  maxPressure: number;
  maxTemperature: number;
  minTreadDepth: number;
  maxMileage: number;
}

// ===========================
// INTERFACES DE SENSORES
// ===========================

export interface Sensor {
  id: string;
  vehicleId: string;
  tireId?: string;
  type: 'pressure' | 'temperature' | 'tread_depth' | 'gps';
  model: string;
  serialNumber: string;
  batteryLevel: number; // Nivel de batería (0-100)
  isOnline: boolean;
  lastCommunication: Date;
  installDate: Date;
  calibrationDate?: Date;
  readings: SensorReading[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface SensorReading {
  id: string;
  sensorId: string;
  timestamp: Date;
  value: number;
  unit: string;
  quality: 'good' | 'fair' | 'poor';
  isProcessed: boolean;
}

// ===========================
// INTERFACES DE MANTENIMIENTO
// ===========================

export interface MaintenanceRecord {
  id: string;
  vehicleId: string;
  type: MaintenanceType;
  status: MaintenanceStatus;
  title: string;
  description: string;
  scheduledDate: Date;
  completedDate?: Date;
  odometer: number;
  cost?: number;
  technician?: string;
  workshop?: string;
  parts: MaintenancePart[];
  notes?: string;
  attachments: string[]; // URLs de archivos adjuntos
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string; // ID del usuario que creó el registro
}

export interface MaintenancePart {
  id: string;
  name: string;
  partNumber?: string;
  quantity: number;
  unitCost?: number;
  supplier?: string;
  warrantyMonths?: number;
}

// ===========================
// INTERFACES DE ALERTAS
// ===========================

export interface Alert {
  id: string;
  vehicleId: string;
  tireId?: string;
  sensorId?: string;
  type: AlertType;
  severity: AlertSeverity;
  title: string;
  message: string;
  value?: number; // Valor que generó la alerta
  threshold?: number; // Umbral superado
  isRead: boolean;
  isResolved: boolean;
  resolvedAt?: Date;
  resolvedBy?: string;
  notes?: string;
  timestamp: Date;
  createdAt: Date;
  updatedAt: Date;
}

// ===========================
// INTERFACES DE REPORTES
// ===========================

export interface ReportData {
  id: string;
  type: 'fleet_status' | 'tire_performance' | 'maintenance_summary' | 'cost_analysis';
  title: string;
  dateRange: {
    startDate: Date;
    endDate: Date;
  };
  filters: ReportFilters;
  data: any; // Datos específicos del reporte
  generatedAt: Date;
  generatedBy: string;
}

export interface ReportFilters {
  vehicleIds?: string[];
  vehicleTypes?: VehicleType[];
  driverIds?: string[];
  alertSeverities?: AlertSeverity[];
  maintenanceTypes?: MaintenanceType[];
}

export interface FleetSummary {
  totalVehicles: number;
  activeVehicles: number;
  vehiclesInMaintenance: number;
  totalTires: number;
  tiresInGoodCondition: number;
  tiresWithWarnings: number;
  criticalTires: number;
  totalAlerts: number;
  unreadAlerts: number;
  averageTirePressure: number;
  averageTireTemperature: number;
  upcomingMaintenances: number;
  totalCostThisMonth: number;
}

// ===========================
// INTERFACES DE DASHBOARD
// ===========================

export interface DashboardData {
  summary: FleetSummary;
  recentAlerts: Alert[];
  vehicleStatuses: VehicleStatusCount[];
  tireHealthDistribution: TireHealthData[];
  maintenanceSchedule: MaintenanceRecord[];
  performanceMetrics: PerformanceMetric[];
  lastUpdated: Date;
}

export interface VehicleStatusCount {
  status: VehicleStatus;
  count: number;
  percentage: number;
}

export interface TireHealthData {
  status: TireStatus;
  count: number;
  percentage: number;
}

export interface PerformanceMetric {
  metric: string;
  value: number;
  unit: string;
  trend: 'up' | 'down' | 'stable';
  changePercentage: number;
  period: string;
}

// ===========================
// INTERFACES DE CONFIGURACIÓN
// ===========================

export interface SystemSettings {
  id: string;
  alertThresholds: GlobalThresholds;
  notificationSettings: NotificationSettings;
  maintenanceIntervals: MaintenanceIntervals;
  reportSettings: ReportSettings;
  updatedAt: Date;
  updatedBy: string;
}

export interface GlobalThresholds {
  pressure: {
    warningBelow: number; // PSI
    criticalBelow: number;
    warningAbove: number;
    criticalAbove: number;
  };
  temperature: {
    warningAbove: number; // °C
    criticalAbove: number;
  };
  treadDepth: {
    warningBelow: number; // mm
    criticalBelow: number;
  };
  batteryLevel: {
    warningBelow: number; // %
    criticalBelow: number;
  };
}

export interface NotificationSettings {
  emailEnabled: boolean;
  smsEnabled: boolean;
  pushEnabled: boolean;
  alertEmails: string[];
  alertPhones: string[];
  quietHours: {
    enabled: boolean;
    startTime: string;
    endTime: string;
  };
}

export interface MaintenanceIntervals {
  tireRotation: number; // km
  pressureCheck: number; // días
  treadDepthCheck: number; // km
  generalInspection: number; // días
}

export interface ReportSettings {
  autoGenerate: boolean;
  frequency: 'daily' | 'weekly' | 'monthly';
  recipients: string[];
  includeCharts: boolean;
  includeRecommendations: boolean;
}

// ===========================
// INTERFACES DE API
// ===========================

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  timestamp: Date;
}

export interface PaginatedResponse<T> {
  items: T[];
  totalItems: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
}

export interface QueryParams {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  filters?: Record<string, any>;
}

// ===========================
// INTERFACES DE AUTENTICACIÓN
// ===========================

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  company?: string;
  phone?: string;
}

export interface AuthToken {
  token: string;
  expiresAt: Date;
  refreshToken?: string;
}

// ===========================
// TIPOS UTILITARIOS
// ===========================

export type EntityId = string;
export type Timestamp = Date;
export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;
export type CreateInput<T> = Omit<T, 'id' | 'createdAt' | 'updatedAt'>;
export type UpdateInput<T> = Partial<Omit<T, 'id' | 'createdAt' | 'updatedAt'>>;

// ===========================
// CONSTANTES
// ===========================

export const USER_ROLES = {
  SUPER_ADMIN: 'super_admin' as const,
  COMPANY_ADMIN: 'company_admin' as const,
  OPERATOR: 'operator' as const,
  VIEWER: 'viewer' as const
};

export const COMPANY_STATUSES = {
  ACTIVE: 'active' as const,
  SUSPENDED: 'suspended' as const,
  TRIAL: 'trial' as const,
  EXPIRED: 'expired' as const
};

export const SUBSCRIPTION_PLANS = {
  BASIC: 'basic' as const,
  PROFESSIONAL: 'professional' as const,
  ENTERPRISE: 'enterprise' as const
};

export const VEHICLE_STATUSES = {
  ACTIVE: 'active' as const,
  MAINTENANCE: 'maintenance' as const,
  INACTIVE: 'inactive' as const,
  OUT_OF_SERVICE: 'out_of_service' as const
};

export const TIRE_STATUSES = {
  GOOD: 'good' as const,
  WARNING: 'warning' as const,
  CRITICAL: 'critical' as const,
  DAMAGED: 'damaged' as const,
  REPLACED: 'replaced' as const
};

export const ALERT_SEVERITIES = {
  LOW: 'low' as const,
  MEDIUM: 'medium' as const,
  HIGH: 'high' as const,
  CRITICAL: 'critical' as const
};

// Valores por defecto
export const DEFAULT_TIRE_THRESHOLDS: TireThresholds = {
  minPressure: 90, // PSI
  maxPressure: 110,
  maxTemperature: 80, // °C
  minTreadDepth: 1.6, // mm
  maxMileage: 100000 // km
};

export const DEFAULT_GLOBAL_THRESHOLDS: GlobalThresholds = {
  pressure: {
    warningBelow: 85,
    criticalBelow: 75,
    warningAbove: 115,
    criticalAbove: 125
  },
  temperature: {
    warningAbove: 70,
    criticalAbove: 85
  },
  treadDepth: {
    warningBelow: 3.0,
    criticalBelow: 1.6
  },
  batteryLevel: {
    warningBelow: 20,
    criticalBelow: 10
  }
};

// ===========================
// PERMISOS PREDEFINIDOS POR ROL
// ===========================

export const DEFAULT_PERMISSIONS: Record<UserRole, UserPermissions> = {
  super_admin: {
    // Permisos generales
    canViewFleet: true,
    canEditVehicles: true,
    canManageMaintenance: true,
    canViewReports: true,
    canExportData: true,
    
    // Permisos administrativos
    canManageUsers: true,
    canManageCompany: true,
    canConfigureSystem: true,
    canViewBilling: true,
    
    // Permisos de super administrador
    canCreateCompanies: true,
    canManageSubscriptions: true,
    canAccessSystemLogs: true,
    canManageGlobalSettings: true,
    
    // Permisos específicos por módulo
    fleet: {
      canCreate: true,
      canEdit: true,
      canDelete: true,
      canAssignDrivers: true,
    },
    
    maintenance: {
      canSchedule: true,
      canExecute: true,
      canApprove: true,
      canViewCosts: true,
    },
    
    alerts: {
      canView: true,
      canResolve: true,
      canConfigure: true,
      canSendNotifications: true,
    },
  },

  company_admin: {
    // Permisos generales
    canViewFleet: true,
    canEditVehicles: true,
    canManageMaintenance: true,
    canViewReports: true,
    canExportData: true,
    
    // Permisos administrativos
    canManageUsers: true,
    canManageCompany: true,
    canConfigureSystem: true,
    canViewBilling: true,
    
    // Permisos de super administrador (NO)
    canCreateCompanies: false,
    canManageSubscriptions: false,
    canAccessSystemLogs: false,
    canManageGlobalSettings: false,
    
    // Permisos específicos por módulo
    fleet: {
      canCreate: true,
      canEdit: true,
      canDelete: true,
      canAssignDrivers: true,
    },
    
    maintenance: {
      canSchedule: true,
      canExecute: true,
      canApprove: true,
      canViewCosts: true,
    },
    
    alerts: {
      canView: true,
      canResolve: true,
      canConfigure: true,
      canSendNotifications: true,
    },
  },

  operator: {
    // Permisos generales
    canViewFleet: true,
    canEditVehicles: true,
    canManageMaintenance: true,
    canViewReports: true,
    canExportData: false,
    
    // Permisos administrativos (NO)
    canManageUsers: false,
    canManageCompany: false,
    canConfigureSystem: false,
    canViewBilling: false,
    
    // Permisos de super administrador (NO)
    canCreateCompanies: false,
    canManageSubscriptions: false,
    canAccessSystemLogs: false,
    canManageGlobalSettings: false,
    
    // Permisos específicos por módulo
    fleet: {
      canCreate: false,
      canEdit: true,
      canDelete: false,
      canAssignDrivers: true,
    },
    
    maintenance: {
      canSchedule: true,
      canExecute: true,
      canApprove: false,
      canViewCosts: false,
    },
    
    alerts: {
      canView: true,
      canResolve: true,
      canConfigure: false,
      canSendNotifications: false,
    },
  },

  viewer: {
    // Permisos generales
    canViewFleet: true,
    canEditVehicles: false,
    canManageMaintenance: false,
    canViewReports: true,
    canExportData: false,
    
    // Permisos administrativos (NO)
    canManageUsers: false,
    canManageCompany: false,
    canConfigureSystem: false,
    canViewBilling: false,
    
    // Permisos de super administrador (NO)
    canCreateCompanies: false,
    canManageSubscriptions: false,
    canAccessSystemLogs: false,
    canManageGlobalSettings: false,
    
    // Permisos específicos por módulo
    fleet: {
      canCreate: false,
      canEdit: false,
      canDelete: false,
      canAssignDrivers: false,
    },
    
    maintenance: {
      canSchedule: false,
      canExecute: false,
      canApprove: false,
      canViewCosts: false,
    },
    
    alerts: {
      canView: true,
      canResolve: false,
      canConfigure: false,
      canSendNotifications: false,
    },
  },
};

// ===========================
// PLANES DE SUSCRIPCIÓN PREDEFINIDOS
// ===========================

export const SUBSCRIPTION_FEATURES: Record<SubscriptionPlan, SubscriptionFeatures> = {
  basic: {
    maxVehicles: 10,
    maxUsers: 5,
    realTimeMonitoring: true,
    advancedReports: false,
    apiAccess: false,
    customAlerts: false,
    whiteLabel: false,
    prioritySupport: false,
  },
  
  professional: {
    maxVehicles: 50,
    maxUsers: 25,
    realTimeMonitoring: true,
    advancedReports: true,
    apiAccess: true,
    customAlerts: true,
    whiteLabel: false,
    prioritySupport: true,
  },
  
  enterprise: {
    maxVehicles: 999,
    maxUsers: 100,
    realTimeMonitoring: true,
    advancedReports: true,
    apiAccess: true,
    customAlerts: true,
    whiteLabel: true,
    prioritySupport: true,
  },
};

// ===========================
// FUNCIONES DE UTILIDAD
// ===========================

/**
 * Verifica si un usuario tiene un permiso específico
 */
export const hasPermission = (user: User, permission: keyof UserPermissions): boolean => {
  return user.permissions[permission] === true;
};

/**
 * Verifica si un usuario pertenece a una empresa específica
 */
export const belongsToCompany = (user: User, companyId: string): boolean => {
  if (user.role === 'super_admin') return true; // Super admin puede acceder a todas las empresas
  return user.companyId === companyId;
};

/**
 * Verifica si un usuario puede gestionar otro usuario
 */
export const canManageUser = (manager: User, targetUser: User): boolean => {
  // Super admin puede gestionar cualquier usuario
  if (manager.role === 'super_admin') return true;
  
  // Company admin solo puede gestionar usuarios de su empresa
  if (manager.role === 'company_admin') {
    return manager.companyId === targetUser.companyId && 
           targetUser.role !== 'super_admin';
  }
  
  // Otros roles no pueden gestionar usuarios
  return false;
};

/**
 * Obtiene los permisos predefinidos para un rol
 */
export const getDefaultPermissions = (role: UserRole): UserPermissions => {
  return { ...DEFAULT_PERMISSIONS[role] };
};

/**
 * Verifica si una empresa está activa y puede usar el servicio
 */
export const isCompanyActive = (company: Company): boolean => {
  return company.status === 'active' && 
         company.subscription.isActive && 
         company.subscription.endDate > new Date();
};

/**
 * Obtiene las características del plan de suscripción
 */
export const getSubscriptionFeatures = (plan: SubscriptionPlan): SubscriptionFeatures => {
  return { ...SUBSCRIPTION_FEATURES[plan] };
};
