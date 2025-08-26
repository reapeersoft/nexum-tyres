import { useState, useEffect } from 'react';
import { Plus, Search, Filter, MoreVertical, Edit2, Trash2, Shield, Users, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Checkbox } from '@/components/ui/checkbox';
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
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/contexts/AuthContext';
import { User, UserRole, getDefaultPermissions, canManageUser } from '@/lib/models';
import { toast } from 'sonner';
import { databaseService } from '@/services/database';

const UserManagement = () => {
  const { user: currentUser, currentCompany } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [availableCompanies, setAvailableCompanies] = useState<{id: string, name: string, businessName: string, country: string}[]>([]);
  
  // Estado para el formulario de creación
  const [newUserForm, setNewUserForm] = useState({
    email: '',
    name: '',
    firstName: '',
    lastName: '',
    role: 'operator' as UserRole,
    companyId: currentUser?.role === 'super_admin' ? '' : currentUser?.companyId || '',
    phone: '',
    position: '',
    department: '',
    password: 'temp123' // Contraseña temporal por defecto
  });

  // Estado para el formulario de edición
  const [editUserForm, setEditUserForm] = useState({
    email: '',
    name: '',
    firstName: '',
    lastName: '',
    role: 'operator' as UserRole,
    companyId: '',
    phone: '',
    position: '',
    department: '',
    isActive: true
  });

  // Cargar usuarios de la base de datos
  useEffect(() => {
    const loadUsers = () => {
      try {
        const dbUsers = databaseService.getUsers();
        
        // Filtrar usuarios según el rol del usuario actual
        let filteredDbUsers = dbUsers;
        if (currentUser?.role === 'company_admin') {
          // Los admins de empresa solo ven usuarios de su empresa
          filteredDbUsers = dbUsers.filter(u => u.companyId === currentUser.companyId);
        }
        
        setUsers(filteredDbUsers);
      } catch (error) {
        console.error('Error loading users:', error);
        toast.error('Error al cargar usuarios');
      }
    };

    loadUsers();
  }, [currentUser]);

  // Cargar empresas disponibles (solo para super admin)
  useEffect(() => {
    if (currentUser?.role === 'super_admin') {
      const loadCompanies = () => {
        try {
          const companies = databaseService.getCompanies().filter(c => c.status === 'active');
          setAvailableCompanies(companies.map(c => ({ 
            id: c.id, 
            name: c.name, 
            businessName: c.businessName,
            country: c.address.country
          })));
        } catch (error) {
          console.error('Error loading companies:', error);
        }
      };
      loadCompanies();
    }
  }, [currentUser]);

  // Filtrar usuarios por búsqueda y rol
  useEffect(() => {
    let filtered = users;

    // Filtro por búsqueda
    if (searchTerm) {
      filtered = filtered.filter(user =>
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filtro por rol
    if (roleFilter !== 'all') {
      filtered = filtered.filter(user => user.role === roleFilter);
    }

    setFilteredUsers(filtered);
  }, [users, searchTerm, roleFilter]);

  const getRoleBadge = (role: UserRole) => {
    const roleConfig = {
      super_admin: { label: 'Super Admin', variant: 'destructive' as const },
      company_admin: { label: 'Admin Empresa', variant: 'default' as const },
      operator: { label: 'Operador', variant: 'secondary' as const },
      viewer: { label: 'Visualizador', variant: 'outline' as const }
    };

    const config = roleConfig[role] || { label: role, variant: 'outline' as const };
    return (
      <Badge variant={config.variant} className="text-xs">
        {config.label}
      </Badge>
    );
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  // Función para obtener el nombre de la empresa seleccionada
  const getSelectedCompanyName = () => {
    const selectedCompany = availableCompanies.find(c => c.id === newUserForm.companyId);
    return selectedCompany ? selectedCompany.name : 'Seleccionar empresa';
  };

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
      } catch (error) {
        console.error('Error refreshing companies:', error);
      }
    }
  };

  // Hacer la función disponible globalmente para que pueda ser llamada desde CompanyManagement
  useEffect(() => {
    (window as any).refreshUserManagementCompanies = refreshCompanies;
    return () => {
      delete (window as any).refreshUserManagementCompanies;
    };
  }, [currentUser]);

  const formatLastLogin = (date: Date | undefined) => {
    if (!date) return 'Nunca';
    
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Hoy';
    if (diffDays === 1) return 'Ayer';
    if (diffDays < 7) return `Hace ${diffDays} días`;
    
    return date.toLocaleDateString('es');
  };

  const handleEditUser = (user: User) => {
    if (!canManageUser(currentUser!, user)) {
      toast.error('No tienes permisos para editar este usuario');
      return;
    }
    
    // Cargar datos del usuario en el formulario de edición
    setEditUserForm({
      email: user.email,
      name: user.name,
      firstName: user.profile?.firstName || user.name.split(' ')[0] || '',
      lastName: user.profile?.lastName || user.name.split(' ').slice(1).join(' ') || '',
      role: user.role,
      companyId: user.companyId || '',
      phone: user.phone || '',
      position: user.profile?.position || '',
      department: user.profile?.department || '',
      isActive: user.isActive
    });
    
    setSelectedUser(user);
    setIsEditDialogOpen(true);
  };

  const handleDeleteUser = (user: User) => {
    if (!canManageUser(currentUser!, user)) {
      toast.error('No tienes permisos para eliminar este usuario');
      return;
    }
    setSelectedUser(user);
    setIsDeleteDialogOpen(true);
  };

  const confirmDeleteUser = () => {
    if (selectedUser) {
      try {
        // Por ahora, solo desactivamos el usuario en lugar de eliminarlo completamente
        // Esta es una práctica más segura en sistemas de producción
        const updatedUsers = users.map(u =>
          u.id === selectedUser.id
            ? { ...u, isActive: false, updatedAt: new Date() }
            : u
        );
        setUsers(updatedUsers);
        
        // TODO: Implementar en la base de datos cuando sea necesario
        // databaseService.updateUser(selectedUser.id, { isActive: false });
        
        toast.success(`Usuario ${selectedUser.name} desactivado correctamente`);
      } catch (error) {
        console.error('Error deactivating user:', error);
        toast.error('Error al desactivar usuario');
      }
      setIsDeleteDialogOpen(false);
      setSelectedUser(null);
    }
  };

  const handleOpenCreateDialog = () => {
    setIsCreateDialogOpen(true);
  };

  const handleCreateUser = () => {
    try {
      // Validar formulario
      if (!newUserForm.email || !newUserForm.firstName || !newUserForm.lastName) {
        toast.error('Por favor completa todos los campos obligatorios');
        return;
      }

      // Validar que super admin seleccione una empresa para roles que lo requieren
      if (currentUser?.role === 'super_admin' && (newUserForm.role === 'company_admin' || newUserForm.role === 'operator' || newUserForm.role === 'viewer')) {
        if (!newUserForm.companyId) {
          toast.error('Por favor selecciona una empresa para este tipo de usuario');
          return;
        }
        
        // Verificar que la empresa seleccionada existe
        const selectedCompany = availableCompanies.find(c => c.id === newUserForm.companyId);
        if (!selectedCompany) {
          toast.error('La empresa seleccionada no es válida');
          return;
        }
      }

      // Verificar que el email no exista
      const existingUser = users.find(u => u.email === newUserForm.email);
      if (existingUser) {
        toast.error('Ya existe un usuario con este email');
        return;
      }

      // Preparar datos del usuario para la base de datos
      const userData: Omit<User, 'id' | 'createdAt' | 'updatedAt'> = {
        email: newUserForm.email,
        name: `${newUserForm.firstName} ${newUserForm.lastName}`,
        role: newUserForm.role,
        companyId: newUserForm.companyId || null,
        phone: newUserForm.phone || null,
        isActive: true,
        permissions: getDefaultPermissions(newUserForm.role),
        profile: {
          firstName: newUserForm.firstName,
          lastName: newUserForm.lastName,
          position: newUserForm.position || null,
          department: newUserForm.department || null,
          preferences: {
            language: 'es',
            timezone: 'America/Santiago', // Cambiado a Chile
            notifications: {
              email: true,
              sms: false,
              push: true,
              alertTypes: ['pressure', 'temperature']
            },
            dashboard: {
              defaultView: 'overview',
              refreshInterval: 30,
              widgets: ['fleet-status', 'alerts']
            }
          }
        }
      };

      // Crear usuario en la base de datos
      const createdUser = databaseService.createUser(userData, newUserForm.password);
      
      // Actualizar la lista local
      setUsers([...users, createdUser]);
      
      // Resetear formulario
      setNewUserForm({
        email: '',
        name: '',
        firstName: '',
        lastName: '',
        role: 'operator',
        companyId: currentUser?.role === 'super_admin' ? '' : currentUser?.companyId || '',
        phone: '',
        position: '',
        department: '',
        password: 'temp123'
      });

      setIsCreateDialogOpen(false);
      toast.success('Usuario creado correctamente. Contraseña temporal: temp123');
    } catch (error) {
      console.error('Error creating user:', error);
      toast.error('Error al crear usuario');
    }
  };

  const handleUpdateUser = () => {
    if (!selectedUser) return;
    
    try {
      // Validar formulario
      if (!editUserForm.email || !editUserForm.firstName || !editUserForm.lastName) {
        toast.error('Por favor completa todos los campos obligatorios');
        return;
      }

      // Validar que super admin seleccione una empresa para roles que lo requieren
      if (currentUser?.role === 'super_admin' && (editUserForm.role === 'company_admin' || editUserForm.role === 'operator' || editUserForm.role === 'viewer')) {
        if (!editUserForm.companyId) {
          toast.error('Por favor selecciona una empresa para este tipo de usuario');
          return;
        }
        
        // Verificar que la empresa seleccionada existe
        const selectedCompany = availableCompanies.find(c => c.id === editUserForm.companyId);
        if (!selectedCompany) {
          toast.error('La empresa seleccionada no es válida');
          return;
        }
      }

      // Verificar que el email no exista en otro usuario
      const existingUser = users.find(u => u.email === editUserForm.email && u.id !== selectedUser.id);
      if (existingUser) {
        toast.error('Ya existe otro usuario con este email');
        return;
      }

      // Preparar datos de actualización
      const updateData: Partial<User> = {
        email: editUserForm.email,
        name: `${editUserForm.firstName} ${editUserForm.lastName}`,
        role: editUserForm.role,
        companyId: editUserForm.companyId || null,
        phone: editUserForm.phone || null,
        isActive: editUserForm.isActive,
        profile: {
          ...selectedUser.profile,
          firstName: editUserForm.firstName,
          lastName: editUserForm.lastName,
          position: editUserForm.position || null,
          department: editUserForm.department || null,
        }
      };

      console.log('🔧 UPDATE USER: Datos a actualizar:', updateData);
      console.log('🔧 UPDATE USER: Department:', updateData.profile?.department);
      console.log('🔧 UPDATE USER: Position:', updateData.profile?.position);

      // Actualizar usuario en la base de datos
      const updatedUser = databaseService.updateUser(selectedUser.id, updateData);
      
      // Actualizar la lista local
      setUsers(users.map(u => u.id === selectedUser.id ? updatedUser : u));
      
      setIsEditDialogOpen(false);
      setSelectedUser(null);
      toast.success('Usuario actualizado correctamente');
    } catch (error) {
      console.error('Error updating user:', error);
      toast.error('Error al actualizar usuario');
    }
  };

  const toggleUserStatus = (user: User) => {
    if (!canManageUser(currentUser!, user)) {
      toast.error('No tienes permisos para modificar este usuario');
      return;
    }

    const updatedUsers = users.map(u =>
      u.id === user.id
        ? { ...u, isActive: !u.isActive, updatedAt: new Date() }
        : u
    );
    setUsers(updatedUsers);
    
    toast.success(
      `Usuario ${user.name} ${user.isActive ? 'desactivado' : 'activado'} correctamente`
    );
  };

  // Verificar permisos
  if (!currentUser?.permissions.canManageUsers) {
    return (
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <Shield className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">
              Acceso Restringido
            </h3>
            <p className="text-muted-foreground">
              No tienes permisos para acceder a la gestión de usuarios.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-foreground">
            Gestión de Usuarios
          </h2>
          <p className="text-muted-foreground">
            {currentUser?.role === 'super_admin' 
              ? 'Administra usuarios de todas las empresas'
              : `Administra usuarios de ${currentCompany?.name || 'tu empresa'}`
            }
          </p>
        </div>
        
        {currentUser?.permissions.canManageUsers && (
          <Button onClick={handleOpenCreateDialog} className="bg-gradient-primary hover:shadow-glow text-black">
            <Plus className="w-4 h-4 mr-2" />
            Crear Usuario
          </Button>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Usuarios</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{users.length}</div>
            <p className="text-xs text-muted-foreground">
              {users.filter(u => u.isActive).length} activos
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Administradores</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {users.filter(u => u.role === 'company_admin' || u.role === 'super_admin').length}
            </div>
            <p className="text-xs text-muted-foreground">
              Con permisos administrativos
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Operadores</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {users.filter(u => u.role === 'operator').length}
            </div>
            <p className="text-xs text-muted-foreground">
              Personal operativo
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Últimos Accesos</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {users.filter(u => u.lastLogin && 
                (new Date().getTime() - u.lastLogin.getTime()) < 24 * 60 * 60 * 1000
              ).length}
            </div>
            <p className="text-xs text-muted-foreground">
              En las últimas 24h
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filtros</CardTitle>
          <CardDescription>
            Busca y filtra usuarios por diferentes criterios
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Buscar por nombre, email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="w-[200px]">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Filtrar por rol" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los roles</SelectItem>
                {currentUser?.role === 'super_admin' && (
                  <SelectItem value="super_admin">Super Admin</SelectItem>
                )}
                <SelectItem value="company_admin">Admin Empresa</SelectItem>
                <SelectItem value="operator">Operador</SelectItem>
                <SelectItem value="viewer">Visualizador</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card>
        <CardHeader>
          <CardTitle>Usuarios ({filteredUsers.length})</CardTitle>
          <CardDescription>
            Lista de usuarios con sus roles y estado
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Usuario</TableHead>
                <TableHead>Rol</TableHead>
                <TableHead>Departamento</TableHead>
                <TableHead>Último Acceso</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="w-[70px]">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <div className="flex items-center space-x-3">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={user.avatar} />
                        <AvatarFallback className="text-xs">
                          {getInitials(user.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium text-foreground">
                          {user.name}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {user.email}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    {getRoleBadge(user.role)}
                  </TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium text-foreground">
                        {user.profile.department || 'N/A'}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {user.profile.position || 'N/A'}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      {formatLastLogin(user.lastLogin)}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge 
                      variant={user.isActive ? 'default' : 'secondary'}
                      className={`text-xs ${user.isActive ? 'bg-green-700 text-white hover:bg-green-800' : ''}`}
                    >
                      {user.isActive ? 'Activo' : 'Inactivo'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => handleEditUser(user)}>
                          <Edit2 className="mr-2 h-4 w-4" />
                          Editar
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => toggleUserStatus(user)}>
                          <Shield className="mr-2 h-4 w-4" />
                          {user.isActive ? 'Desactivar' : 'Activar'}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem 
                          onClick={() => handleDeleteUser(user)}
                          className="text-destructive"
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

          {filteredUsers.length === 0 && (
            <div className="text-center py-8">
              <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">
                No se encontraron usuarios
              </h3>
              <p className="text-muted-foreground">
                {searchTerm || roleFilter !== 'all' 
                  ? 'Intenta ajustar los filtros de búsqueda'
                  : 'Aún no hay usuarios registrados'
                }
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create User Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Crear Nuevo Usuario</DialogTitle>
            <DialogDescription>
              Completa los datos del nuevo usuario
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">Nombre *</Label>
                <Input
                  id="firstName"
                  value={newUserForm.firstName}
                  onChange={(e) => setNewUserForm({...newUserForm, firstName: e.target.value})}
                  placeholder="Nombre"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Apellido *</Label>
                <Input
                  id="lastName"
                  value={newUserForm.lastName}
                  onChange={(e) => setNewUserForm({...newUserForm, lastName: e.target.value})}
                  placeholder="Apellido"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                value={newUserForm.email}
                onChange={(e) => setNewUserForm({...newUserForm, email: e.target.value})}
                placeholder="usuario@empresa.com"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="password">Contraseña temporal *</Label>
              <Input
                id="password"
                type="text"
                value={newUserForm.password}
                onChange={(e) => setNewUserForm({...newUserForm, password: e.target.value})}
                placeholder="Contraseña inicial del usuario"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="phone">Teléfono</Label>
              <Input
                id="phone"
                value={newUserForm.phone}
                onChange={(e) => setNewUserForm({...newUserForm, phone: e.target.value})}
                placeholder="+52 999 999 9999"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="role">Rol *</Label>
              <Select value={newUserForm.role} onValueChange={(value: UserRole) => setNewUserForm({...newUserForm, role: value})}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar rol" />
                </SelectTrigger>
                <SelectContent>
                  {currentUser?.role === 'super_admin' && (
                    <>
                      <SelectItem value="super_admin">Super Admin</SelectItem>
                      <SelectItem value="company_admin">Admin Empresa</SelectItem>
                    </>
                  )}
                  <SelectItem value="operator">Operador</SelectItem>
                  <SelectItem value="viewer">Visualizador</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            {currentUser?.role === 'super_admin' && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="companyId">
                    Empresa 
                    {availableCompanies.length > 0 && (
                      <span className="text-muted-foreground text-sm ml-1">
                        ({availableCompanies.length} disponibles)
                      </span>
                    )}
                  </Label>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={refreshCompanies}
                    className="h-6 w-6 p-0"
                  >
                    <RefreshCw className="h-3 w-3" />
                  </Button>
                </div>
                <Select value={newUserForm.companyId} onValueChange={(value) => setNewUserForm({...newUserForm, companyId: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar empresa">
                      {newUserForm.companyId ? getSelectedCompanyName() : 'Seleccionar empresa'}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {availableCompanies.length > 0 ? (
                      availableCompanies.map((company) => (
                        <SelectItem key={company.id} value={company.id}>
                          <div className="flex flex-col">
                            <span className="font-medium">{company.name}</span>
                            <span className="text-sm text-muted-foreground">
                              {company.businessName} • {company.country}
                            </span>
                          </div>
                        </SelectItem>
                      ))
                    ) : (
                      <div className="p-4 text-center text-muted-foreground text-sm">
                        No hay empresas activas disponibles.
                        <br />
                        Crea una empresa primero en CompanyManagement.
                      </div>
                    )}
                  </SelectContent>
                </Select>
              </div>
            )}
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="position">Puesto</Label>
                <Input
                  id="position"
                  value={newUserForm.position}
                  onChange={(e) => setNewUserForm({...newUserForm, position: e.target.value})}
                  placeholder="Gerente, Operador..."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="department">Departamento</Label>
                <Input
                  id="department"
                  value={newUserForm.department}
                  onChange={(e) => setNewUserForm({...newUserForm, department: e.target.value})}
                  placeholder="Operaciones, IT..."
                />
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
            <Button onClick={handleCreateUser}>
              Crear Usuario
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit User Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Editar Usuario</DialogTitle>
            <DialogDescription>
              Modifica los datos del usuario
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="editFirstName">Nombre *</Label>
                <Input
                  id="editFirstName"
                  value={editUserForm.firstName}
                  onChange={(e) => setEditUserForm({...editUserForm, firstName: e.target.value})}
                  placeholder="Nombre"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="editLastName">Apellido *</Label>
                <Input
                  id="editLastName"
                  value={editUserForm.lastName}
                  onChange={(e) => setEditUserForm({...editUserForm, lastName: e.target.value})}
                  placeholder="Apellido"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="editEmail">Email *</Label>
              <Input
                id="editEmail"
                type="email"
                value={editUserForm.email}
                onChange={(e) => setEditUserForm({...editUserForm, email: e.target.value})}
                placeholder="usuario@empresa.cl"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="editPhone">Teléfono</Label>
              <Input
                id="editPhone"
                value={editUserForm.phone}
                onChange={(e) => setEditUserForm({...editUserForm, phone: e.target.value})}
                placeholder="+56 9 1234 5678"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="editRole">Rol *</Label>
              <Select value={editUserForm.role} onValueChange={(value: UserRole) => setEditUserForm({...editUserForm, role: value})}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar rol" />
                </SelectTrigger>
                <SelectContent>
                  {currentUser?.role === 'super_admin' && (
                    <>
                      <SelectItem value="super_admin">Super Admin</SelectItem>
                      <SelectItem value="company_admin">Admin Empresa</SelectItem>
                    </>
                  )}
                  <SelectItem value="operator">Operador</SelectItem>
                  <SelectItem value="viewer">Visualizador</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            {currentUser?.role === 'super_admin' && (editUserForm.role === 'company_admin' || editUserForm.role === 'operator' || editUserForm.role === 'viewer') && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="editCompanyId">
                    Empresa 
                    {availableCompanies.length > 0 && (
                      <span className="text-muted-foreground text-sm ml-1">
                        ({availableCompanies.length} disponibles)
                      </span>
                    )}
                  </Label>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={refreshCompanies}
                    className="h-6 w-6 p-0"
                  >
                    <RefreshCw className="h-3 w-3" />
                  </Button>
                </div>
                <Select value={editUserForm.companyId} onValueChange={(value) => setEditUserForm({...editUserForm, companyId: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar empresa">
                      {editUserForm.companyId ? (availableCompanies.find(c => c.id === editUserForm.companyId)?.name || 'Empresa no encontrada') : 'Seleccionar empresa'}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {availableCompanies.length > 0 ? (
                      availableCompanies.map((company) => (
                        <SelectItem key={company.id} value={company.id}>
                          <div className="flex flex-col">
                            <span className="font-medium">{company.name}</span>
                            <span className="text-sm text-muted-foreground">
                              {company.businessName} • {company.country}
                            </span>
                          </div>
                        </SelectItem>
                      ))
                    ) : (
                      <div className="p-4 text-center text-muted-foreground text-sm">
                        No hay empresas activas disponibles.
                        <br />
                        Crea una empresa primero en CompanyManagement.
                      </div>
                    )}
                  </SelectContent>
                </Select>
              </div>
            )}
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="editPosition">Puesto</Label>
                <Input
                  id="editPosition"
                  value={editUserForm.position}
                  onChange={(e) => setEditUserForm({...editUserForm, position: e.target.value})}
                  placeholder="Gerente, Operador..."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="editDepartment">Departamento</Label>
                <Input
                  id="editDepartment"
                  value={editUserForm.department}
                  onChange={(e) => setEditUserForm({...editUserForm, department: e.target.value})}
                  placeholder="Operaciones, IT..."
                />
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="editIsActive"
                checked={editUserForm.isActive}
                onCheckedChange={(checked) => setEditUserForm({...editUserForm, isActive: !!checked})}
              />
              <Label htmlFor="editIsActive">Usuario activo</Label>
            </div>
          </div>
          
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setIsEditDialogOpen(false)}
            >
              Cancelar
            </Button>
            <Button onClick={handleUpdateUser}>
              Actualizar Usuario
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>¿Desactivar usuario?</DialogTitle>
            <DialogDescription>
              El usuario "{selectedUser?.name}" será desactivado. 
              Podrás reactivarlo desde la lista de usuarios.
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
              onClick={confirmDeleteUser}
            >
              Desactivar Usuario
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default UserManagement;
