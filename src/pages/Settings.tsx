import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { 
  SettingsIcon, 
  BellIcon, 
  ShieldIcon, 
  DatabaseIcon,
  SaveIcon,
  UserIcon,
  MailIcon,
  PhoneIcon
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const Settings = () => {
  const [settings, setSettings] = useState({
    // Alertas
    lowPressureThreshold: "28",
    criticalPressureThreshold: "25",
    highTempThreshold: "60",
    emailAlerts: true,
    smsAlerts: false,
    pushNotifications: true,
    
    // Usuario
    userName: "Administrador",
    userEmail: "admin@wheels.com",
    userPhone: "+54 11 1234-5678",
    
    // Sistema
    apiEndpoint: "https://api.wheels.com/v1",
    updateInterval: "30",
    dataRetention: "90",
    
    // Notas
    companyNotes: "Sistema WHEELS - Control de neumáticos para flota comercial"
  });

  const handleSave = () => {
    setTimeout(() => {
      toast.success("Configuración guardada correctamente");
    }, 500);
  };

  const updateSetting = (key: string, value: string | boolean) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Configuración</h1>
          <p className="text-muted-foreground">Administra umbrales, alertas y configuración del sistema</p>
        </div>
        <Button onClick={handleSave} className="bg-gradient-primary hover:shadow-glow text-black">
          <SaveIcon className="w-4 h-4 mr-2" />
          Guardar Cambios
        </Button>
      </div>

      {/* Configuración de Alertas */}
      <Card className="bg-gradient-card border-border shadow-card">
        <CardHeader>
          <CardTitle className="flex items-center text-foreground">
            <BellIcon className="w-5 h-5 mr-2" />
            Configuración de Alertas
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <Label htmlFor="lowPressure" className="text-foreground">
                Umbral Presión Baja (PSI)
              </Label>
              <Input
                id="lowPressure"
                type="number"
                value={settings.lowPressureThreshold}
                onChange={(e) => updateSetting("lowPressureThreshold", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="criticalPressure" className="text-foreground">
                Umbral Presión Crítica (PSI)
              </Label>
              <Input
                id="criticalPressure"
                type="number"
                value={settings.criticalPressureThreshold}
                onChange={(e) => updateSetting("criticalPressureThreshold", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="highTemp" className="text-foreground">
                Umbral Temperatura Alta (°C)
              </Label>
              <Input
                id="highTemp"
                type="number"
                value={settings.highTempThreshold}
                onChange={(e) => updateSetting("highTempThreshold", e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-4 pt-4 border-t border-border">
            <h4 className="font-medium text-foreground">Tipos de Notificación</h4>
            
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-foreground">Alertas por Email</Label>
                <p className="text-sm text-muted-foreground">Recibir notificaciones por correo electrónico</p>
              </div>
              <Switch
                checked={settings.emailAlerts}
                onCheckedChange={(checked) => updateSetting("emailAlerts", checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label className="text-foreground">Alertas por SMS</Label>
                <p className="text-sm text-muted-foreground">Recibir notificaciones por mensaje de texto</p>
              </div>
              <Switch
                checked={settings.smsAlerts}
                onCheckedChange={(checked) => updateSetting("smsAlerts", checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label className="text-foreground">Notificaciones Push</Label>
                <p className="text-sm text-muted-foreground">Notificaciones en tiempo real en la aplicación</p>
              </div>
              <Switch
                checked={settings.pushNotifications}
                onCheckedChange={(checked) => updateSetting("pushNotifications", checked)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Información del Usuario */}
      <Card className="bg-gradient-card border-border shadow-card">
        <CardHeader>
          <CardTitle className="flex items-center text-foreground">
            <UserIcon className="w-5 h-5 mr-2" />
            Información del Usuario
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="userName" className="text-foreground">
              Nombre Completo
            </Label>
            <Input
              id="userName"
              value={settings.userName}
              onChange={(e) => updateSetting("userName", e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="userEmail" className="text-foreground">
              Correo Electrónico
            </Label>
            <div className="relative">
              <MailIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                id="userEmail"
                type="email"
                className="pl-10"
                value={settings.userEmail}
                onChange={(e) => updateSetting("userEmail", e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="userPhone" className="text-foreground">
              Teléfono
            </Label>
            <div className="relative">
              <PhoneIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                id="userPhone"
                type="tel"
                className="pl-10"
                value={settings.userPhone}
                onChange={(e) => updateSetting("userPhone", e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Configuración del Sistema */}
      <Card className="bg-gradient-card border-border shadow-card">
        <CardHeader>
          <CardTitle className="flex items-center text-foreground">
            <DatabaseIcon className="w-5 h-5 mr-2" />
            Configuración del Sistema
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="apiEndpoint" className="text-foreground">
              API Endpoint
            </Label>
            <Input
              id="apiEndpoint"
              value={settings.apiEndpoint}
              onChange={(e) => updateSetting("apiEndpoint", e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="updateInterval" className="text-foreground">
              Intervalo de Actualización (segundos)
            </Label>
            <Input
              id="updateInterval"
              type="number"
              value={settings.updateInterval}
              onChange={(e) => updateSetting("updateInterval", e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="dataRetention" className="text-foreground">
              Retención de Datos (días)
            </Label>
            <Input
              id="dataRetention"
              type="number"
              value={settings.dataRetention}
              onChange={(e) => updateSetting("dataRetention", e.target.value)}
            />
          </div>

          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="companyNotes" className="text-foreground">
              Notas de la Empresa
            </Label>
            <Textarea
              id="companyNotes"
              rows={3}
              value={settings.companyNotes}
              onChange={(e) => updateSetting("companyNotes", e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Información del Sistema */}
      <Card className="bg-gradient-card border-border shadow-card">
        <CardHeader>
          <CardTitle className="flex items-center text-foreground">
            <ShieldIcon className="w-5 h-5 mr-2" />
            Información del Sistema
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <p className="text-sm text-muted-foreground">Versión del Sistema</p>
            <p className="font-medium text-foreground">WHEELS v1.0.0</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Última Actualización</p>
            <p className="font-medium text-foreground">2024-02-20 15:30</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Estado del Servicio</p>
            <p className="font-medium text-tire-operational">En línea</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Settings;