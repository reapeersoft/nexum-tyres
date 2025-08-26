import { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { UserRole, hasPermission } from '@/lib/models';
import { Card, CardContent } from '@/components/ui/card';
import { LoaderIcon, TruckIcon, ShieldIcon } from 'lucide-react';

interface ProtectedRouteProps {
  children: ReactNode;
  requiredRole?: UserRole;
  requiredPermission?: string;
}

const ProtectedRoute = ({ children, requiredRole, requiredPermission }: ProtectedRouteProps) => {
  const { isAuthenticated, isLoading, user } = useAuth();
  const location = useLocation();

  // Mostrar loading mientras se verifica la autenticación
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-dashboard flex items-center justify-center">
        <Card className="bg-gradient-card border-border shadow-card w-full max-w-md">
          <CardContent className="flex flex-col items-center justify-center p-8 space-y-4">
            <div className="w-16 h-16 bg-gradient-primary rounded-2xl flex items-center justify-center shadow-glow">
              <TruckIcon className="w-8 h-8 text-white" />
            </div>
            <div className="text-center space-y-2">
              <h2 className="text-xl font-bold text-foreground">WHEELS</h2>
              <div className="flex items-center space-x-2 text-muted-foreground">
                <LoaderIcon className="w-4 h-4 animate-spin" />
                <span>Verificando sesión...</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Si no está autenticado, redirigir al login
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Verificar permiso específico si es requerido
  if (requiredPermission && user) {
    if (!hasPermission(user, requiredPermission as any)) {
      return (
        <div className="min-h-screen bg-gradient-dashboard flex items-center justify-center p-4">
          <Card className="bg-gradient-card border-border shadow-card w-full max-w-md">
            <CardContent className="flex flex-col items-center justify-center p-8 space-y-4">
              <div className="w-16 h-16 bg-red-500 rounded-2xl flex items-center justify-center">
                <ShieldIcon className="w-8 h-8 text-white" />
              </div>
              <div className="text-center space-y-2">
                <h2 className="text-xl font-bold text-foreground">Acceso Denegado</h2>
                <p className="text-muted-foreground">
                  No tienes permisos para acceder a esta sección.
                </p>
              </div>
              <Navigate to="/" replace />
            </CardContent>
          </Card>
        </div>
      );
    }
  }

  // Verificar rol si es requerido
  if (requiredRole && user) {
    const roleHierarchy = {
      viewer: 1,
      operator: 2,
      company_admin: 3,
      super_admin: 4
    };

    const userRoleLevel = roleHierarchy[user.role as keyof typeof roleHierarchy];
    const requiredRoleLevel = roleHierarchy[requiredRole as keyof typeof roleHierarchy];

    if (userRoleLevel < requiredRoleLevel) {
      return (
        <div className="min-h-screen bg-gradient-dashboard flex items-center justify-center p-4">
          <Card className="bg-gradient-card border-border shadow-card w-full max-w-md">
            <CardContent className="flex flex-col items-center justify-center p-8 space-y-4">
              <div className="w-16 h-16 bg-red-500 rounded-2xl flex items-center justify-center">
                <ShieldIcon className="w-8 h-8 text-white" />
              </div>
              <div className="text-center space-y-2">
                <h2 className="text-xl font-bold text-foreground">Acceso Denegado</h2>
                <p className="text-muted-foreground">
                  No tienes permisos suficientes para acceder a esta sección.
                </p>
                <p className="text-sm text-muted-foreground">
                  Tu rol: <span className="font-medium capitalize">{user.role.replace('_', ' ')}</span>
                  <br />
                  Rol requerido: <span className="font-medium capitalize">{requiredRole.replace('_', ' ')}</span>
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      );
    }
  }

  // Si todo está bien, mostrar el contenido
  return <>{children}</>;
};

export default ProtectedRoute;
