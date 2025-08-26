# WHEELS - Sistema Multi-Tenant de Control de Neumáticos

Sistema empresarial multi-tenant para monitoreo y gestión de neumáticos en flotas comerciales con arquitectura jerárquica de usuarios y empresas. **Completamente localizado para el mercado chileno** con soporte para RUT, regiones chilenas, y precios en CLP.

## 🚀 **Quick Start**

```bash
# 1. Clonar e instalar
git clone https://github.com/reapeersoft/tire-guard-fleet.git
cd tire-guard && npm install && npm run dev

# 2. Acceder a la aplicación
# http://localhost:8084

# 3. Login de demostración
# Super Admin: admin@wheels.com / admin123
# Company Admin: admin@transportenorte.com / admin123
```

### **✨ Características Destacadas v2.1.0**
- 🇨🇱 **100% Localizado para Chile** - RUT, 16 regiones, precios en CLP
- 👥 **Gestión Completa de Usuarios** - CRUD con edición avanzada y validación
- 🏢 **Multi-Tenant Robusto** - Empresas aisladas con roles jerárquicos  
- 🗃️ **SQLite en Navegador** - Base de datos local persistente
- 🎨 **UI/UX Profesional** - shadcn/ui con tema oscuro empresarial

## 🏗️ **Arquitectura Multi-Tenant**

### **Jerarquía de Usuarios**
- **🌟 Super Admin**: Administrador global del sistema
- **🏢 Company Admin**: Administrador de empresa específica  
- **⚡ Operator**: Operador de empresa
- **👀 Viewer**: Visualizador con permisos limitados

### **Segmentación por Empresa**
- Cada empresa tiene sus propios datos aislados
- Usuarios pertenecen a una empresa específica
- Super Admin puede cambiar entre empresas
- Gestión independiente de flotas por empresa

## 🇨🇱 **Localización Chilena Completa**

### **Gestión de Empresas Chilenas**
- ✅ **16 Regiones de Chile** con ciudades principales
- ✅ **Formato RUT chileno** con validación automática
- ✅ **Precios en CLP** por plan de suscripción:
  - � **Básico**: $89.990 CLP/mes
  - 💼 **Profesional**: $249.990 CLP/mes  
  - 🏢 **Empresarial**: $849.990 CLP/mes
- ✅ **País fijo en Chile** para simplificar formularios
- ✅ **Zona horaria America/Santiago** por defecto

### **Campos Adaptados para Chile**
- **RUT**: Formato automático (ej: 12.345.678-9)
- **Regiones**: Desde Arica y Parinacota hasta Magallanes
- **Moneda**: Pesos chilenos (CLP) en toda la aplicación
- **Validaciones**: Específicas para normativas chilenas

## �🚀 **Características Principales**

### **Sistema Multi-Tenant Completo**
- ✅ **Gestión de empresas** con planes de suscripción chilenos
- ✅ **Usuarios jerárquicos** con permisos granulares
- ✅ **Datos segmentados** por empresa
- ✅ **Cambio de contexto** entre empresas (Super Admin)
- ✅ **Planes de suscripción** localizados en CLP

### **Gestión de Usuarios Avanzada**
- ✅ **CRUD completo de usuarios** con validación
- ✅ **Selector inteligente de empresas** con detalles (nombre, razón social, país)
- ✅ **Edición completa de usuarios** con todos los campos
- ✅ **Validación de emails únicos** en tiempo real
- ✅ **Estado activo/inactivo** con checkbox visual
- ✅ **Actualización en tiempo real** sin recarga de página

### **Autenticación y Seguridad**
- ✅ **Sistema de Login/Registro** multi-tenant
- ✅ **25+ permisos granulares** por rol y funcionalidad
- ✅ **Rutas protegidas** con validación jerárquica
- ✅ **Gestión de usuarios** contextual por empresa
- ✅ **Persistencia de sesión** y empresa actual

### **Dashboard Inteligente**
- 📊 **Métricas en tiempo real** filtradas por empresa
- 🗺️ **Mapa interactivo** con ubicaciones de vehículos
- 🚨 **Sistema de alertas** configurables por empresa
- 📈 **Estadísticas contextuales** según rol y permisos

### **Base de Datos SQLite con SQL.js**
- ✅ **SQLite en navegador** con persistencia local
- ✅ **Patrón Singleton** para instancia única
- ✅ **Debugging avanzado** con logs detallados
- ✅ **Manejo de errores mejorado** con valores null/undefined
- ✅ **Operaciones CRUD optimizadas** para usuarios y empresas

## 🔐 **Sistema de Autenticación Multi-Tenant**

### **Cuentas de Demostración**

#### **Super Administrador**
| Campo | Valor |
|-------|-------|
| **Email** | admin@wheels.com |
| **Contraseña** | admin123 |
| **Acceso** | Sistema completo, todas las empresas |
| **Permisos** | Crear empresas, gestionar suscripciones, cambiar contexto |

#### **Administrador de Empresa (Transportenorte)**
| Campo | Valor |
|-------|-------|
| **Email** | admin@transportenorte.com |
| **Contraseña** | admin123 |
| **Empresa** | Transportes del Norte S.A. |
| **Permisos** | Gestión completa de su empresa |

#### **Otros Usuarios Disponibles**
- **Carlos Rodríguez** (admin@transportenorte.com) - Admin Empresa
- **Cristian Cortes** (ccortes@nexum.cl) - Admin Empresa  
- **María González** (admin@logisticaexpresd.cl) - Admin Empresa
- **Pedro Martínez** (operador@transportenorte.com) - Operador

### **Roles y Permisos Detallados**

#### **🌟 Super Admin**
- ✅ Acceso total al sistema
- ✅ Crear/eliminar empresas chilenas
- ✅ Gestionar suscripciones en CLP
- ✅ Cambiar contexto entre empresas
- ✅ Acceso a logs del sistema
- ✅ Configuración global del sistema

#### **🏢 Company Admin**
- ✅ Gestión completa de su empresa
- ✅ Crear/gestionar usuarios de la empresa
- ✅ Editar información de usuarios existentes
- ✅ Configurar alertas y umbrales empresariales
- ✅ Ver facturación y métricas de la empresa
- ✅ Gestión total de flota empresarial
- ❌ No puede crear otras empresas

#### **⚡ Operator**
- ✅ Operaciones diarias de flota
- ✅ Editar vehículos asignados
- ✅ Programar y ejecutar mantenimientos
- ✅ Resolver alertas operativas
- ✅ Ver reportes básicos
- ❌ No puede gestionar usuarios
- ❌ No puede ver información de costos

#### **👀 Viewer**
- ✅ Visualización de flota y dashboard
- ✅ Ver reportes básicos
- ✅ Consultar estado de vehículos
- ❌ No puede editar información
- ❌ No puede resolver alertas
- ❌ No puede exportar datos

## 🏢 **Empresas de Demostración Chilenas**

### **Transportes del Norte S.A.**
- **RUT**: 76.123.456-7
- **Plan**: Profesional ($249.990 CLP/mes)
- **Región**: Antofagasta, Chile
- **Estado**: Activa
- **Límites**: 50 vehículos, 25 usuarios
- **Características**: Monitoreo en tiempo real, reportes avanzados, API access

### **Nexum-Ing Consultores**
- **RUT**: 77.234.567-8
- **Plan**: Empresarial ($849.990 CLP/mes)
- **Región**: Metropolitana, Santiago
- **Estado**: Activa
- **Límites**: 999 vehículos, 100 usuarios
- **Características**: Todas las funcionalidades, soporte prioritario

### **Logística Express del Sur**
- **RUT**: 78.345.678-9
- **Plan**: Básico ($89.990 CLP/mes)
- **Región**: Los Lagos, Puerto Montt
- **Estado**: Trial (30 días restantes)
- **Límites**: 10 vehículos, 5 usuarios
- **Características**: Funcionalidades básicas de monitoreo
- ✅ Gestionar suscripciones y facturación
- ✅ Cambiar contexto entre empresas
- ✅ Acceso a logs del sistema
- ✅ Configuración global del sistema

#### **🏢 Company Admin**
- ✅ Gestión completa de su empresa
- ✅ Crear/gestionar usuarios de la empresa
- ✅ Configurar alertas y umbrales empresariales
- ✅ Ver facturación y métricas de la empresa
- ✅ Gestión total de flota empresarial
- ❌ No puede crear otras empresas

#### **⚡ Operator**
- ✅ Operaciones diarias de flota
- ✅ Editar vehículos asignados
- ✅ Programar y ejecutar mantenimientos
- ✅ Resolver alertas operativas
- ✅ Ver reportes básicos
- ❌ No puede gestionar usuarios
- ❌ No puede ver información de costos

#### **👀 Viewer**
- ✅ Visualización de flota y dashboard
- ✅ Ver reportes básicos
- ✅ Consultar estado de vehículos
- ❌ No puede editar información
- ❌ No puede resolver alertas
- ❌ No puede exportar datos

## 🏢 **Empresas de Demostración**

### **Transportes del Norte S.A.**
- **Plan**: Profesional ($299/mes)
- **Estado**: Activa
- **Límites**: 50 vehículos, 25 usuarios
- **Características**: Monitoreo en tiempo real, reportes avanzados, API access

### **Logística Express**
- **Plan**: Básico ($99/mes) - En periodo de prueba
- **Estado**: Trial (30 días restantes)
- **Límites**: 10 vehículos, 5 usuarios
- **Características**: Funcionalidades básicas de monitoreo

### **Flota Nacional**
- **Plan**: Enterprise ($999/mes)
- **Estado**: Suspendida (falta de pago)
- **Límites**: 999 vehículos, 100 usuarios
- **Características**: Todas las funcionalidades, soporte prioritario

## 🛠️ **Tecnologías Utilizadas**

### **Frontend**
- **React 18.3** + **TypeScript** (Framework principal)
- **Vite 5.4** (Build tool y desarrollo)
- **Tailwind CSS** + **shadcn/ui** (Sistema de diseño)
- **React Router DOM** (Navegación multi-tenant)
- **React Hook Form** + **Zod** (Formularios y validación)
- **Lucide React** (Iconografía profesional)

### **Base de Datos y Persistencia**
- **SQL.js** (SQLite en el navegador)
- **Patrón Singleton** (Instancia única de base de datos)
- **LocalStorage** (Persistencia de datos)
- **Debugging avanzado** (Logs detallados para desarrollo)

### **Estado y Gestión de Datos**
- **Context API** (Autenticación y contexto de empresa)
- **localStorage** (Persistencia de sesión y empresa)
- **TypeScript** (25+ interfaces para tipado estricto)
- **Validación en tiempo real** (Zod + React Hook Form)

### **Localización Chilena**
- **16 Regiones de Chile** (Datos geográficos completos)
- **Formato RUT chileno** (Validación automática)
- **Precios en CLP** (Planes localizados)
- **Zona horaria America/Santiago** (Por defecto)

### **Arquitectura Multi-Tenant**
- **Segmentación por empresa** (Datos aislados)
- **Permisos granulares** (25+ permisos específicos)
- **Roles jerárquicos** (Super Admin → Company Admin → Operator → Viewer)
- **Gestión de suscripciones** (Básico, Profesional, Enterprise)

## 🆕 **Nuevas Funcionalidades Implementadas**

### **✅ Localización Chilena Completa**
- **Formulario de empresas** completamente adaptado a Chile
- **16 Regiones chilenas** con ciudades principales
- **Formato RUT** con validación (12.345.678-9)
- **Precios en CLP** para todos los planes
- **País fijo en Chile** para simplificar UX

### **✅ Gestión de Usuarios Mejorada**
- **Selector de empresas inteligente** (nombre + razón social + país)
- **Edición completa de usuarios** con todos los campos
- **Validación de emails únicos** excluyendo usuario actual
- **Campo de estado activo/inactivo** con checkbox visual
- **Actualización en tiempo real** de la lista de usuarios

### **✅ Base de Datos SQLite Optimizada**
- **Función updateUser mejorada** (actualiza perfil completo)
- **Manejo de valores null/undefined** corregido
- **Logs de debugging** para troubleshooting
- **Funciones de testing** (testUpdateUser, testCreateUser)
- **Persistencia mejorada** en localStorage

### **✅ Interfaz de Usuario Avanzada**
- **Dropdown de empresas** con información completa
- **Formularios de edición** pre-poblados
- **Notificaciones toast** contextuales
- **Validación en tiempo real** con feedback visual
- **Botones de acción** con confirmaciones

## 🚀 **Instalación y Configuración**

### **Prerrequisitos**
- **Node.js 18+** 
- **npm** o **bun**
- **Git** para clonación

### **Pasos de Instalación**

```bash
# 1. Clonar el repositorio
git clone https://github.com/reapeersoft/tire-guard-fleet.git
cd tire-guard

# 2. Instalar dependencias
npm install

# 3. Configurar variables de entorno (opcional)
cp .env.example .env
# Editar .env con tus configuraciones

# 4. Ejecutar en desarrollo
npm run dev

# 5. Compilar para producción
npm run build
```

### **Variables de Entorno (Opcionales)**

```env
# Configuración de la aplicación
VITE_APP_NAME=WHEELS
VITE_APP_VERSION=2.1.0
VITE_MULTI_TENANT=true
VITE_CHILE_LOCALIZATION=true

# Token de Mapbox (para futuras funcionalidades de mapas)
VITE_MAPBOX_TOKEN=your_mapbox_token_here

# Configuración de la API (para futuras implementaciones)
VITE_API_URL=http://localhost:3000/api
```

## 📱 **Uso del Sistema Multi-Tenant**

### **1. Acceso como Super Admin**
```bash
# Navega a http://localhost:8084
# Login: admin@wheels.com / admin123
```
- ✅ Ver dashboard global con todas las empresas
- ✅ **Crear nuevas empresas chilenas** con RUT y regiones
- ✅ Cambiar contexto entre diferentes empresas
- ✅ **Gestionar usuarios** de cualquier empresa con edición completa
- ✅ Acceder a métricas financieras del sistema en CLP

### **2. Acceso como Company Admin**
```bash
# Login: admin@transportenorte.com / admin123
```
- ✅ Dashboard específico de tu empresa
- ✅ **Gestionar usuarios** de la empresa con funciones CRUD
- ✅ **Editar usuarios existentes** con información completa
- ✅ Configurar alertas y umbrales empresariales
- ✅ Ver facturación y estado de suscripción en CLP
- ✅ Gestión completa de flota empresarial

### **3. Gestión de Empresas Chilenas**
- **Formulario localizado** con todas las regiones de Chile
- **Validación de RUT** automática con formato chileno
- **Precios en CLP** para todos los planes de suscripción
- **Configuración regional** automática (zona horaria, idioma)

### **4. Gestión de Usuarios Avanzada**
- **Crear usuarios** con selector inteligente de empresas
- **Editar usuarios existentes** con formulario completo:
  - Información personal (nombre, apellido, email, teléfono)
  - Rol y empresa asignada
  - Puesto y departamento
  - Estado activo/inactivo
- **Validación en tiempo real** de emails únicos
- **Actualización instantánea** de la lista sin recarga

### **5. Testing y Debugging**

#### **Funciones de Testing Disponibles**
En la consola del navegador, puedes ejecutar:

```javascript
// Test de funcionalidad singleton
testSingleton()

// Test de creación de usuarios
testCreateUser()

// Test de actualización de usuarios
testUpdateUser()

// Mostrar empresas disponibles
showAvailableCompanies()

// Estadísticas de empresas
showCompaniesStats()
```

#### **Debugging de Base de Datos**
```javascript
// Verificar usuarios en la base de datos
databaseService.debugQuery('SELECT * FROM users')

// Verificar empresas activas
databaseService.debugQuery('SELECT * FROM companies WHERE status = "active"')

// Verificar datos específicos de un usuario
databaseService.debugQuery('SELECT department, position FROM users WHERE email = ?', ['admin@wheels.com'])
```

### **6. Dashboard Multi-Tenant**
- **Métricas contextuales** según empresa y rol
- **Filtros automáticos** por permisos del usuario
- **Navegación dinámica** que se adapta al rol
- **Indicadores visuales** de empresa y rol actual
- **Estadísticas en CLP** para empresas chilenas

### **7. Reportes y Analytics**
- **Datos filtrados** automáticamente por empresa
- **Exportación controlada** según plan de suscripción
- **Análisis comparativo** (solo para ciertos roles)
- **Métricas históricas** con contexto empresarial

## 🎨 **Características de UI/UX Multi-Tenant**

### **Diseño Adaptativo por Empresa**
- **Tema oscuro profesional** para uso empresarial 24/7
- **Gradientes y efectos** que reflejan la marca WHEELS
- **Diseño responsive** optimizado para equipos móviles en campo
- **Animaciones suaves** que no interfieren con la productividad

### **Experiencia de Usuario Contextual**
- **Navegación dinámica** que se adapta al rol del usuario
- **Indicadores visuales** de empresa y rol actual
- **Feedback inmediato** en todas las acciones críticas
- **Validaciones contextuales** según permisos del usuario
- **Notificaciones toast** diferenciadas por tipo de usuario

### **Interfaz Multi-Tenant**
- **Cambio de contexto** visual al cambiar entre empresas
- **Badges de rol** distintivos en toda la interfaz
- **Colores de estado** consistentes entre empresas
- **Información de empresa** siempre visible en sidebar

## 🔧 **Estructura del Proyecto Multi-Tenant**

```
src/
├── components/          # Componentes reutilizables
│   ├── ui/              # Componentes base de shadcn/ui
│   ├── AuthGuard.tsx    # Protección de rutas
│   ├── Dashboard.tsx    # Dashboard principal
│   ├── FleetMap.tsx     # Mapa de flotas
│   ├── Layout.tsx       # Layout principal
│   ├── ProtectedRoute.tsx # Rutas protegidas multi-tenant
│   ├── Sidebar.tsx      # Navegación dinámica
│   └── TireStatus.tsx   # Estado de neumáticos
├── contexts/            # Contextos globales
│   └── AuthContext.tsx  # Autenticación multi-tenant
├── hooks/               # Hooks personalizados
│   ├── useAuth.ts       # Hook de autenticación
│   ├── use-mobile.tsx   # Hook responsive
│   └── use-toast.ts     # Hook de notificaciones
├── lib/                 # Librerías y utilidades
│   ├── models/          # Modelos de datos
│   │   └── index.ts     # 25+ interfaces multi-tenant
│   ├── validations/     # Validaciones Zod
│   │   └── auth.ts      # Validaciones de autenticación
│   └── utils.ts         # Utilidades generales
├── pages/               # Páginas principales
│   ├── CompanyManagement.tsx  # Gestión de empresas (Super Admin)
│   ├── FleetManagement.tsx    # Gestión de flotas
│   ├── ForgotPassword.tsx     # Recuperación de contraseña
│   ├── Index.tsx              # Página de inicio
│   ├── Login.tsx              # Login multi-tenant
│   ├── Register.tsx           # Registro de usuarios
│   ├── Reports.tsx            # Reportes segmentados
│   ├── Settings.tsx           # Configuración empresarial
│   ├── UserManagement.tsx     # Gestión de usuarios jerárquica
│   └── VehicleForm.tsx        # Formularios de vehículos
└── main.tsx             # Punto de entrada
```

## 📊 **Modelo de Datos Multi-Tenant**

### **Entidades Principales**
- 🏢 **Company**: Empresas con suscripciones y configuraciones
- 👥 **User**: Usuarios jerárquicos con permisos granulares
- 🚛 **Vehicle**: Vehículos segmentados por empresa
- 🛞 **Tire**: Neumáticos con monitoreo individual
- 📡 **Sensor**: Sensores IoT con lecturas en tiempo real
- 🔧 **Maintenance**: Mantenimientos programados por empresa
- 🚨 **Alert**: Alertas configurables por empresa

### **Características del Modelo**
- **25+ interfaces TypeScript** con tipado estricto
- **Permisos granulares** con 20+ permisos específicos
- **Validaciones contextuales** por empresa y rol
- **Relaciones jerárquicas** entre usuarios y empresas
- **Configuraciones independientes** por empresa

## 🔒 **Seguridad Multi-Tenant**

### **Aislamiento de Datos**
- ✅ **Segmentación automática** por empresa
- ✅ **Validación de permisos** en cada operación
- ✅ **Contexto de empresa** validado en todas las rutas
- ✅ **Prevención de acceso cruzado** entre empresas

### **Autenticación y Autorización**
- ✅ **JWT tokens** con información de empresa
- ✅ **Roles jerárquicos** con herencia de permisos
- ✅ **Validación de sesión** multi-tenant
- ✅ **Logs de auditoría** por empresa

## 🚀 **Próximas Funcionalidades**

### **Corto Plazo (Q1 2025)**
- 📊 **Dashboard avanzado** con widgets personalizables
- 🗺️ **Geofencing** y rutas optimizadas
- 📱 **App móvil** para operadores de campo
- 🔔 **Notificaciones push** en tiempo real

### **Medio Plazo (Q2 2025)**
- 🤖 **IA predictiva** para mantenimiento
- 📈 **Analytics avanzados** y machine learning
- 🔌 **API REST** completa para integraciones
- 💳 **Gateway de pagos** integrado

### **Largo Plazo (Q3-Q4 2025)**
- 🌐 **Marketplace** de servicios de mantenimiento
- 📊 **Business Intelligence** con Power BI
- 🏭 **IoT Edge** para sensores avanzados
- 🌍 **Expansión internacional** multi-idioma

## 📞 **Soporte y Contacto**

### **Documentación**
- 📖 **Guía completa**: `/MULTITENANT_IMPLEMENTATION.md`
- 🔧 **Modelos de datos**: `/src/lib/models/index.ts`
- 🎯 **Casos de uso**: Archivos de ejemplo en el proyecto

### **Soporte Técnico**
- 🌟 **Enterprise**: Soporte 24/7 con SLA garantizado
- 🏢 **Professional**: Soporte prioritario durante horario laboral
- 🆕 **Basic**: Soporte por email con respuesta en 48h

### **Contribuciones**
- 🤝 **Open Source**: Contributions welcome
- 📝 **Issues**: GitHub Issues para reportar bugs
- 💡 **Features**: Feature requests en GitHub Discussions

---

## 🎯 **Estado Actual del Proyecto**

### **✅ Completado (v2.1.0)**
- ✅ **Arquitectura multi-tenant** completa y funcional
- ✅ **Sistema de autenticación** jerárquico con SQLite
- ✅ **Localización chilena completa**:
  - ✅ 16 Regiones de Chile con ciudades
  - ✅ Formato RUT chileno con validación
  - ✅ Precios en CLP ($89.990 - $849.990)
  - ✅ Zona horaria America/Santiago
- ✅ **Gestión de usuarios avanzada**:
  - ✅ CRUD completo con validación
  - ✅ Selector inteligente de empresas
  - ✅ Edición completa de usuarios
  - ✅ Validación de emails únicos
  - ✅ Estado activo/inactivo
- ✅ **Base de datos SQLite optimizada**:
  - ✅ Patrón Singleton robusto
  - ✅ Función updateUser completa
  - ✅ Manejo de valores null/undefined
  - ✅ Logging y debugging avanzado
- ✅ **UI/UX profesional** con shadcn/ui
- ✅ **Navegación dinámica** según permisos
- ✅ **Modelo de datos** con 25+ interfaces

### **🟨 En Desarrollo Activo**
- 🟨 **Dashboard empresarial** con métricas chilenas
- 🟨 **Gestión de flotas** multi-tenant
- 🟨 **Sistema de alertas** por empresa
- 🟨 **Reportes segmentados** con exportación

### **📋 Roadmap Próximo (Q1 2025)**
- 📋 **API REST** para integraciones externas
- 📋 **Sistema de facturación** automática en CLP
- 📋 **Notificaciones push** empresariales
- 📋 **App móvil** para operadores de campo
- 📋 **Integración con SERNAC** (Chile)
- 📋 **Compliance tributario** chileno

## 🚀 **Próximas Funcionalidades**

### **Corto Plazo (Q1 2025)**
- 📊 **Dashboard avanzado** con widgets personalizables chilenos
- 🗺️ **Mapas de Chile** con regiones interactivas
- 📱 **PWA móvil** optimizada para Chile
- 🔔 **Notificaciones** en español chileno
- 💰 **Integración WebPay** para pagos en CLP

### **Medio Plazo (Q2 2025)**
- 🤖 **IA predictiva** para mantenimiento
- 📈 **Analytics chilenos** con datos locales
- 🔌 **API REST** completa con autenticación
- 🏦 **Integración bancaria** chilena
- 📄 **Reportes tributarios** para SII

### **Largo Plazo (Q3-Q4 2025)**
- 🌐 **Marketplace** de servicios chilenos
- 📊 **Business Intelligence** localizado
- 🏭 **IoT Edge** para sensores
- 🇨🇱 **Expansión regional** (Argentina, Perú)
- 🌍 **Multi-idioma** (español-inglés)

## 🧪 **Testing y Quality Assurance**

### **Funciones de Testing Implementadas**
```typescript
// Tests disponibles en consola del navegador
testSingleton()        // ✅ Verificar patrón singleton
testCreateUser()       // ✅ Test creación de usuarios  
testUpdateUser()       // ✅ Test actualización completa
showAvailableCompanies() // ✅ Mostrar empresas activas
showCompaniesStats()   // ✅ Estadísticas empresariales
```

### **Debugging y Monitoreo**
- ✅ **Logs detallados** en desarrollo
- ✅ **Debugging SQL** con queries visibles
- ✅ **Validación de datos** en tiempo real
- ✅ **Error handling** robusto
- ✅ **Performance monitoring** básico

### **Tests Automáticos Planificados**
- 📋 **Unit tests** con Jest + React Testing Library
- 📋 **Integration tests** para flujos multi-tenant
- 📋 **E2E tests** con Playwright
- 📋 **Performance tests** con Lighthouse
- 📋 **Security tests** para roles y permisos

---

## 🎯 **Resumen de Actualizaciones v2.1.0**

### **🇨🇱 Localización Chilena**
- ✅ **16 Regiones** completas con ciudades principales
- ✅ **Formato RUT** con validación automática (12.345.678-9)
- ✅ **Precios en CLP** para todos los planes de suscripción
- ✅ **Zona horaria** America/Santiago por defecto

### **👥 Gestión de Usuarios Avanzada**
- ✅ **Selector de empresas** con información completa
- ✅ **Edición completa** de usuarios existentes
- ✅ **Validación de emails** únicos en tiempo real
- ✅ **Estado activo/inactivo** con interfaz visual

### **🗃️ Base de Datos Optimizada**
- ✅ **SQLite con SQL.js** en el navegador
- ✅ **Función updateUser** mejorada para campos de perfil
- ✅ **Debugging avanzado** con logs detallados
- ✅ **Testing functions** para QA automático

---

**WHEELS v2.1.0** - *Sistema Multi-Tenant de Control de Neumáticos - Localizado para Chile*

*Desarrollado con ❤️ para empresas de transporte chilenas que buscan excelencia operacional*

🌐 **URL del Proyecto**: `http://localhost:8084`  
🇨🇱 **Localización**: Chile (CLP, RUT, Regiones)  
📧 **Contacto**: [reapeersoft@company.com](mailto:reapeersoft@company.com)  
📅 **Última actualización**: 25 de agosto de 2025  
🏢 **Empresas Demo**: Transportes del Norte S.A., Nexum-Ing, Logística Express  
🔐 **Login Demo**: admin@wheels.com / admin123

### **🚀 Características Destacadas**
- **🇨🇱 100% Localizado para Chile** - RUT, regiones, CLP
- **👥 Gestión Completa de Usuarios** - CRUD con edición avanzada  
- **🏢 Multi-Tenant Robusto** - Empresas aisladas con permisos
- **🗃️ SQLite en Navegador** - Base de datos local persistente
- **🎨 UI/UX Profesional** - shadcn/ui + Tailwind CSS
- **🔒 Seguridad Avanzada** - Roles jerárquicos y permisos granulares
│   ├── ui/             # Componentes base (shadcn/ui)
│   ├── Dashboard.tsx   # Panel principal
│   ├── FleetMap.tsx    # Mapa de ubicaciones
│   ├── Layout.tsx      # Layout principal
│   ├── Sidebar.tsx     # Navegación lateral
│   ├── TireStatus.tsx  # Estado de neumáticos
│   └── ProtectedRoute.tsx # Rutas protegidas
├── contexts/           # Contextos de React
│   └── AuthContext.tsx # Contexto de autenticación
├── hooks/              # Hooks personalizados
│   └── useAuth.ts     # Hook de autenticación
├── lib/                # Utilidades y validaciones
│   └── validations/   # Schemas de Zod
├── pages/              # Páginas de la aplicación
│   ├── Index.tsx      # Dashboard principal
│   ├── Login.tsx      # Página de login
│   ├── Register.tsx   # Página de registro
│   ├── Profile.tsx    # Perfil de usuario
│   ├── FleetManagement.tsx # Gestión de flota
│   ├── VehicleForm.tsx     # Formulario de vehículos
│   ├── Reports.tsx         # Reportes
│   └── Settings.tsx        # Configuración
└── main.tsx            # Punto de entrada
```

## 🤝 **Contribuir al Proyecto**

1. **Fork** el proyecto desde GitHub
2. **Crea una rama** para tu feature (`git checkout -b feature/ChileanLocalization`)
3. **Commit** tus cambios (`git commit -m 'Add Chilean RUT validation'`)
4. **Push** a la rama (`git push origin feature/ChileanLocalization`)
5. **Abre un Pull Request** con descripción detallada

### **Áreas que Necesitan Contribución**
- 🇨🇱 **Más localizaciones chilenas** (validaciones específicas)
- 🧪 **Tests automatizados** para funcionalidades multi-tenant
- 📱 **Componentes móviles** responsive
- 🔒 **Mejoras de seguridad** y validación
- 📊 **Analytics y reportes** avanzados

## 📄 **Licencia**

Este proyecto está bajo la **Licencia MIT** - ver el archivo [LICENSE](LICENSE) para detalles completos.

## 📞 **Contacto y Soporte**

### **Información del Proyecto**
- 🚀 **Proyecto**: WHEELS - Control de Neumáticos Multi-Tenant
- 📁 **Repositorio**: [tire-guard-fleet](https://github.com/reapeersoft/tire-guard-fleet)
- 🌐 **Rama Actual**: main
- 👤 **Owner**: reapeersoft

### **Soporte Técnico**
- 📧 **Email**: reapeersoft@company.com
- 🐛 **Issues**: GitHub Issues para reportar bugs
- 💡 **Features**: GitHub Discussions para nuevas ideas
- 📖 **Documentación**: README.md y archivos `/docs`

### **Recursos Adicionales**
- 📋 **Demo Users**: Archivo `DEMO_USERS.md`
- 🏗️ **Arquitectura**: Archivo `MULTITENANT_IMPLEMENTATION.md`
- 🔧 **Setup**: Instrucciones detalladas en este README
