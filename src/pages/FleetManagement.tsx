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
  SettingsIcon
} from "lucide-react";
import { useState } from "react";

interface Vehicle {
  id: string;
  license: string;
  brand: string;
  model: string;
  year: number;
  type: "truck" | "car" | "trailer";
  driver: string;
  status: "active" | "maintenance" | "inactive";
  lastMaintenance: string;
  nextMaintenance: string;
  mileage: number;
  sensors: number;
}

const mockVehicles: Vehicle[] = [
  {
    id: "1",
    license: "ABC-123",
    brand: "Mercedes-Benz",
    model: "Actros 2546",
    year: 2022,
    type: "truck",
    driver: "Juan Pérez",
    status: "active",
    lastMaintenance: "2024-01-15",
    nextMaintenance: "2024-04-15",
    mileage: 87500,
    sensors: 6
  },
  {
    id: "2",
    license: "XYZ-789",
    brand: "Volvo",
    model: "FH16",
    year: 2021,
    type: "truck",
    driver: "María García",
    status: "active",
    lastMaintenance: "2024-02-01",
    nextMaintenance: "2024-05-01",
    mileage: 102300,
    sensors: 6
  },
  {
    id: "3",
    license: "DEF-456",
    brand: "Ford",
    model: "F-350",
    year: 2023,
    type: "truck",
    driver: "Carlos López",
    status: "maintenance",
    lastMaintenance: "2024-02-20",
    nextMaintenance: "2024-05-20",
    mileage: 45600,
    sensors: 4
  }
];

const statusConfig = {
  active: { color: "bg-tire-operational text-tire-operational-foreground", label: "Activo" },
  maintenance: { color: "bg-tire-low-pressure text-tire-low-pressure-foreground", label: "Mantenimiento" },
  inactive: { color: "bg-tire-spare text-tire-spare-foreground", label: "Inactivo" }
};

const typeConfig = {
  truck: { icon: TruckIcon, label: "Camión" },
  car: { icon: TruckIcon, label: "Auto" },
  trailer: { icon: TruckIcon, label: "Remolque" }
};

const FleetManagement = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [vehicles] = useState(mockVehicles);

  const filteredVehicles = vehicles.filter(vehicle =>
    vehicle.license.toLowerCase().includes(searchTerm.toLowerCase()) ||
    vehicle.driver.toLowerCase().includes(searchTerm.toLowerCase()) ||
    vehicle.brand.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Gestión de Flota</h1>
          <p className="text-muted-foreground">Administra vehículos, conductores y sensores</p>
        </div>
        <Link to="/fleet/new">
          <Button className="bg-gradient-primary hover:shadow-glow">
            <PlusIcon className="w-4 h-4 mr-2" />
            Nuevo Vehículo
          </Button>
        </Link>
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
              {new Set(vehicles.map(v => v.driver)).size}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <Card className="bg-gradient-card border-border shadow-card">
        <CardContent className="p-6">
          <div className="flex items-center space-x-4">
            <div className="relative flex-1">
              <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Buscar por patente, conductor o marca..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Vehicles Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredVehicles.map((vehicle) => {
          const TypeIcon = typeConfig[vehicle.type].icon;
          return (
            <Card key={vehicle.id} className="bg-gradient-card border-border shadow-card hover:shadow-glow transition-smooth">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                      <TypeIcon className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-lg text-foreground">{vehicle.license}</CardTitle>
                      <p className="text-sm text-muted-foreground">{vehicle.brand} {vehicle.model}</p>
                    </div>
                  </div>
                  <Badge className={statusConfig[vehicle.status].color}>
                    {statusConfig[vehicle.status].label}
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
                    <p className="font-medium text-foreground">{typeConfig[vehicle.type].label}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Conductor</p>
                    <p className="font-medium text-foreground">{vehicle.driver}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Sensores</p>
                    <p className="font-medium text-foreground">{vehicle.sensors}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Kilometraje</p>
                    <p className="font-medium text-foreground">{vehicle.mileage.toLocaleString()} km</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Próximo service</p>
                    <p className="font-medium text-foreground">{vehicle.nextMaintenance}</p>
                  </div>
                </div>

                <div className="flex space-x-2 pt-4 border-t border-border">
                  <Link to={`/fleet/edit/${vehicle.id}`} className="flex-1">
                    <Button variant="outline" size="sm" className="w-full">
                      <EditIcon className="w-3 h-3 mr-2" />
                      Editar
                    </Button>
                  </Link>
                  <Button variant="outline" size="sm" className="text-tire-critical hover:text-tire-critical">
                    <TrashIcon className="w-3 h-3" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default FleetManagement;