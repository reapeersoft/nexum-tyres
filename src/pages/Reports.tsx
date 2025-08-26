import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { 
  CalendarIcon, 
  DownloadIcon, 
  TrendingUpIcon, 
  TrendingDownIcon,
  BarChart3Icon,
  FileTextIcon
} from "lucide-react";
import { useState } from "react";
import { format } from "date-fns";
import { es } from "date-fns/locale";

interface ReportData {
  vehicle: string;
  date: string;
  avgPressure: number;
  maxTemp: number;
  alerts: number;
  distance: number;
}

const mockReports: ReportData[] = [
  {
    vehicle: "ABC-123",
    date: "2024-02-20",
    avgPressure: 30.5,
    maxTemp: 52,
    alerts: 3,
    distance: 285
  },
  {
    vehicle: "XYZ-789",
    date: "2024-02-20",
    avgPressure: 31.2,
    maxTemp: 48,
    alerts: 1,
    distance: 420
  },
  {
    vehicle: "DEF-456",
    date: "2024-02-20",
    avgPressure: 29.8,
    maxTemp: 55,
    alerts: 5,
    distance: 180
  }
];

const Reports = () => {
  const [dateFrom, setDateFrom] = useState<Date>();
  const [dateTo, setDateTo] = useState<Date>();
  const [selectedVehicle, setSelectedVehicle] = useState<string>("all");

  const generateReport = () => {
    // Simulación de generación de reporte
    setTimeout(() => {
      const link = document.createElement('a');
      link.href = 'data:text/csv;charset=utf-8,Vehículo,Fecha,Presión Promedio,Temperatura Máxima,Alertas,Distancia\n' +
        mockReports.map(r => `${r.vehicle},${r.date},${r.avgPressure},${r.maxTemp},${r.alerts},${r.distance}`).join('\n');
      link.download = `reporte_neumaticos_${format(new Date(), 'yyyy-MM-dd')}.csv`;
      link.click();
    }, 500);
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Reportes y Análisis</h1>
          <p className="text-muted-foreground">Historial de parámetros y exportación de datos</p>
        </div>
        <Button onClick={generateReport} className="bg-gradient-primary hover:shadow-glow text-black">
          <DownloadIcon className="w-4 h-4 mr-2" />
          Exportar Excel
        </Button>
      </div>

      {/* Filtros */}
      <Card className="bg-gradient-card border-border shadow-card">
        <CardHeader>
          <CardTitle className="text-foreground">Filtros de Búsqueda</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Vehículo</label>
            <Select value={selectedVehicle} onValueChange={setSelectedVehicle}>
              <SelectTrigger>
                <SelectValue placeholder="Seleccionar vehículo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los vehículos</SelectItem>
                <SelectItem value="ABC-123">ABC-123</SelectItem>
                <SelectItem value="XYZ-789">XYZ-789</SelectItem>
                <SelectItem value="DEF-456">DEF-456</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Fecha Desde</label>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="w-full justify-start text-left font-normal">
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {dateFrom ? format(dateFrom, "PPP", { locale: es }) : "Seleccionar fecha"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={dateFrom}
                  onSelect={setDateFrom}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Fecha Hasta</label>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="w-full justify-start text-left font-normal">
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {dateTo ? format(dateTo, "PPP", { locale: es }) : "Seleccionar fecha"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={dateTo}
                  onSelect={setDateTo}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>

          <div className="flex items-end">
            <Button className="w-full bg-primary hover:bg-primary/90">
              <BarChart3Icon className="w-4 h-4 mr-2" />
              Generar Reporte
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Resumen Estadístico */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="bg-gradient-card border-border shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Presión Promedio
            </CardTitle>
            <TrendingUpIcon className="h-4 w-4 text-tire-operational" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">30.5 PSI</div>
            <p className="text-xs text-tire-operational">+2.1% vs mes anterior</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-card border-border shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Temperatura Máxima
            </CardTitle>
            <TrendingUpIcon className="h-4 w-4 text-tire-low-pressure" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">55°C</div>
            <p className="text-xs text-tire-low-pressure">+5.2% vs mes anterior</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-card border-border shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Alertas
            </CardTitle>
            <TrendingDownIcon className="h-4 w-4 text-tire-critical" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">47</div>
            <p className="text-xs text-tire-operational">-12.3% vs mes anterior</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-card border-border shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Distancia Total
            </CardTitle>
            <TrendingUpIcon className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">12,450 km</div>
            <p className="text-xs text-primary">+8.7% vs mes anterior</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabla de Reportes */}
      <Card className="bg-gradient-card border-border shadow-card">
        <CardHeader>
          <CardTitle className="flex items-center text-foreground">
            <FileTextIcon className="w-5 h-5 mr-2" />
            Historial de Reportes Diarios
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-3 text-muted-foreground">Vehículo</th>
                  <th className="text-left p-3 text-muted-foreground">Fecha</th>
                  <th className="text-left p-3 text-muted-foreground">Presión Prom.</th>
                  <th className="text-left p-3 text-muted-foreground">Temp. Máx.</th>
                  <th className="text-left p-3 text-muted-foreground">Alertas</th>
                  <th className="text-left p-3 text-muted-foreground">Distancia</th>
                  <th className="text-left p-3 text-muted-foreground">Estado</th>
                </tr>
              </thead>
              <tbody>
                {mockReports.map((report, index) => (
                  <tr key={index} className="border-b border-border/50 hover:bg-secondary/20">
                    <td className="p-3 font-medium text-foreground">{report.vehicle}</td>
                    <td className="p-3 text-muted-foreground">{report.date}</td>
                    <td className="p-3 text-foreground">{report.avgPressure} PSI</td>
                    <td className="p-3 text-foreground">{report.maxTemp}°C</td>
                    <td className="p-3">
                      <Badge 
                        className={
                          report.alerts === 0 ? "bg-tire-operational text-tire-operational-foreground" :
                          report.alerts <= 2 ? "bg-tire-low-pressure text-tire-low-pressure-foreground" :
                          "bg-tire-critical text-tire-critical-foreground"
                        }
                      >
                        {report.alerts}
                      </Badge>
                    </td>
                    <td className="p-3 text-foreground">{report.distance} km</td>
                    <td className="p-3">
                      <Badge variant="outline" className="text-xs">
                        Completado
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Reports;