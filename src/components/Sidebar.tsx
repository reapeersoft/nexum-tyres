import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { 
  LayoutDashboardIcon, 
  TruckIcon, 
  BarChart3Icon, 
  SettingsIcon,
  PlusIcon,
  UserIcon
} from "lucide-react";

const navigation = [
  {
    name: "Dashboard",
    href: "/",
    icon: LayoutDashboardIcon,
  },
  {
    name: "Gestión de Flota",
    href: "/fleet",
    icon: TruckIcon,
  },
  {
    name: "Reportes",
    href: "/reports", 
    icon: BarChart3Icon,
  },
  {
    name: "Configuración",
    href: "/settings",
    icon: SettingsIcon,
  },
];

export const Sidebar = () => {
  const location = useLocation();

  return (
    <div className="fixed inset-y-0 left-0 w-64 bg-card border-r border-border shadow-card">
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="flex items-center px-6 py-4 border-b border-border">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-gradient-primary rounded-lg flex items-center justify-center mr-3">
              <TruckIcon className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-foreground">WHEELS</h1>
              <p className="text-xs text-muted-foreground">Control de Neumáticos</p>
            </div>
          </div>
        </div>

        {/* User Info */}
        <div className="px-6 py-4 border-b border-border">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-secondary rounded-full flex items-center justify-center mr-3">
              <UserIcon className="w-4 h-4 text-muted-foreground" />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">Administrador</p>
              <p className="text-xs text-muted-foreground">admin@wheels.com</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-4 space-y-2">
          {navigation.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <Link
                key={item.name}
                to={item.href}
                className={cn(
                  "flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-smooth",
                  isActive
                    ? "bg-primary text-primary-foreground shadow-glow"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                )}
              >
                <item.icon className="mr-3 h-4 w-4" />
                {item.name}
              </Link>
            );
          })}
          
          {/* Quick Add Vehicle */}
          <div className="pt-4 border-t border-border">
            <Link
              to="/fleet/new"
              className="flex items-center px-3 py-2 text-sm font-medium rounded-lg text-primary hover:bg-primary/10 transition-smooth border border-primary/20"
            >
              <PlusIcon className="mr-3 h-4 w-4" />
              Agregar Vehículo
            </Link>
          </div>
        </nav>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-border">
          <p className="text-xs text-muted-foreground">
            WHEELS v1.0 © 2024
          </p>
        </div>
      </div>
    </div>
  );
};