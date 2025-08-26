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
  LoaderIcon,
  MailIcon,
  CheckCircleIcon,
  ArrowLeftIcon
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { forgotPasswordSchema, type ForgotPasswordFormData } from '@/lib/validations/auth';
import { toast } from 'sonner';

const ForgotPassword = () => {
  const { isAuthenticated } = useAuth();
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [emailSent, setEmailSent] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: ''
    }
  });

  // Redirigir si ya está autenticado (después de todos los hooks)
  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const onSubmit = async (data: ForgotPasswordFormData) => {
    // Simular envío de email
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    setEmailSent(data.email);
    setIsSubmitted(true);
    toast.success('Se han enviado las instrucciones a tu email');
  };

  if (isSubmitted) {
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

          {/* Confirmación */}
          <Card className="bg-gradient-card border-border shadow-card">
            <CardContent className="flex flex-col items-center justify-center p-8 space-y-4">
              <div className="w-16 h-16 bg-tire-operational/20 rounded-2xl flex items-center justify-center">
                <CheckCircleIcon className="w-8 h-8 text-tire-operational" />
              </div>
              <div className="text-center space-y-2">
                <h2 className="text-xl font-bold text-foreground">Email Enviado</h2>
                <p className="text-muted-foreground">
                  Se han enviado las instrucciones para restablecer tu contraseña a:
                </p>
                <p className="font-medium text-foreground">{emailSent}</p>
                <p className="text-sm text-muted-foreground">
                  Revisa tu bandeja de entrada y la carpeta de spam.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Enlaces */}
          <div className="text-center space-y-2">
            <Link 
              to="/login"
              className="inline-flex items-center text-sm text-primary hover:underline"
            >
              <ArrowLeftIcon className="w-4 h-4 mr-1" />
              Volver al login
            </Link>
          </div>
        </div>
      </div>
    );
  }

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

        {/* Formulario */}
        <Card className="bg-gradient-card border-border shadow-card">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl text-center text-foreground">
              Recuperar Contraseña
            </CardTitle>
            <CardDescription className="text-center text-muted-foreground">
              Ingresa tu email y te enviaremos las instrucciones para restablecer tu contraseña
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-4">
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
                    placeholder="admin@wheels.com"
                    className="pl-10"
                    {...register('email')}
                  />
                </div>
                {errors.email && (
                  <p className="text-sm text-tire-critical">{errors.email.message}</p>
                )}
              </div>

              {/* Botón de Submit */}
              <Button 
                type="submit" 
                className="w-full bg-gradient-primary hover:shadow-glow transition-smooth text-black font-semibold"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <LoaderIcon className="w-4 h-4 mr-2 animate-spin" />
                    Enviando...
                  </>
                ) : (
                  'Enviar Instrucciones'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Enlaces adicionales */}
        <div className="text-center space-y-2">
          <p className="text-sm text-muted-foreground">
            ¿Recordaste tu contraseña?{' '}
            <Link 
              to="/login" 
              className="text-primary hover:underline font-medium"
            >
              Volver al login
            </Link>
          </p>
          <p className="text-sm text-muted-foreground">
            ¿No tienes una cuenta?{' '}
            <Link 
              to="/register" 
              className="text-primary hover:underline font-medium"
            >
              Regístrate aquí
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

export default ForgotPassword;
