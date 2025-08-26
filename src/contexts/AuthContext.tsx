import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { toast } from 'sonner';
import { 
  User, 
  UserRole, 
  Company, 
  LoginCredentials,
  RegisterData,
  getDefaultPermissions 
} from '@/lib/models';
import { databaseService, initializeDatabase } from '@/services/database';

// Tipos para autenticación
interface AuthContextType {
  user: User | null;
  currentCompany: Company | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<boolean>;
  register: (data: RegisterData) => Promise<boolean>;
  logout: () => void;
  updateUser: (user: Partial<User>) => void;
  switchCompany: (companyId: string) => Promise<boolean>;
}

// Crear el contexto
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Función para generar token simulado
const generateToken = (length: number = 32): string => {
  let result = '';
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  for (let i = 0; i < length; i++) {
    result += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return result;
};

// Proveedor del contexto
export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [currentCompany, setCurrentCompany] = useState<Company | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [dbInitialized, setDbInitialized] = useState(false);

  // Inicializar base de datos al cargar
  useEffect(() => {
    const initializeDB = async () => {
      try {
        console.log('Inicializando base de datos...');
        await initializeDatabase();
        setDbInitialized(true);
        console.log('Base de datos inicializada correctamente');
      } catch (error) {
        console.error('Error al inicializar la base de datos:', error);
        toast.error('Error al inicializar la base de datos');
      }
    };

    initializeDB();
  }, []);

  // Cargar datos del localStorage al inicializar (después de la DB)
  useEffect(() => {
    if (!dbInitialized) return;

    const initializeAuth = async () => {
      try {
        const storedToken = localStorage.getItem('wheels_token');
        const storedUser = localStorage.getItem('wheels_user');
        const storedCompany = localStorage.getItem('wheels_company');
        const isTemporarySession = localStorage.getItem('wheels_session_temp');

        if (storedToken && storedUser) {
          // Si es sesión temporal, verificar si debemos limpiarla
          if (isTemporarySession === 'true') {
            // En una implementación real, aquí verificaríamos si el navegador se cerró
            // Por ahora, mantenemos la sesión
          }
          
          setToken(storedToken);
          const parsedUser = JSON.parse(storedUser);
          
          // Verificar que el usuario aún existe en la DB
          const dbUser = await databaseService.getUserById(parsedUser.id);
          if (dbUser && dbUser.isActive) {
            setUser(dbUser);

            // Cargar empresa si corresponde
            if (storedCompany && parsedUser.role !== 'super_admin') {
              const parsedCompany = JSON.parse(storedCompany);
              // Verificar que la empresa aún existe y está activa
              const dbCompany = await databaseService.getCompanyById(parsedCompany.id);
              if (dbCompany && dbCompany.status === 'active') {
                setCurrentCompany(dbCompany);
              } else {
                localStorage.removeItem('wheels_company');
              }
            } else if (parsedUser.companyId) {
              // Buscar empresa del usuario en la DB
              const userCompany = await databaseService.getCompanyById(parsedUser.companyId);
              if (userCompany && userCompany.status === 'active') {
                setCurrentCompany(userCompany);
                localStorage.setItem('wheels_company', JSON.stringify(userCompany));
              }
            }
          } else {
            // Usuario no existe o no está activo, limpiar sesión
            localStorage.removeItem('wheels_token');
            localStorage.removeItem('wheels_user');
            localStorage.removeItem('wheels_company');
            localStorage.removeItem('wheels_session_temp');
          }
        }
      } catch (error) {
        console.error('Error al cargar datos de autenticación:', error);
        // Limpiar datos corruptos
        localStorage.removeItem('wheels_token');
        localStorage.removeItem('wheels_user');
        localStorage.removeItem('wheels_company');
        localStorage.removeItem('wheels_session_temp');
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, [dbInitialized]);

  // Función de login
  const login = async (credentials: LoginCredentials): Promise<boolean> => {
    setIsLoading(true);
    
    try {
      // Simular delay de API
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Buscar usuario en la base de datos
      const foundUser = await databaseService.getUserByEmailAndPassword(
        credentials.email, 
        credentials.password
      );

      if (!foundUser) {
        toast.error('Credenciales incorrectas');
        setIsLoading(false);
        return false;
      }

      if (!foundUser.isActive) {
        toast.error('Usuario inactivo. Contacte al administrador.');
        setIsLoading(false);
        return false;
      }

      // Verificar si la empresa está activa (si no es super admin)
      if (foundUser.role !== 'super_admin' && foundUser.companyId) {
        const userCompany = await databaseService.getCompanyById(foundUser.companyId);
        if (!userCompany || userCompany.status !== 'active') {
          toast.error('La empresa no está activa o suspendida');
          setIsLoading(false);
          return false;
        }
        setCurrentCompany(userCompany);
        localStorage.setItem('wheels_company', JSON.stringify(userCompany));
      }

      // Actualizar último login
      await databaseService.updateUserLastLogin(foundUser.id);

      // Generar token
      const newToken = generateToken();
      
      // Guardar en estado
      setUser(foundUser);
      setToken(newToken);

      // Guardar en localStorage (siempre para mantener sesión activa)
      localStorage.setItem('wheels_token', newToken);
      localStorage.setItem('wheels_user', JSON.stringify(foundUser));
      
      // Si no es "recordar", configurar para borrar al cerrar navegador
      if (!credentials.rememberMe) {
        // Marcar como sesión temporal
        localStorage.setItem('wheels_session_temp', 'true');
      }

      toast.success(`¡Bienvenido, ${foundUser.name}!`);
      setIsLoading(false);
      return true;

    } catch (error) {
      console.error('Error en login:', error);
      toast.error('Error al iniciar sesión');
      setIsLoading(false);
      return false;
    }
  };

  // Función de registro
  const register = async (data: RegisterData): Promise<boolean> => {
    setIsLoading(true);

    try {
      // Simular delay de API
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Verificar si el email ya existe
      const existingUser = await databaseService.getUserByEmail(data.email);
      if (existingUser) {
        toast.error('El email ya está registrado');
        setIsLoading(false);
        return false;
      }

      // Verificar que las contraseñas coincidan
      if (data.password !== data.confirmPassword) {
        toast.error('Las contraseñas no coinciden');
        setIsLoading(false);
        return false;
      }

      // Obtener primera empresa activa para asignar por defecto
      const companies = await databaseService.getCompanies();
      const defaultCompany = companies.find(c => c.status === 'active');
      
      if (!defaultCompany) {
        toast.error('No hay empresas activas disponibles para el registro');
        setIsLoading(false);
        return false;
      }

      // Crear nuevo usuario
      const newUser: Omit<User, 'id' | 'createdAt' | 'updatedAt'> = {
        email: data.email,
        name: data.name,
        role: 'operator',
        companyId: defaultCompany.id,
        avatar: undefined,
        phone: data.phone,
        isActive: true,
        lastLogin: undefined,
        permissions: getDefaultPermissions('operator'),
        profile: {
          firstName: data.name.split(' ')[0] || data.name,
          lastName: data.name.split(' ').slice(1).join(' ') || '',
          position: 'Operator',
          department: 'Operations',
          preferences: {
            language: 'es',
            timezone: 'America/Mexico_City',
            notifications: {
              email: true,
              sms: false,
              push: true,
              alertTypes: ['pressure', 'temperature']
            },
            dashboard: {
              defaultView: 'vehicles',
              refreshInterval: 15,
              widgets: ['alerts', 'tire-status']
            }
          }
        }
      };

      // Guardar usuario en la base de datos
      const createdUser = await databaseService.createUser(newUser, data.password);

      // Generar token
      const newToken = generateToken();
      
      // Guardar en estado
      setUser(createdUser);
      setCurrentCompany(defaultCompany);
      setToken(newToken);

      // Guardar en localStorage
      localStorage.setItem('wheels_token', newToken);
      localStorage.setItem('wheels_user', JSON.stringify(createdUser));
      localStorage.setItem('wheels_company', JSON.stringify(defaultCompany));

      toast.success(`¡Cuenta creada exitosamente! Bienvenido, ${createdUser.name}`);
      setIsLoading(false);
      return true;

    } catch (error) {
      console.error('Error en registro:', error);
      toast.error('Error al crear la cuenta');
      setIsLoading(false);
      return false;
    }
  };

  // Función de logout
  const logout = () => {
    setUser(null);
    setCurrentCompany(null);
    setToken(null);
    localStorage.removeItem('wheels_token');
    localStorage.removeItem('wheels_user');
    localStorage.removeItem('wheels_company');
    localStorage.removeItem('wheels_session_temp');
    toast.success('Sesión cerrada correctamente');
  };

  // Función para actualizar usuario
  const updateUser = async (userData: Partial<User>) => {
    if (user) {
      try {
        const updatedUser = await databaseService.updateUser(user.id, userData);
        setUser(updatedUser);
        localStorage.setItem('wheels_user', JSON.stringify(updatedUser));
      } catch (error) {
        console.error('Error al actualizar usuario:', error);
        toast.error('Error al actualizar el usuario');
      }
    }
  };

  // Función para cambiar de empresa (solo para super admin)
  const switchCompany = async (companyId: string): Promise<boolean> => {
    if (!user || user.role !== 'super_admin') {
      toast.error('No tienes permisos para cambiar de empresa');
      return false;
    }

    try {
      const company = await databaseService.getCompanyById(companyId);
      if (!company) {
        toast.error('Empresa no encontrada');
        return false;
      }

      if (company.status !== 'active') {
        toast.error('La empresa no está activa');
        return false;
      }

      setCurrentCompany(company);
      localStorage.setItem('wheels_company', JSON.stringify(company));
      toast.success(`Cambiado a empresa: ${company.name}`);
      return true;
    } catch (error) {
      console.error('Error al cambiar empresa:', error);
      toast.error('Error al cambiar de empresa');
      return false;
    }
  };

  const value: AuthContextType = {
    user,
    currentCompany,
    token,
    isAuthenticated: !!user && !!token,
    isLoading,
    login,
    register,
    logout,
    updateUser,
    switchCompany
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Hook para usar el contexto
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  }
  return context;
};

export default AuthContext;
