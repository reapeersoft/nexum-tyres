import { useState, useEffect } from 'react';
import { Plus, Search, Building, Globe, CreditCard, Users, Settings, MoreVertical, Edit2, Trash2, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useAuth } from '@/contexts/AuthContext';
import { Company, CompanyStatus, SubscriptionPlan, isCompanyActive } from '@/lib/models';
import { toast } from 'sonner';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { databaseService } from '@/services/database';

// Regiones de Chile
const REGIONES_CHILE = [
  'Arica y Parinacota',
  'Tarapacá',
  'Antofagasta',
  'Atacama',
  'Coquimbo',
  'Valparaíso',
  'Metropolitana de Santiago',
  'Libertador General Bernardo O\'Higgins',
  'Maule',
  'Ñuble',
  'Biobío',
  'La Araucanía',
  'Los Ríos',
  'Los Lagos',
  'Aysén del General Carlos Ibáñez del Campo',
  'Magallanes y de la Antártica Chilena'
];

const CompanyManagement = () => {
  const { user: currentUser, switchCompany } = useAuth();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [filteredCompanies, setFilteredCompanies] = useState<Company[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [planFilter, setPlanFilter] = useState<string>('all');
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  
  // Estado para el formulario de creación de empresa
  const [newCompanyForm, setNewCompanyForm] = useState({
    name: '',
    businessName: '',
    taxId: '', // RUT chileno
    email: '',
    phone: '',
    address: {
      street: '',
      city: '',
      state: '', // Región de Chile
      country: 'Chile',
      postalCode: ''
    },
    subscriptionPlan: 'basic' as SubscriptionPlan,
    maxVehicles: 10,
    maxUsers: 5,
    monthlyPrice: 89990 // Precio en pesos chilenos
  });

  useEffect(() => {
    // Solo super admins pueden ver la gestión de empresas
    if (currentUser?.role === 'super_admin') {
      loadCompanies();
    }
  }, [currentUser]);

  // Cargar empresas desde la base de datos
  const loadCompanies = () => {
    try {
      const dbCompanies = databaseService.getCompanies();
      setCompanies(dbCompanies);
    } catch (error) {
      console.error('Error loading companies:', error);
      toast.error('Error al cargar empresas');
    }
  };

  useEffect(() => {
    // Filtrar empresas
    let filtered = companies;

    // Filtro por búsqueda
    if (searchTerm) {
      filtered = filtered.filter(company =>
        company.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        company.businessName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        company.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        company.taxId.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filtro por estado
    if (statusFilter !== 'all') {
      filtered = filtered.filter(company => company.status === statusFilter);
    }

    // Filtro por plan
    if (planFilter !== 'all') {
      filtered = filtered.filter(company => company.subscription.plan === planFilter);
    }

    setFilteredCompanies(filtered);
  }, [companies, searchTerm, statusFilter, planFilter]);

  const getStatusBadge = (status: CompanyStatus) => {
    const statusConfig = {
      active: { label: 'Activa', variant: 'default' as const },
      suspended: { label: 'Suspendida', variant: 'destructive' as const },
      trial: { label: 'Prueba', variant: 'secondary' as const },
      expired: { label: 'Expirada', variant: 'outline' as const }
    };

    const config = statusConfig[status] || { label: status, variant: 'outline' as const };
    return (
      <Badge variant={config.variant} className="text-xs">
        {config.label}
      </Badge>
    );
  };

  const getPlanBadge = (plan: SubscriptionPlan) => {
    const planConfig = {
      basic: { label: 'Básico', variant: 'outline' as const },
      professional: { label: 'Profesional', variant: 'default' as const },
      enterprise: { label: 'Empresarial', variant: 'default' as const }
    };

    const config = planConfig[plan] || { label: plan, variant: 'outline' as const };
    return (
      <Badge variant={config.variant} className="text-xs">
        {config.label}
      </Badge>
    );
  };

  const formatCurrency = (amount: number, currency: string = 'CLP') => {
    return new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  // Precios de planes en pesos chilenos
  const getPlanPrice = (plan: SubscriptionPlan): number => {
    const prices = {
      basic: 89990,      // ~$90 USD
      professional: 149990, // ~$150 USD  
      enterprise: 299990    // ~$300 USD
    };
    return prices[plan];
  };

  // Límites de vehículos según plan
  const getPlanVehicleLimit = (plan: SubscriptionPlan): number => {
    const limits = {
      basic: 10,
      professional: 50,
      enterprise: 200
    };
    return limits[plan];
  };

  // Límites de usuarios según plan
  const getPlanUserLimit = (plan: SubscriptionPlan): number => {
    const limits = {
      basic: 5,
      professional: 25,
      enterprise: 100
    };
    return limits[plan];
  };

  // Actualizar precio cuando cambia el plan
  const handlePlanChange = (plan: SubscriptionPlan) => {
    const newPrice = getPlanPrice(plan);
    const maxVehicles = getPlanVehicleLimit(plan);
    const maxUsers = getPlanUserLimit(plan);
    
    setNewCompanyForm({
      ...newCompanyForm, 
      subscriptionPlan: plan,
      monthlyPrice: newPrice,
      maxVehicles,
      maxUsers
    });
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }).format(date);
  };

  const toggleCompanyStatus = (company: Company) => {
    const newStatus: CompanyStatus = company.status === 'active' ? 'suspended' : 'active';
    const updatedCompanies = companies.map(c =>
      c.id === company.id
        ? { ...c, status: newStatus, updatedAt: new Date() }
        : c
    );
    setCompanies(updatedCompanies);
    
    toast.success(
      `Empresa ${company.name} ${company.status === 'suspended' ? 'reactivada' : 'suspendida'} correctamente`
    );
  };

  const handleDeleteCompany = (company: Company) => {
    setSelectedCompany(company);
    setIsDeleteDialogOpen(true);
  };

  const confirmDeleteCompany = () => {
    if (selectedCompany) {
      // Por ahora, solo suspendemos la empresa en lugar de eliminarla
      const updatedCompanies = companies.map(c =>
        c.id === selectedCompany.id
          ? { ...c, status: 'suspended' as CompanyStatus, updatedAt: new Date() }
          : c
      );
      setCompanies(updatedCompanies);
      
      toast.success(`Empresa ${selectedCompany.name} suspendida correctamente`);
      setIsDeleteDialogOpen(false);
      setSelectedCompany(null);
    }
  };

  const handleOpenCreateDialog = () => {
    setIsCreateDialogOpen(true);
  };

  const handleCreateCompany = () => {
    try {
      // Validar formulario
      if (!newCompanyForm.name || !newCompanyForm.businessName || !newCompanyForm.email || !newCompanyForm.taxId) {
        toast.error('Por favor completa todos los campos obligatorios');
        return;
      }

      // Verificar que el email no exista
      const existingCompany = companies.find(c => c.email === newCompanyForm.email);
      if (existingCompany) {
        toast.error('Ya existe una empresa con este email');
        return;
      }

      // Verificar que el tax ID no exista
      const existingTaxId = companies.find(c => c.taxId === newCompanyForm.taxId);
      if (existingTaxId) {
        toast.error('Ya existe una empresa con este RFC/Tax ID');
        return;
      }

      // Preparar datos de la empresa
      const companyData: Omit<Company, 'id' | 'createdAt' | 'updatedAt'> = {
        name: newCompanyForm.name,
        businessName: newCompanyForm.businessName,
        taxId: newCompanyForm.taxId,
        email: newCompanyForm.email,
        phone: newCompanyForm.phone,
        address: newCompanyForm.address,
        status: 'active',
        subscription: {
          plan: newCompanyForm.subscriptionPlan,
          startDate: new Date(),
          endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 año
          isActive: true,
          autoRenew: true,
          monthlyPrice: newCompanyForm.monthlyPrice,
          features: {
            maxVehicles: newCompanyForm.maxVehicles,
            maxUsers: newCompanyForm.maxUsers,
            realTimeMonitoring: true,
            advancedReports: newCompanyForm.subscriptionPlan !== 'basic',
            apiAccess: newCompanyForm.subscriptionPlan === 'enterprise',
            customAlerts: newCompanyForm.subscriptionPlan !== 'basic',
            whiteLabel: newCompanyForm.subscriptionPlan === 'enterprise',
            prioritySupport: newCompanyForm.subscriptionPlan === 'enterprise'
          }
        },
        settings: {
          timezone: 'UTC',
          currency: 'USD',
          language: 'es',
          dateFormat: 'DD/MM/YYYY',
          units: 'metric',
          primaryColor: '#39FF14',
          secondaryColor: '#64748b'
        },
        adminUser: '', // Se asignará cuando se cree el admin
        maxVehicles: newCompanyForm.maxVehicles,
        maxUsers: newCompanyForm.maxUsers,
        isActive: true,
        createdBy: currentUser?.id || 'system'
      };

      // Crear empresa en la base de datos
      const createdCompany = databaseService.createCompany(companyData);
      
      // Actualizar la lista local
      setCompanies([...companies, createdCompany]);
      
      // Resetear formulario
      setNewCompanyForm({
        name: '',
        businessName: '',
        taxId: '',
        email: '',
        phone: '',
        address: {
          street: '',
          city: '',
          state: '',
          country: 'Chile',
          postalCode: ''
        },
        subscriptionPlan: 'basic',
        maxVehicles: getPlanVehicleLimit('basic'),
        maxUsers: getPlanUserLimit('basic'),
        monthlyPrice: getPlanPrice('basic')
      });

      setIsCreateDialogOpen(false);
      toast.success('Empresa creada correctamente');
    } catch (error) {
      console.error('Error creating company:', error);
      toast.error('Error al crear empresa');
    }
  };

  // Verificar permisos
  if (currentUser?.role !== 'super_admin') {
    return (
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <Building className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">
              Acceso Restringido
            </h3>
            <p className="text-muted-foreground">
              Solo los Super Administradores pueden acceder a la gestión de empresas.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      {/* Header */}
      <div className="flex items-center justify-between space-y-2">
        <div>
          <h2 className="text-3xl font-bold tracking-tight bg-gradient-primary bg-clip-text text-transparent">
            Gestión de Empresas
          </h2>
          <p className="text-muted-foreground">
            Administra todas las empresas del sistema WHEELS
          </p>
        </div>
        
        <Button onClick={handleOpenCreateDialog} className="bg-gradient-primary hover:shadow-glow text-black">
          <Plus className="w-4 h-4 mr-2" />
          Nueva Empresa
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Empresas</CardTitle>
            <Building className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{companies.length}</div>
            <p className="text-xs text-muted-foreground">
              {companies.filter(c => c.status === 'active').length} activas
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Empresas Activas</CardTitle>
            <Globe className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {companies.filter(c => c.status === 'active').length}
            </div>
            <p className="text-xs text-muted-foreground">
              En operación normal
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ingresos Mensuales</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(
                companies
                  .filter(c => c.status === 'active')
                  .reduce((sum, c) => sum + c.subscription.monthlyPrice, 0)
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              Facturación mensual
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Usuarios</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {companies.reduce((sum, c) => sum + c.maxUsers, 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              Capacidad máxima
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filtros</CardTitle>
          <CardDescription>
            Filtra las empresas por diferentes criterios
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col space-y-4 md:flex-row md:space-y-0 md:space-x-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar por nombre, email o RFC..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Estado" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los estados</SelectItem>
                <SelectItem value="active">Activas</SelectItem>
                <SelectItem value="suspended">Suspendidas</SelectItem>
                <SelectItem value="trial">Prueba</SelectItem>
                <SelectItem value="expired">Expiradas</SelectItem>
              </SelectContent>
            </Select>
            <Select value={planFilter} onValueChange={setPlanFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Plan" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los planes</SelectItem>
                <SelectItem value="basic">Básico</SelectItem>
                <SelectItem value="professional">Profesional</SelectItem>
                <SelectItem value="enterprise">Empresarial</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Companies Table */}
      <Card>
        <CardHeader>
          <CardTitle>Empresas Registradas</CardTitle>
          <CardDescription>
            Lista completa de todas las empresas en el sistema
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredCompanies.length === 0 ? (
            <div className="text-center py-8">
              <Building className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                {companies.length === 0 
                  ? "No hay empresas registradas" 
                  : "No se encontraron empresas con los filtros aplicados"
                }
              </p>
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Empresa</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Plan</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead>Facturación</TableHead>
                    <TableHead>Límites</TableHead>
                    <TableHead className="text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCompanies.map((company) => (
                    <TableRow key={company.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{company.name}</div>
                          <div className="text-sm text-muted-foreground">
                            RFC: {company.taxId}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{company.email}</TableCell>
                      <TableCell>{getPlanBadge(company.subscription.plan)}</TableCell>
                      <TableCell>{getStatusBadge(company.status)}</TableCell>
                      <TableCell>
                        {formatCurrency(company.subscription.monthlyPrice)}/mes
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <div>{company.maxVehicles} vehículos</div>
                          <div className="text-muted-foreground">{company.maxUsers} usuarios</div>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <span className="sr-only">Abrir menú</span>
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                            <DropdownMenuItem
                              onClick={() => navigator.clipboard.writeText(company.id)}
                            >
                              <Eye className="mr-2 h-4 w-4" />
                              Ver detalles
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Edit2 className="mr-2 h-4 w-4" />
                              Editar empresa
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onClick={() => toggleCompanyStatus(company)}
                            >
                              <Settings className="mr-2 h-4 w-4" />
                              {company.status === 'active' ? 'Suspender' : 'Reactivar'}
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleDeleteCompany(company)}
                              className="text-red-600"
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Eliminar
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create Company Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Crear Nueva Empresa</DialogTitle>
            <DialogDescription>
              Completa la información de la nueva empresa
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-6 py-4">
            {/* Información básica */}
            <div className="space-y-4">
              <h4 className="text-sm font-medium text-foreground">Información Básica</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nombre de la Empresa *</Label>
                  <Input
                    id="name"
                    value={newCompanyForm.name}
                    onChange={(e) => setNewCompanyForm({...newCompanyForm, name: e.target.value})}
                    placeholder="Transportes ABC S.A."
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="businessName">Razón Social *</Label>
                  <Input
                    id="businessName"
                    value={newCompanyForm.businessName}
                    onChange={(e) => setNewCompanyForm({...newCompanyForm, businessName: e.target.value})}
                    placeholder="Transportes ABC Sociedad Anónima"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="taxId">RUT *</Label>
                  <Input
                    id="taxId"
                    value={newCompanyForm.taxId}
                    onChange={(e) => setNewCompanyForm({...newCompanyForm, taxId: e.target.value})}
                    placeholder="76.123.456-K"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email Corporativo *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={newCompanyForm.email}
                    onChange={(e) => setNewCompanyForm({...newCompanyForm, email: e.target.value})}
                    placeholder="contacto@empresa.cl"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Teléfono</Label>
                <Input
                  id="phone"
                  value={newCompanyForm.phone}
                  onChange={(e) => setNewCompanyForm({...newCompanyForm, phone: e.target.value})}
                  placeholder="+56 9 1234 5678"
                />
              </div>
            </div>

            {/* Dirección */}
            <div className="space-y-4">
              <h4 className="text-sm font-medium text-foreground">Dirección</h4>
              <div className="space-y-2">
                <Label htmlFor="street">Calle y Número</Label>
                <Input
                  id="street"
                  value={newCompanyForm.address.street}
                  onChange={(e) => setNewCompanyForm({...newCompanyForm, address: {...newCompanyForm.address, street: e.target.value}})}
                  placeholder="Av. Providencia 1234"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="city">Ciudad/Comuna</Label>
                  <Input
                    id="city"
                    value={newCompanyForm.address.city}
                    onChange={(e) => setNewCompanyForm({...newCompanyForm, address: {...newCompanyForm.address, city: e.target.value}})}
                    placeholder="Santiago"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="state">Región</Label>
                  <Select value={newCompanyForm.address.state} onValueChange={(value) => setNewCompanyForm({...newCompanyForm, address: {...newCompanyForm.address, state: value}})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar región" />
                    </SelectTrigger>
                    <SelectContent>
                      {REGIONES_CHILE.map((region) => (
                        <SelectItem key={region} value={region}>
                          {region}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="country">País</Label>
                  <Input
                    id="country"
                    value={newCompanyForm.address.country}
                    onChange={(e) => setNewCompanyForm({...newCompanyForm, address: {...newCompanyForm.address, country: e.target.value}})}
                    placeholder="Chile"
                    disabled
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="postalCode">Código Postal</Label>
                  <Input
                    id="postalCode"
                    value={newCompanyForm.address.postalCode}
                    onChange={(e) => setNewCompanyForm({...newCompanyForm, address: {...newCompanyForm.address, postalCode: e.target.value}})}
                    placeholder="7500000"
                  />
                </div>
              </div>
            </div>

            {/* Suscripción */}
            <div className="space-y-4">
              <h4 className="text-sm font-medium text-foreground">Plan de Suscripción</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="subscriptionPlan">Plan *</Label>
                  <Select value={newCompanyForm.subscriptionPlan} onValueChange={handlePlanChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar plan" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="basic">
                        Básico - {formatCurrency(getPlanPrice('basic'))}/mes
                      </SelectItem>
                      <SelectItem value="professional">
                        Profesional - {formatCurrency(getPlanPrice('professional'))}/mes
                      </SelectItem>
                      <SelectItem value="enterprise">
                        Empresarial - {formatCurrency(getPlanPrice('enterprise'))}/mes
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="monthlyPrice">Precio Mensual (CLP)</Label>
                  <Input
                    id="monthlyPrice"
                    type="number"
                    step="1"
                    value={newCompanyForm.monthlyPrice}
                    placeholder="89990"
                    disabled
                    className="bg-muted"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="maxVehicles">Máximo de Vehículos</Label>
                  <Input
                    id="maxVehicles"
                    type="number"
                    value={newCompanyForm.maxVehicles}
                    placeholder="50"
                    disabled
                    className="bg-muted"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="maxUsers">Máximo de Usuarios</Label>
                  <Input
                    id="maxUsers"
                    type="number"
                    value={newCompanyForm.maxUsers}
                    placeholder="25"
                    disabled
                    className="bg-muted"
                  />
                </div>
              </div>
            </div>
          </div>
          
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setIsCreateDialogOpen(false)}
            >
              Cancelar
            </Button>
            <Button onClick={handleCreateCompany}>
              Crear Empresa
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>¿Suspender empresa?</DialogTitle>
            <DialogDescription>
              La empresa "{selectedCompany?.name}" será suspendida. 
              Podrás reactivarla desde la lista de empresas.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setIsDeleteDialogOpen(false)}
            >
              Cancelar
            </Button>
            <Button 
              variant="destructive" 
              onClick={confirmDeleteCompany}
            >
              Suspender Empresa
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CompanyManagement;
