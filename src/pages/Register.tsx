import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  TruckIcon, 
  EyeIcon, 
  EyeOffIcon, 
  LoaderIcon,
  MailIcon,
  LockIcon,
  UserIcon,
  BuildingIcon,
  PhoneIcon,
  AlertCircleIcon,
  CheckCircleIcon
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { registerSchema, type RegisterFormData } from '@/lib/validations/auth';

const Register = () => {
  const { register: registerUser, isAuthenticated, isLoading } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [registerError, setRegisterError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      company: '',
      phone: ''
    }
  });

  const password = watch('password');

  // Redirigir si ya está autenticado (después de todos los hooks)
  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const onSubmit = async (data: RegisterFormData) => {
    setRegisterError(null);
    
    const success = await registerUser({
      name: data.name,
      email: data.email,
      password: data.password,
      confirmPassword: data.confirmPassword,
      company: data.company,
      phone: data.phone
    });
    
    if (!success) {
      setRegisterError('Error al crear la cuenta. Por favor, intenta nuevamente.');
    }
  };

  // Validación visual de contraseña
  const getPasswordStrength = (password: string) => {
    if (!password) return { score: 0, text: '', color: '' };
    
    let score = 0;
    if (password.length >= 6) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/\d/.test(password)) score++;
    if (/[^a-zA-Z0-9]/.test(password)) score++;

    const levels = [
      { score: 0, text: '', color: '' },
      { score: 1, text: 'Muy débil', color: 'text-tire-critical' },
      { score: 2, text: 'Débil', color: 'text-tire-low-pressure' },
      { score: 3, text: 'Regular', color: 'text-tire-low-pressure' },
      { score: 4, text: 'Fuerte', color: 'text-tire-operational' },
      { score: 5, text: 'Muy fuerte', color: 'text-tire-operational' }
    ];

    return levels[score] || levels[0];
  };

  const passwordStrength = getPasswordStrength(password);

  return (
    <div className="min-h-screen bg-gradient-dashboard flex items-center justify-center p-4">
      <div className="w-full max-w-lg space-y-6">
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

        {/* Formulario de Registro */}
        <Card className="bg-gradient-card border-border shadow-card">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl text-center text-foreground">
              Crear Cuenta
            </CardTitle>
            <CardDescription className="text-center text-muted-foreground">
              Regístrate para acceder al sistema de control de neumáticos
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-4">
            {/* Error general */}
            {registerError && (
              <Alert className="border-tire-critical/20 bg-tire-critical/10">
                <AlertCircleIcon className="h-4 w-4 text-tire-critical" />
                <AlertDescription className="text-tire-critical">
                  {registerError}
                </AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Nombre */}
              <div className="space-y-2">
                <Label htmlFor="name" className="text-foreground">
                  Nombre Completo *
                </Label>
                <div className="relative">
                  <UserIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  <Input
                    id="name"
                    type="text"
                    placeholder="Juan Pérez"
                    className="pl-10"
                    {...register('name')}
                  />
                </div>
                {errors.name && (
                  <p className="text-sm text-tire-critical">{errors.name.message}</p>
                )}
              </div>

              {/* Email */}
              <div className="space-y-2">
                <Label htmlFor="email" className="text-foreground">
                  Email *
                </Label>
                <div className="relative">
                  <MailIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="juan@empresa.com"
                    className="pl-10"
                    {...register('email')}
                  />
                </div>
                {errors.email && (
                  <p className="text-sm text-tire-critical">{errors.email.message}</p>
                )}
              </div>

              {/* Empresa */}
              <div className="space-y-2">
                <Label htmlFor="company" className="text-foreground">
                  Empresa
                </Label>
                <div className="relative">
                  <BuildingIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  <Input
                    id="company"
                    type="text"
                    placeholder="Transportes ABC S.A."
                    className="pl-10"
                    {...register('company')}
                  />
                </div>
                {errors.company && (
                  <p className="text-sm text-tire-critical">{errors.company.message}</p>
                )}
              </div>

              {/* Teléfono */}
              <div className="space-y-2">
                <Label htmlFor="phone" className="text-foreground">
                  Teléfono
                </Label>
                <div className="relative">
                  <PhoneIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="+54 11 1234-5678"
                    className="pl-10"
                    {...register('phone')}
                  />
                </div>
                {errors.phone && (
                  <p className="text-sm text-tire-critical">{errors.phone.message}</p>
                )}
              </div>

              {/* Contraseña */}
              <div className="space-y-2">
                <Label htmlFor="password" className="text-foreground">
                  Contraseña *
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
                {password && passwordStrength.score > 0 && (
                  <p className={`text-xs ${passwordStrength.color}`}>
                    Seguridad: {passwordStrength.text}
                  </p>
                )}
                {errors.password && (
                  <p className="text-sm text-tire-critical">{errors.password.message}</p>
                )}
              </div>

              {/* Confirmar Contraseña */}
              <div className="space-y-2">
                <Label htmlFor="confirmPassword" className="text-foreground">
                  Confirmar Contraseña *
                </Label>
                <div className="relative">
                  <LockIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  <Input
                    id="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    className="pl-10 pr-10"
                    {...register('confirmPassword')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showConfirmPassword ? (
                      <EyeOffIcon className="w-4 h-4" />
                    ) : (
                      <EyeIcon className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="text-sm text-tire-critical">{errors.confirmPassword.message}</p>
                )}
              </div>

              {/* Requisitos de contraseña */}
              <div className="text-xs text-muted-foreground space-y-1 bg-secondary/20 p-3 rounded-lg">
                <p className="font-medium">La contraseña debe contener:</p>
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    {password && password.length >= 6 ? (
                      <CheckCircleIcon className="w-3 h-3 text-tire-operational" />
                    ) : (
                      <div className="w-3 h-3 border border-muted-foreground rounded-full" />
                    )}
                    <span>Al menos 6 caracteres</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    {password && /[a-z]/.test(password) ? (
                      <CheckCircleIcon className="w-3 h-3 text-tire-operational" />
                    ) : (
                      <div className="w-3 h-3 border border-muted-foreground rounded-full" />
                    )}
                    <span>Una letra minúscula</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    {password && /[A-Z]/.test(password) ? (
                      <CheckCircleIcon className="w-3 h-3 text-tire-operational" />
                    ) : (
                      <div className="w-3 h-3 border border-muted-foreground rounded-full" />
                    )}
                    <span>Una letra mayúscula</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    {password && /\d/.test(password) ? (
                      <CheckCircleIcon className="w-3 h-3 text-tire-operational" />
                    ) : (
                      <div className="w-3 h-3 border border-muted-foreground rounded-full" />
                    )}
                    <span>Un número</span>
                  </div>
                </div>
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
                    Creando cuenta...
                  </>
                ) : (
                  'Crear Cuenta'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Enlaces adicionales */}
        <div className="text-center space-y-2">
          <p className="text-sm text-muted-foreground">
            ¿Ya tienes una cuenta?{' '}
            <Link 
              to="/login" 
              className="text-primary hover:underline font-medium"
            >
              Inicia sesión aquí
            </Link>
          </p>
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

export default Register;
