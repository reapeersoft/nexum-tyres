import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TruckIcon, AlertTriangleIcon, CheckCircleIcon, TimerIcon } from "lucide-react";
import { TireStatus } from "./TireStatus";
import { FleetMap } from "./FleetMap";

interface VehicleData {
  id: string;
  license: string;
  driver: string;
  location: { lat: number; lng: number };
  tires: {
    position: string;
    pressure: number;
    temperature: number;
    status: "operational" | "low-pressure" | "critical" | "spare";
  }[];
}

const mockVehicles: VehicleData[] = [
  {
    id: "1",
    license: "ABC-123",
    driver: "Juan Pérez",
    location: { lat: -34.6118, lng: -58.3960 },
    tires: [
      { position: "FL", pressure: 32, temperature: 45, status: "operational" },
      { position: "FR", pressure: 28, temperature: 48, status: "low-pressure" },
      { position: "RL", pressure: 25, temperature: 52, status: "critical" },
      { position: "RR", pressure: 31, temperature: 46, status: "operational" },
    ]
  },
  {
    id: "2", 
    license: "XYZ-789",
    driver: "María García",
    location: { lat: -34.6037, lng: -58.3816 },
    tires: [
      { position: "FL", pressure: 33, temperature: 44, status: "operational" },
      { position: "FR", pressure: 32, temperature: 45, status: "operational" },
      { position: "RL", pressure: 0, temperature: 25, status: "spare" },
      { position: "RR", pressure: 31, temperature: 47, status: "operational" },
    ]
  }
];

export const Dashboard = () => {
  const totalVehicles = mockVehicles.length;
  const criticalAlerts = mockVehicles.reduce((count, vehicle) => 
    count + vehicle.tires.filter(tire => tire.status === "critical").length, 0);
  const lowPressureAlerts = mockVehicles.reduce((count, vehicle) => 
    count + vehicle.tires.filter(tire => tire.status === "low-pressure").length, 0);
  const operationalTires = mockVehicles.reduce((count, vehicle) => 
    count + vehicle.tires.filter(tire => tire.status === "operational").length, 0);

  return (
    <div className="min-h-screen bg-gradient-dashboard p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">WHEELS</h1>
            <p className="text-muted-foreground">Control de Neumáticos en Tiempo Real</p>
          </div>
          <div className="flex items-center space-x-2">
            <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20">
              <TimerIcon className="w-3 h-3 mr-1" />
              En línea
            </Badge>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="bg-gradient-card border-border shadow-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Vehículos Activos
              </CardTitle>
              <TruckIcon className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">{totalVehicles}</div>
              <p className="text-xs text-muted-foreground">
                Total en flota
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-card border-border shadow-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Alertas Críticas
              </CardTitle>
              <AlertTriangleIcon className="h-4 w-4 text-tire-critical" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-tire-critical">{criticalAlerts}</div>
              <p className="text-xs text-muted-foreground">
                Requieren atención inmediata
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-card border-border shadow-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Presión Baja
              </CardTitle>
              <AlertTriangleIcon className="h-4 w-4 text-tire-low-pressure" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-tire-low-pressure">{lowPressureAlerts}</div>
              <p className="text-xs text-muted-foreground">
                Revisar pronto
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-card border-border shadow-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Operacionales
              </CardTitle>
              <CheckCircleIcon className="h-4 w-4 text-tire-operational" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-tire-operational">{operationalTires}</div>
              <p className="text-xs text-muted-foreground">
                Estado normal
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Map */}
          <div className="lg:col-span-2">
            <Card className="bg-gradient-card border-border shadow-card h-[400px]">
              <CardHeader>
                <CardTitle className="text-foreground">Ubicación de Flota</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <FleetMap vehicles={mockVehicles} />
              </CardContent>
            </Card>
          </div>

          {/* Vehicle List */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-foreground">Estado de Vehículos</h3>
            {mockVehicles.map((vehicle) => (
              <Card key={vehicle.id} className="bg-gradient-card border-border shadow-card">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm text-foreground">{vehicle.license}</CardTitle>
                    <Badge variant="outline" className="text-xs">
                      {vehicle.driver}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    {vehicle.tires.map((tire) => (
                      <TireStatus
                        key={tire.position}
                        position={tire.position}
                        pressure={tire.pressure}
                        temperature={tire.temperature}
                        status={tire.status}
                      />
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};