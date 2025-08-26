import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  PlusIcon, 
  SearchIcon, 
  EditIcon, 
  TrashIcon,
  TruckIcon,
  UserIcon,
  CalendarIcon,
  SettingsIcon,
  RefreshCwIcon
} from "lucide-react";
import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { databaseService } from "@/services/database";
import { toast } from "sonner";

interface Vehicle {
  id: string;
  licensePlate: string;
  brand: string;
  model: string;
  year: number;
  type: string;
  driverName?: string;
  status: string;
  odometer: number;
  sensorsCount: number;
  notes?: string;
  companyId: string;
  companyName?: string;
  createdAt: Date;
  updatedAt: Date;
}

const statusConfig = {
  active: { color: "bg-tire-operational text-tire-operational-foreground", label: "Activo" },
  maintenance: { color: "bg-tire-low-pressure text-tire-low-pressure-foreground", label: "Mantenimiento" },
  inactive: { color: "bg-tire-spare text-tire-spare-foreground", label: "Inactivo" }
};

const typeConfig = {
  truck: { icon: TruckIcon, label: "Camión" },
  car: { icon: TruckIcon, label: "Auto" },
  van: { icon: TruckIcon, label: "Furgoneta" },
  trailer: { icon: TruckIcon, label: "Remolque" },
  bus: { icon: TruckIcon, label: "Bus" }
};

const FleetManagement = () => {
  const { user: currentUser } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);

  // Cargar vehículos según el rol del usuario
  const loadVehicles = async () => {
    if (!currentUser) return;
    
    setLoading(true);
    try {
      let vehiclesList: Vehicle[] = [];
      
      if (currentUser.role === 'super_admin') {
        // Super admin puede ver todos los vehículos
        vehiclesList = databaseService.getAllVehicles();
      } else if (currentUser.companyId) {
        // Otros roles solo ven vehículos de su empresa
        vehiclesList = databaseService.getVehiclesByCompany(currentUser.companyId);
      }
      
      setVehicles(vehiclesList);
      console.log('🚛 Vehicles loaded:', vehiclesList);
      
    } catch (error) {
      console.error('Error loading vehicles:', error);
      toast.error('Error al cargar vehículos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVehicles();
  }, [currentUser]);

  // Eliminar vehículo
  const handleDeleteVehicle = async (vehicleId: string, licensePlate: string) => {
    if (!confirm(`¿Estás seguro de que deseas eliminar el vehículo ${licensePlate}?`)) {
      return;
    }

    try {
      const success = databaseService.deleteVehicle(vehicleId);
      if (success) {
        toast.success(`Vehículo ${licensePlate} eliminado correctamente`);
        loadVehicles(); // Recargar la lista
      } else {
        toast.error('Error al eliminar vehículo');
      }
    } catch (error) {
      console.error('Error deleting vehicle:', error);
      toast.error('Error al eliminar vehículo');
    }
  };

  const filteredVehicles = vehicles.filter(vehicle =>
    vehicle.licensePlate.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (vehicle.driverName && vehicle.driverName.toLowerCase().includes(searchTerm.toLowerCase())) ||
    vehicle.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (vehicle.companyName && vehicle.companyName.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-2">Cargando vehículos...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Gestión de Flota</h1>
          <p className="text-muted-foreground">Administra vehículos, conductores y sensores</p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            onClick={loadVehicles}
            disabled={loading}
          >
            <RefreshCwIcon className="w-4 h-4 mr-2" />
            Actualizar
          </Button>
          <Link to="/fleet/new">
            <Button className="bg-gradient-primary hover:shadow-glow text-black">
              <PlusIcon className="w-4 h-4 mr-2" />
              Nuevo Vehículo
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="bg-gradient-card border-border shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Vehículos
            </CardTitle>
            <TruckIcon className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{vehicles.length}</div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-card border-border shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Activos
            </CardTitle>
            <TruckIcon className="h-4 w-4 text-tire-operational" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-tire-operational">
              {vehicles.filter(v => v.status === "active").length}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-card border-border shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              En Mantenimiento
            </CardTitle>
            <SettingsIcon className="h-4 w-4 text-tire-low-pressure" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-tire-low-pressure">
              {vehicles.filter(v => v.status === "maintenance").length}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-card border-border shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Conductores
            </CardTitle>
            <UserIcon className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {new Set(vehicles.map(v => v.driverName).filter(Boolean)).size}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <Card className="bg-gradient-card border-border shadow-card">
        <CardContent className="p-6">
          <div className="relative">
            <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por patente, conductor, marca o empresa..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Vehicle Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredVehicles.map((vehicle) => {
          const TypeIcon = typeConfig[vehicle.type as keyof typeof typeConfig]?.icon || TruckIcon;
          const typeLabel = typeConfig[vehicle.type as keyof typeof typeConfig]?.label || vehicle.type;
          const statusInfo = statusConfig[vehicle.status as keyof typeof statusConfig] || statusConfig.active;
          
          return (
            <Card key={vehicle.id} className="bg-gradient-card border-border shadow-card hover:shadow-glow transition-smooth">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                      <TypeIcon className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-lg text-foreground">{vehicle.licensePlate}</CardTitle>
                      <p className="text-sm text-muted-foreground">{vehicle.brand} {vehicle.model}</p>
                      {vehicle.companyName && currentUser?.role === 'super_admin' && (
                        <p className="text-xs text-blue-600">{vehicle.companyName}</p>
                      )}
                    </div>
                  </div>
                  <Badge className={statusInfo.color}>
                    {statusInfo.label}
                  </Badge>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Año</p>
                    <p className="font-medium text-foreground">{vehicle.year}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Tipo</p>
                    <p className="font-medium text-foreground">{typeLabel}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Conductor</p>
                    <p className="font-medium text-foreground">{vehicle.driverName || 'Sin asignar'}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Sensores</p>
                    <p className="font-medium text-foreground">{vehicle.sensorsCount}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Kilometraje</p>
                    <p className="font-medium text-foreground">{vehicle.odometer.toLocaleString()} km</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Creado</p>
                    <p className="font-medium text-foreground">{vehicle.createdAt.toLocaleDateString()}</p>
                  </div>
                </div>

                {vehicle.notes && (
                  <div className="pt-2 border-t border-border">
                    <p className="text-sm text-muted-foreground">Notas</p>
                    <p className="text-sm text-foreground">{vehicle.notes}</p>
                  </div>
                )}

                <div className="flex space-x-2 pt-4 border-t border-border">
                  <Link to={`/fleet/edit/${vehicle.id}`} className="flex-1">
                    <Button variant="outline" size="sm" className="w-full">
                      <EditIcon className="w-3 h-3 mr-2" />
                      Editar
                    </Button>
                  </Link>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="text-tire-critical hover:text-tire-critical"
                    onClick={() => handleDeleteVehicle(vehicle.id, vehicle.licensePlate)}
                  >
                    <TrashIcon className="w-3 h-3" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {filteredVehicles.length === 0 && !loading && (
        <div className="text-center py-12">
          <TruckIcon className="mx-auto h-12 w-12 text-muted-foreground" />
          <h3 className="mt-2 text-sm font-semibold text-foreground">No hay vehículos</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {searchTerm ? 'No se encontraron vehículos que coincidan con tu búsqueda.' : 'Comienza agregando un vehículo a la flota.'}
          </p>
          {!searchTerm && (
            <div className="mt-6">
              <Link to="/fleet/new">
                <Button className="bg-gradient-primary hover:shadow-glow text-black">
                  <PlusIcon className="w-4 h-4 mr-2" />
                  Agregar Vehículo
                </Button>
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default FleetManagement;
