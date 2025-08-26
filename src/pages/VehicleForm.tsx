import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeftIcon, SaveIcon, TruckIcon, RefreshCwIcon } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { databaseService } from "@/services/database";
import { Company } from "@/lib/models";

interface VehicleFormData {
  license: string;
  brand: string;
  model: string;
  year: string;
  type: string;
  companyId: string;
  driver: string;
  mileage: string;
  notes: string;
  sensors: string;
}

interface CompanyOption {
  id: string;
  name: string;
  businessName: string;
  country: string;
}

const VehicleForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  const isEdit = Boolean(id);
  
  // Verificar que la tabla de vehículos existe al cargar el componente
  useEffect(() => {
    const verifyVehiclesTable = async () => {
      try {
        // Verificar si existe la tabla ejecutando una consulta simple
        databaseService.debugQuery('SELECT COUNT(*) FROM vehicles WHERE 1=0');
        console.log('✅ Tabla vehicles verificada correctamente');
      } catch (error) {
        console.warn('⚠️ Tabla vehicles no existe, intentando crearla...');
        try {
          // Intentar recrear la tabla
          if (typeof (window as any).recreateVehiclesTable === 'function') {
            (window as any).recreateVehiclesTable();
            toast.success('Tabla de vehículos creada correctamente');
          } else {
            // Fallback: forzar reinicialización
            await databaseService.verifyAndCreateMissingTables();
            toast.success('Base de datos actualizada');
          }
        } catch (recreateError) {
          console.error('❌ Error recreando tabla vehicles:', recreateError);
          toast.error('Error en la base de datos. Recarga la página.');
        }
      }
    };
    
    if (currentUser) {
      verifyVehiclesTable();
    }
  }, [currentUser]);
  
  const [formData, setFormData] = useState<VehicleFormData>({
    license: "",
    brand: "",
    model: "",
    year: "",
    type: "",
    companyId: currentUser?.companyId || "",
    driver: "",
    mileage: "",
    notes: "",
    sensors: "4"
  });

  const [availableCompanies, setAvailableCompanies] = useState<CompanyOption[]>([]);
  
  // Cargar vehículo existente si estamos en modo edición
  useEffect(() => {
    if (isEdit && id && currentUser) {
      try {
        const vehicle = databaseService.getVehicleById(id);
        if (vehicle) {
          // Verificar permisos: solo puede editar vehículos de su empresa (excepto super admin)
          if (currentUser.role !== 'super_admin' && currentUser.companyId !== vehicle.companyId) {
            toast.error("No tienes permisos para editar este vehículo");
            navigate("/fleet");
            return;
          }

          // Cargar datos del vehículo en el formulario
          setFormData({
            license: vehicle.licensePlate || "",
            brand: vehicle.brand || "",
            model: vehicle.model || "",
            year: vehicle.year?.toString() || "",
            type: vehicle.type || "",
            companyId: vehicle.companyId || "",
            driver: vehicle.driverName || "",
            mileage: vehicle.odometer?.toString() || "0",
            notes: vehicle.notes || "",
            sensors: vehicle.sensorsCount?.toString() || "4"
          });

          console.log('📝 Vehicle loaded for editing:', vehicle);
        } else {
          toast.error("Vehículo no encontrado");
          navigate("/fleet");
        }
      } catch (error) {
        console.error('Error loading vehicle:', error);
        toast.error("Error al cargar vehículo");
        navigate("/fleet");
      }
    }
  }, [isEdit, id, currentUser, navigate]);
  
  // Cargar empresas disponibles según el rol del usuario
  useEffect(() => {
    if (!currentUser) return;
    
    try {
      if (currentUser.role === 'super_admin') {
        // Super admin puede ver todas las empresas activas
        const companies = databaseService.getCompanies().filter(c => c.status === 'active');
        setAvailableCompanies(companies.map(c => ({ 
          id: c.id, 
          name: c.name, 
          businessName: c.businessName,
          country: c.address.country
        })));
      } else if (currentUser.companyId) {
        // Otros roles solo pueden crear vehículos para su propia empresa
        const company = databaseService.getCompanyById(currentUser.companyId);
        if (company) {
          setAvailableCompanies([{ 
            id: company.id, 
            name: company.name, 
            businessName: company.businessName,
            country: company.address.country
          }]);
          // Solo establecer companyId si no estamos en modo edición
          if (!isEdit) {
            setFormData(prev => ({ ...prev, companyId: company.id }));
          }
        }
      }
    } catch (error) {
      console.error('Error loading companies:', error);
      toast.error('Error al cargar empresas');
    }
  }, [currentUser]);

  // Función para refrescar las empresas disponibles
  const refreshCompanies = () => {
    if (currentUser?.role === 'super_admin') {
      try {
        const companies = databaseService.getCompanies().filter(c => c.status === 'active');
        setAvailableCompanies(companies.map(c => ({ 
          id: c.id, 
          name: c.name, 
          businessName: c.businessName,
          country: c.address.country
        })));
        toast.success('Empresas actualizadas');
      } catch (error) {
        console.error('Error refreshing companies:', error);
        toast.error('Error al actualizar empresas');
      }
    }
  };

  const handleInputChange = (field: keyof VehicleFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validaciones básicas
    if (!formData.license || !formData.brand || !formData.model || !formData.driver) {
      toast.error("Por favor completa todos los campos requeridos");
      return;
    }

    // Validar que se haya seleccionado una empresa
    if (!formData.companyId) {
      toast.error("Por favor selecciona una empresa para el vehículo");
      return;
    }

    // Validar que el usuario tenga permisos para asignar a la empresa seleccionada
    if (currentUser?.role !== 'super_admin' && currentUser?.companyId !== formData.companyId) {
      toast.error("No tienes permisos para crear vehículos en esta empresa");
      return;
    }

    // Verificar que la empresa seleccionada existe
    const selectedCompany = availableCompanies.find(c => c.id === formData.companyId);
    if (!selectedCompany) {
      toast.error("La empresa seleccionada no es válida");
      return;
    }

    try {
      if (isEdit) {
        // Actualizar vehículo existente
        const updatedVehicle = databaseService.updateVehicle(id!, {
          licensePlate: formData.license,
          brand: formData.brand,
          model: formData.model,
          year: parseInt(formData.year) || new Date().getFullYear(),
          type: formData.type,
          driverName: formData.driver,
          odometer: parseInt(formData.mileage) || 0,
          sensorsCount: parseInt(formData.sensors) || 4,
          notes: formData.notes
        });

        console.log('✅ Vehicle updated:', updatedVehicle);
        toast.success(`Vehículo ${formData.license} actualizado en ${selectedCompany.name}`);
        
      } else {
        // Crear nuevo vehículo
        const newVehicle = databaseService.createVehicle({
          companyId: formData.companyId,
          licensePlate: formData.license,
          brand: formData.brand,
          model: formData.model,
          year: parseInt(formData.year) || new Date().getFullYear(),
          type: formData.type,
          driverName: formData.driver,
          odometer: parseInt(formData.mileage) || 0,
          sensorsCount: parseInt(formData.sensors) || 4,
          notes: formData.notes,
          createdBy: currentUser?.id || 'unknown'
        });

        console.log('✅ New vehicle created:', newVehicle);
        toast.success(`Vehículo ${formData.license} registrado en ${selectedCompany.name}`);
      }

      // Redirigir a la gestión de flota después del guardado exitoso
      navigate("/fleet");
      
    } catch (error) {
      console.error('❌ Error saving vehicle:', error);
      const errorMessage = (error as Error).message || 'Error desconocido';
      
      if (errorMessage.includes('UNIQUE constraint failed')) {
        toast.error('Ya existe un vehículo con esa patente en esta empresa');
      } else {
        toast.error(`Error al ${isEdit ? 'actualizar' : 'registrar'} vehículo: ${errorMessage}`);
      }
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate("/fleet")}
          >
            <ArrowLeftIcon className="w-4 h-4 mr-2" />
            Volver
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              {isEdit ? "Editar Vehículo" : "Nuevo Vehículo"}
            </h1>
            <p className="text-muted-foreground">
              {isEdit ? "Modifica la información del vehículo" : "Registra un nuevo vehículo en la flota"}
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Información Básica */}
        <Card className="bg-gradient-card border-border shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center text-foreground">
              <TruckIcon className="w-5 h-5 mr-2" />
              Información del Vehículo
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="license" className="text-foreground">
                Patente *
              </Label>
              <Input
                id="license"
                placeholder="ABC-123"
                value={formData.license}
                onChange={(e) => handleInputChange("license", e.target.value)}
                className="uppercase"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="type" className="text-foreground">
                Tipo de Vehículo *
              </Label>
              <Select value={formData.type} onValueChange={(value) => handleInputChange("type", value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecciona el tipo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="truck">Camión</SelectItem>
                  <SelectItem value="car">Automóvil</SelectItem>
                  <SelectItem value="trailer">Remolque</SelectItem>
                  <SelectItem value="bus">Bus</SelectItem>
                  <SelectItem value="van">Van</SelectItem>
                  <SelectItem value="pickup">Pickup</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Selector de Empresa */}
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Label htmlFor="company" className="text-foreground">
                  Empresa *
                </Label>
                {currentUser?.role === 'super_admin' && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={refreshCompanies}
                    className="h-6 w-6 p-0"
                  >
                    <RefreshCwIcon className="w-3 h-3" />
                  </Button>
                )}
              </div>
              <Select 
                value={formData.companyId} 
                onValueChange={(value) => handleInputChange("companyId", value)}
                disabled={currentUser?.role !== 'super_admin'}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar empresa" />
                </SelectTrigger>
                <SelectContent>
                  {availableCompanies.map((company) => (
                    <SelectItem key={company.id} value={company.id}>
                      <div className="flex flex-col">
                        <span className="font-medium">{company.name}</span>
                        <span className="text-xs text-muted-foreground">
                          {company.businessName} • {company.country}
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {currentUser?.role !== 'super_admin' && (
                <p className="text-xs text-muted-foreground">
                  Solo puedes crear vehículos para tu empresa asignada
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="brand" className="text-foreground">
                Marca *
              </Label>
              <Input
                id="brand"
                placeholder="Mercedes-Benz"
                value={formData.brand}
                onChange={(e) => handleInputChange("brand", e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="model" className="text-foreground">
                Modelo *
              </Label>
              <Input
                id="model"
                placeholder="Actros 2546"
                value={formData.model}
                onChange={(e) => handleInputChange("model", e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="year" className="text-foreground">
                Año
              </Label>
              <Input
                id="year"
                type="number"
                placeholder="2024"
                value={formData.year}
                onChange={(e) => handleInputChange("year", e.target.value)}
                min="1990"
                max="2030"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="mileage" className="text-foreground">
                Kilometraje
              </Label>
              <Input
                id="mileage"
                type="number"
                placeholder="50000"
                value={formData.mileage}
                onChange={(e) => handleInputChange("mileage", e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Conductor y Sensores */}
        <Card className="bg-gradient-card border-border shadow-card">
          <CardHeader>
            <CardTitle className="text-foreground">Asignación y Configuración</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="driver" className="text-foreground">
                Conductor Asignado *
              </Label>
              <Input
                id="driver"
                placeholder="Nombre del conductor"
                value={formData.driver}
                onChange={(e) => handleInputChange("driver", e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="sensors" className="text-foreground">
                Número de Sensores
              </Label>
              <Select value={formData.sensors} onValueChange={(value) => handleInputChange("sensors", value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Cantidad de sensores" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="2">2 sensores (Automóvil)</SelectItem>
                  <SelectItem value="4">4 sensores (Pickup)</SelectItem>
                  <SelectItem value="6">6 sensores (Camión simple)</SelectItem>
                  <SelectItem value="10">10 sensores (Camión con acoplado)</SelectItem>
                  <SelectItem value="18">18 sensores (Camión articulado)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="md:col-span-2 space-y-2">
              <Label htmlFor="notes" className="text-foreground">
                Notas Adicionales
              </Label>
              <Textarea
                id="notes"
                placeholder="Información adicional sobre el vehículo..."
                value={formData.notes}
                onChange={(e) => handleInputChange("notes", e.target.value)}
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        {/* Acciones */}
        <div className="flex items-center justify-end space-x-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate("/fleet")}
          >
            Cancelar
          </Button>
          <Button type="submit" className="bg-gradient-primary hover:shadow-glow text-black">
            <SaveIcon className="w-4 h-4 mr-2" />
            {isEdit ? "Actualizar Vehículo" : "Registrar Vehículo"}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default VehicleForm;