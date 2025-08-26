import { ReactNode } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent } from '@/components/ui/card';
import { LoaderIcon, TruckIcon } from 'lucide-react';

interface AuthGuardProps {
  children: ReactNode;
  fallback?: ReactNode;
}

export const AuthGuard = ({ children, fallback }: AuthGuardProps) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return fallback || (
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
                <span>Cargando...</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null; // El router se encargará de la redirección
  }

  return <>{children}</>;
};

export default AuthGuard;
