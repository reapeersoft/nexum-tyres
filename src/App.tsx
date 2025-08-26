import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import Index from "./pages/Index";
import FleetManagement from "./pages/FleetManagement";
import VehicleForm from "./pages/VehicleForm";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";
import Profile from "./pages/Profile";
import UserManagement from "./pages/UserManagement";
import CompanyManagement from "./pages/CompanyManagement";
import DatabaseTest from "./pages/DatabaseTest";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import NotFound from "./pages/NotFound";
import { Layout } from "./components/Layout";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            {/* Rutas públicas */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            
            {/* Rutas protegidas con Layout */}
            <Route 
              path="/" 
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Index />} />
              <Route path="fleet" element={<FleetManagement />} />
              <Route path="fleet/new" element={<VehicleForm />} />
              <Route path="fleet/edit/:id" element={<VehicleForm />} />
              <Route path="reports" element={<Reports />} />
              <Route path="profile" element={<Profile />} />
              <Route path="settings" element={<Settings />} />
              
              {/* Rutas administrativas */}
              <Route 
                path="users" 
                element={
                  <ProtectedRoute requiredPermission="canManageUsers">
                    <UserManagement />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="companies" 
                element={
                  <ProtectedRoute requiredRole="super_admin">
                    <CompanyManagement />
                  </ProtectedRoute>
                } 
              />
              
              {/* Ruta de prueba de base de datos (solo para desarrollo) */}
              <Route 
                path="database-test" 
                element={
                  <ProtectedRoute requiredRole="super_admin">
                    <DatabaseTest />
                  </ProtectedRoute>
                } 
              />
            </Route>
            
            {/* Catch-all route */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
