# 👥 Usuarios de Demostración - WHEELS

## � Estado de la Integración SQLite

**✅ SQLite completamente integrado y funcional**
- Configuración de SQL.js optimizada para Vite
- Importación dinámica para máxima compatibilidad
- Datos persistentes en localStorage
- Sistema multi-tenant completamente operativo

## �🔑 Credenciales de Acceso

| Rol | Email | Contraseña | Empresa | Descripción |
|-----|-------|------------|---------|-------------|
| **Super Admin** | `superadmin@wheels.com` | `super123` | - | Acceso total al sistema, puede gestionar todas las empresas |
| **Admin Empresa** | `admin@empresa1.com` | `admin123` | Transportes del Norte S.A. | Administrador de empresa, gestiona flota y usuarios |
| **Operador** | `operador@empresa1.com` | `operador123` | Transportes del Norte S.A. | Operador de flota, monitoreo básico |
| **Viewer** | `viewer@empresa1.com` | `viewer123` | Transportes del Norte S.A. | Solo lectura, reportes y visualización |

## 🏢 Empresas de Demo

### 1. Transportes del Norte S.A.
- **Estado**: Activo ✅
- **Plan**: Profesional
- **Vehículos**: 3 (Volvo FH16, Scania R450, Mercedes Actros)
- **Usuarios**: 4 usuarios activos
- **Características**: Monitoreo en tiempo real, reportes avanzados

### 2. Logística Express Ltda.
- **Estado**: Trial 🧪
- **Plan**: Básico
- **Vehículos**: Pendiente configuración
- **Características**: Plan de prueba por 30 días

### 3. Flota Nacional de Transporte S.A.
- **Estado**: Suspendida ⚠️
- **Plan**: Enterprise
- **Vehículos**: Acceso restringido
- **Características**: Cuenta suspendida temporalmente

## 🚛 Vehículos de Demo (Transportes del Norte)

| Vehículo | Placa | Conductor | Estado | Ubicación |
|----------|-------|-----------|--------|-----------|
| Volvo FH16 (2023) | AA-1234 | Pedro García | Activo | Las Condes, Santiago |
| Scania R450 (2022) | BB-5678 | Ana Ruiz | Activo | Providencia, Santiago |
| Mercedes Actros (2021) | CC-9012 | Carlos López | Mantenimiento | Las Condes, Santiago |

## 🔧 Funcionalidades a Probar

### Como Super Admin:
- Login y acceso completo
- Gestión de múltiples empresas
- Cambio entre empresas
- Estadísticas globales

### Como Admin de Empresa:
- Gestión de usuarios de la empresa
- Administración de flota
- Configuración de empresa
- Reportes avanzados

### Como Operador:
- Monitoreo de vehículos
- Visualización de alertas
- Gestión básica de mantenimientos

### Como Viewer:
- Solo lectura de datos
- Visualización de reportes
- Acceso limitado a configuraciones

## 📊 Base de Datos SQLite

La aplicación utiliza **SQLite** con SQL.js para persistencia local:
- ✅ **12 tablas** con relaciones multi-tenant
- ✅ **Datos de demo** pre-cargados automáticamente
- ✅ **Persistencia** en localStorage del navegador
- ✅ **Índices optimizados** para mejor rendimiento
- ✅ **Configuración robusta** con fallbacks a CDN

### Estadísticas Demo:
- 3 empresas (activa, trial, suspendida)
- 4 usuarios con diferentes roles
- 3 conductores con licencias
- 3 vehículos con ubicaciones GPS
- 12 neumáticos (4 por vehículo)
- 12 sensores TPMS activos
- 4 alertas de ejemplo

### Configuración Técnica:
- **SQL.js v1.13.0** - Última versión estable
- **TypeScript tipos v1.4.9** - Tipado completo
- **CDN fallback** - https://sql.js.org/dist/ para archivos WASM
- **Logging detallado** - Para debugging y monitoreo

## 🧪 Comandos de Debug (Consola del Navegador)

```javascript
// Obtener estadísticas de la base de datos
databaseService.getDatabaseStats()

// Listar todos los usuarios
databaseService.getAllUsers()

// Obtener empresas
databaseService.getCompanies()

// Ejecutar consultas SQL personalizadas
databaseService.query('SELECT * FROM vehicles')

// Resultado del test de SQL.js
sqlJsTestResult

// Resultado de verificación completa
verificationResult
```

## 🔍 Resolución de Problemas

### Si SQL.js no carga:
1. Verificar que la aplicación esté en `http://localhost:8081`
2. Abrir DevTools (F12) y revisar la consola
3. Verificar conectividad a https://sql.js.org/dist/
4. Ejecutar test manual: `window.sqlJsTestResult`

### Si la base de datos no persiste:
1. Verificar localStorage en DevTools → Application → Local Storage
2. Buscar clave `wheels_database`
3. Limpiar localStorage si hay corrupción: `localStorage.clear()`

### Logs de Debugging:
La aplicación incluye logging detallado que muestra:
- 🚀 Inicio de configuración de SQL.js
- 📦 Importación exitosa del módulo
- 🔍 Búsqueda de archivos WASM
- 📡 URLs de CDN utilizadas
- ✅ Confirmación de inicialización
- 📁 Estado de carga de la base de datos

## 📱 Acceso a la Aplicación

**URL**: `http://localhost:8081`

### Primera Vez:
1. La aplicación detectará que no hay base de datos
2. Creará automáticamente el schema completo
3. Poblará con datos de demo
4. Guardará en localStorage para persistencia

### Uso Continuo:
1. Cargará la base de datos desde localStorage
2. Validará integridad de datos
3. Permitirá login con credenciales demo

¡La integración de SQLite está **100% completa** y totalmente funcional! 🚀✨
