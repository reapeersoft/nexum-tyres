import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeftIcon, SaveIcon, TruckIcon } from "lucide-react";
import { toast } from "sonner";

interface VehicleFormData {
  license: string;
  brand: string;
  model: string;
  year: string;
  type: string;
  driver: string;
  mileage: string;
  notes: string;
  sensors: string;
}

const VehicleForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  
  const [formData, setFormData] = useState<VehicleFormData>({
    license: isEdit ? "ABC-123" : "",
    brand: isEdit ? "Mercedes-Benz" : "",
    model: isEdit ? "Actros 2546" : "",
    year: isEdit ? "2022" : "",
    type: isEdit ? "truck" : "",
    driver: isEdit ? "Juan Pérez" : "",
    mileage: isEdit ? "87500" : "",
    notes: isEdit ? "Vehículo en excelente estado" : "",
    sensors: isEdit ? "6" : "4"
  });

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

    // Simular guardado
    setTimeout(() => {
      toast.success(isEdit ? "Vehículo actualizado correctamente" : "Vehículo registrado exitosamente");
      navigate("/fleet");
    }, 500);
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
                </SelectContent>
              </Select>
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
          <Button type="submit" className="bg-gradient-primary hover:shadow-glow">
            <SaveIcon className="w-4 h-4 mr-2" />
            {isEdit ? "Actualizar Vehículo" : "Registrar Vehículo"}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default VehicleForm;