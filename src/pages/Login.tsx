import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  TruckIcon, 
  EyeIcon, 
  EyeOffIcon, 
  LoaderIcon,
  MailIcon,
  LockIcon,
  AlertCircleIcon
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { loginSchema, type LoginFormData } from '@/lib/validations/auth';

const Login = () => {
  const { login, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
    watch
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false
    }
  });

  const rememberMe = watch('rememberMe');
  const from = (location.state as any)?.from?.pathname || '/';

  // Redirigir si ya está autenticado (después de todos los hooks)
  if (isAuthenticated) {
    return <Navigate to={from} replace />;
  }

  const onSubmit = async (data: LoginFormData) => {
    setLoginError(null);
    
    const success = await login({
      email: data.email,
      password: data.password,
      rememberMe: data.rememberMe
    });
    if (!success) {
      setLoginError('Credenciales incorrectas. Verifica tu email y contraseña.');
    }
  };

  const handleDemoLogin = (userType: 'super_admin' | 'company_admin' | 'operator') => {
    const demoCredentials = {
      super_admin: { email: 'superadmin@wheels.com', password: 'super123' },
      company_admin: { email: 'admin@empresa1.com', password: 'admin123' },
      operator: { email: 'operador@empresa1.com', password: 'operador123' }
    };

    setValue('email', demoCredentials[userType].email);
    setValue('password', demoCredentials[userType].password);
    setValue('rememberMe', true);
  };

  return (
    <div className="min-h-screen bg-gradient-dashboard flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Logo y Título */}
        <div className="text-center space-y-4">
          <div className="flex justify-center">
            <div className="w-16 h-16 bg-gradient-primary rounded-2xl flex items-center justify-center shadow-glow">
              <TruckIcon className="w-8 h-8 text-white" />
            </div>
          </div>
          <div>
            <h1 className="text-3xl font-bold text-foreground">WHEELS</h1>
            <p className="text-muted-foreground">Control de Neumáticos</p>
          </div>
        </div>

        {/* Formulario de Login */}
        <Card className="bg-gradient-card border-border shadow-card">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl text-center text-foreground">
              Iniciar Sesión
            </CardTitle>
            <CardDescription className="text-center text-muted-foreground">
              Ingresa tus credenciales para acceder al sistema
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-4">
            {/* Error general */}
            {loginError && (
              <Alert className="border-tire-critical/20 bg-tire-critical/10">
                <AlertCircleIcon className="h-4 w-4 text-tire-critical" />
                <AlertDescription className="text-tire-critical">
                  {loginError}
                </AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Email */}
              <div className="space-y-2">
                <Label htmlFor="email" className="text-foreground">
                  Email
                </Label>
                <div className="relative">
                  <MailIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="superadmin@wheels.com"
                    className="pl-10"
                    {...register('email')}
                  />
                </div>
                {errors.email && (
                  <p className="text-sm text-tire-critical">{errors.email.message}</p>
                )}
              </div>

              {/* Contraseña */}
              <div className="space-y-2">
                <Label htmlFor="password" className="text-foreground">
                  Contraseña
                </Label>
                <div className="relative">
                  <LockIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    className="pl-10 pr-10"
                    {...register('password')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? (
                      <EyeOffIcon className="w-4 h-4" />
                    ) : (
                      <EyeIcon className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-sm text-tire-critical">{errors.password.message}</p>
                )}
              </div>

              {/* Recordar sesión */}
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="rememberMe"
                  checked={rememberMe}
                  onCheckedChange={(checked) => setValue('rememberMe', !!checked)}
                />
                <Label
                  htmlFor="rememberMe"
                  className="text-sm text-muted-foreground cursor-pointer"
                >
                  Recordar sesión
                </Label>
              </div>

              {/* Botón de Submit */}
              <Button 
                type="submit" 
                className="w-full bg-gradient-primary hover:shadow-glow transition-smooth text-black font-semibold"
                disabled={isSubmitting || isLoading}
              >
                {isSubmitting || isLoading ? (
                  <>
                    <LoaderIcon className="w-4 h-4 mr-2 animate-spin" />
                    Iniciando sesión...
                  </>
                ) : (
                  'Iniciar Sesión'
                )}
              </Button>
            </form>

            {/* Botones de Demo */}
            <div className="space-y-2 pt-4 border-t border-border">
              <p className="text-xs text-muted-foreground text-center">
                Cuentas de demostración:
              </p>
              <div className="grid grid-cols-1 gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleDemoLogin('super_admin')}
                  className="text-xs"
                >
                  Super Admin
                </Button>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleDemoLogin('company_admin')}
                    className="text-xs"
                  >
                    Admin Empresa
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleDemoLogin('operator')}
                    className="text-xs"
                  >
                    Operador
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Enlaces adicionales */}
        <div className="text-center space-y-2">
          <p className="text-sm text-muted-foreground">
            ¿No tienes una cuenta?{' '}
            <Link 
              to="/register" 
              className="text-primary hover:underline font-medium"
            >
              Regístrate aquí
            </Link>
          </p>
          <Link 
            to="/forgot-password" 
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            ¿Olvidaste tu contraseña?
          </Link>
        </div>

        {/* Footer */}
        <div className="text-center">
          <p className="text-xs text-muted-foreground">
            WHEELS v1.0 © 2025 - Control de Neumáticos
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
