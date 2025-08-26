import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  UserIcon, 
  MailIcon, 
  PhoneIcon, 
  BuildingIcon,
  SaveIcon,
  LoaderIcon
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

// Schema para actualizar perfil
const updateProfileSchema = z.object({
  name: z
    .string()
    .min(1, 'El nombre es requerido')
    .min(2, 'El nombre debe tener al menos 2 caracteres'),
  email: z
    .string()
    .min(1, 'El email es requerido')
    .email('Formato de email inválido'),
  phone: z
    .string()
    .optional()
    .refine(
      (val) => !val || /^[+]?[\d\s\-\(\)]+$/.test(val),
      'Formato de teléfono inválido'
    ),
  company: z.string().optional(),
});

type UpdateProfileFormData = z.infer<typeof updateProfileSchema>;

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset
  } = useForm<UpdateProfileFormData>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      name: user?.name || '',
      email: user?.email || '',
      phone: '',
      company: ''
    }
  });

  const onSubmit = async (data: UpdateProfileFormData) => {
    try {
      // Simular delay de API
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Actualizar usuario
      updateUser({
        name: data.name,
        email: data.email
      });

      setIsEditing(false);
      toast.success('Perfil actualizado correctamente');
    } catch (error) {
      toast.error('Error al actualizar el perfil');
    }
  };

  const handleCancel = () => {
    reset({
      name: user?.name || '',
      email: user?.email || '',
      phone: '',
      company: ''
    });
    setIsEditing(false);
  };

  const getRoleBadge = (role: string) => {
    const config = {
      admin: { color: 'bg-tire-operational text-tire-operational-foreground', label: 'Administrador' },
      operator: { color: 'bg-tire-low-pressure text-tire-low-pressure-foreground', label: 'Operador' },
      viewer: { color: 'bg-secondary text-secondary-foreground', label: 'Visualizador' }
    };
    return config[role as keyof typeof config] || config.viewer;
  };

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Mi Perfil</h1>
        <p className="text-muted-foreground">Administra tu información personal</p>
      </div>

      {/* Información del Perfil */}
      <Card className="bg-gradient-card border-border shadow-card">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-foreground">Información Personal</CardTitle>
              <CardDescription>
                Actualiza tus datos de perfil y información de contacto
              </CardDescription>
            </div>
            {!isEditing && (
              <Button
                onClick={() => setIsEditing(true)}
                variant="outline"
                size="sm"
              >
                Editar
              </Button>
            )}
          </div>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {!isEditing ? (
            // Vista de solo lectura
            <div className="space-y-4">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center">
                  <UserIcon className="w-8 h-8 text-muted-foreground" />
                </div>
                <div>
                  <h3 className="text-lg font-medium text-foreground">{user?.name}</h3>
                  <p className="text-muted-foreground">{user?.email}</p>
                  <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium mt-1 ${getRoleBadge(user?.role || 'viewer').color}`}>
                    {getRoleBadge(user?.role || 'viewer').label}
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-border">
                <div>
                  <Label className="text-muted-foreground">Nombre</Label>
                  <p className="font-medium text-foreground">{user?.name || 'No especificado'}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Email</Label>
                  <p className="font-medium text-foreground">{user?.email || 'No especificado'}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Rol</Label>
                  <p className="font-medium text-foreground capitalize">{user?.role || 'viewer'}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">ID de Usuario</Label>
                  <p className="font-medium text-foreground text-xs">{user?.id || 'N/A'}</p>
                </div>
              </div>
            </div>
          ) : (
            // Formulario de edición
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

              {/* Botones */}
              <div className="flex space-x-2 pt-4">
                <Button 
                  type="submit" 
                  className="bg-gradient-primary hover:shadow-glow text-black font-semibold"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <LoaderIcon className="w-4 h-4 mr-2 animate-spin" />
                      Guardando...
                    </>
                  ) : (
                    <>
                      <SaveIcon className="w-4 h-4 mr-2" />
                      Guardar Cambios
                    </>
                  )}
                </Button>
                <Button 
                  type="button" 
                  variant="outline"
                  onClick={handleCancel}
                  disabled={isSubmitting}
                >
                  Cancelar
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Profile;
