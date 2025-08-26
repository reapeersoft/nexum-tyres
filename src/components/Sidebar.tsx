import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { 
  LayoutDashboardIcon, 
  TruckIcon, 
  BarChart3Icon, 
  SettingsIcon,
  PlusIcon,
  UserIcon,
  LogOutIcon,
  CrownIcon,
  UsersIcon,
  BuildingIcon,
  ShieldIcon
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const getNavigation = (user: any) => {
  const baseNavigation = [
    {
      name: "Dashboard",
      href: "/",
      icon: LayoutDashboardIcon,
      permission: 'canViewFleet'
    },
    {
      name: "Gestión de Flota",
      href: "/fleet",
      icon: TruckIcon,
      permission: 'canViewFleet'
    },
    {
      name: "Reportes",
      href: "/reports", 
      icon: BarChart3Icon,
      permission: 'canViewReports'
    }
  ];

  const adminNavigation = [];

  // Agregar navegación administrativa según permisos
  if (user?.permissions?.canManageUsers) {
    adminNavigation.push({
      name: "Gestión de Usuarios",
      href: "/users",
      icon: UsersIcon,
      permission: 'canManageUsers'
    });
  }

  // Solo super admin puede gestionar empresas
  if (user?.role === 'super_admin') {
    adminNavigation.push({
      name: "Gestión de Empresas",
      href: "/companies",
      icon: BuildingIcon,
      permission: 'canCreateCompanies'
    });
    // Prueba de base de datos (solo para desarrollo)
    adminNavigation.push({
      name: "Prueba de DB",
      href: "/database-test",
      icon: SettingsIcon,
      permission: null
    });
  }

  // Configuración siempre al final
  const settingsNavigation = [
    {
      name: "Configuración",
      href: "/settings",
      icon: SettingsIcon,
      permission: null // Todos pueden acceder a configuración básica
    }
  ];

  return [...baseNavigation, ...adminNavigation, ...settingsNavigation].filter(item => 
    !item.permission || user?.permissions?.[item.permission]
  );
};

export const Sidebar = () => {
  const location = useLocation();
  const { user, currentCompany, logout } = useAuth();
  
  const navigation = getNavigation(user);

  const getRoleBadge = () => {
    if (!user) return null;
    
    const roleConfig = {
      super_admin: { label: 'Super Admin', color: 'bg-red-500' },
      company_admin: { label: 'Admin', color: 'bg-green-600 text-white' },
      operator: { label: 'Operador', color: 'bg-green-600 text-white' },
      viewer: { label: 'Visualizador', color: 'bg-gray-500' }
    };

    const config = roleConfig[user.role as keyof typeof roleConfig];
    if (!config) return null;

    return (
      <Badge className={`text-xs ${config.color} text-white`}>
        {config.label}
      </Badge>
    );
  };

  const getCompanyInfo = () => {
    if (user?.role === 'super_admin') {
      return currentCompany ? (
        <div className="text-xs text-muted-foreground truncate">
          Viendo: {currentCompany.name}
        </div>
      ) : (
        <div className="text-xs text-muted-foreground">
          Admin Global
        </div>
      );
    }
    
    return currentCompany ? (
      <div className="text-xs text-muted-foreground truncate">
        {currentCompany.name}
      </div>
    ) : null;
  };

  const handleLogout = () => {
    logout();
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'super_admin':
        return <CrownIcon className="w-3 h-3" />;
      case 'company_admin':
        return <ShieldIcon className="w-3 h-3" />;
      case 'operator':
        return <UserIcon className="w-3 h-3" />;
      default:
        return <UserIcon className="w-3 h-3" />;
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'super_admin':
        return 'bg-red-500 text-white';
      case 'company_admin':
        return 'bg-green-600 text-white';
      case 'operator':
        return 'bg-green-600 text-white';
      default:
        return 'bg-secondary text-secondary-foreground';
    }
  };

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
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="w-full p-0 h-auto justify-start hover:bg-secondary/50">
                <div className="flex items-center w-full">
                  <div className="w-8 h-8 bg-secondary rounded-full flex items-center justify-center mr-3">
                    {getRoleIcon(user?.role || 'viewer')}
                  </div>
                  <div className="flex-1 text-left">
                    <p className="text-sm font-medium text-foreground">{user?.name || 'Usuario'}</p>
                    <div className="flex flex-col space-y-1">
                      <p className="text-xs text-muted-foreground">{user?.email || 'email@wheels.com'}</p>
                      <div className="flex items-center space-x-2">
                        {getRoleBadge()}
                        {getCompanyInfo()}
                      </div>
                    </div>
                  </div>
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="start">
              <DropdownMenuItem asChild>
                <Link to="/profile" className="flex items-center w-full">
                  <UserIcon className="mr-2 h-4 w-4" />
                  <span>Mi Perfil</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to="/settings" className="flex items-center w-full">
                  <SettingsIcon className="mr-2 h-4 w-4" />
                  <span>Configuración</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout} className="text-tire-critical">
                <LogOutIcon className="mr-2 h-4 w-4" />
                <span>Cerrar Sesión</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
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