import { Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from './components/routes/ProtectedRoute';
import { DashboardLayout } from './layouts/DashboardLayout';
import { PublicLayout } from './layouts/PublicLayout';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminStats } from './pages/admin/AdminStats';
import { GeneralManagement } from './pages/admin/GeneralManagement';
import { ReportedReviews } from './pages/admin/ReportedReviews';
import { VerifyTechnicians } from './pages/admin/VerifyTechnicians';
import { ClientDashboard } from './pages/client/ClientDashboard';
import { ClientHistory } from './pages/client/ClientHistory';
import { ClientQuotes } from './pages/client/ClientQuotes';
import { CreateRequest } from './pages/client/CreateRequest';
import { CreateReview } from './pages/client/CreateReview';
import { MyRequests } from './pages/client/MyRequests';
import { Home } from './pages/public/Home';
import { Login } from './pages/public/Login';
import { Marketplace } from './pages/public/Marketplace';
import { NotFound } from './pages/public/NotFound';
import { Register } from './pages/public/Register';
import { TechnicianProfile } from './pages/public/TechnicianProfile';
import { TechnicianRatings } from './pages/public/TechnicianRatings';
import { Notifications } from './pages/shared/Notifications';
import { AssignedRequests } from './pages/technician/AssignedRequests';
import { AvailableRequests } from './pages/technician/AvailableRequests';
import { Earnings } from './pages/technician/Earnings';
import { EditProfile } from './pages/technician/EditProfile';
import { TechnicianDashboard } from './pages/technician/TechnicianDashboard';
import { TechnicianRatingsPanel } from './pages/technician/TechnicianRatingsPanel';

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<Home />} />
        <Route path="marketplace" element={<Marketplace />} />
        <Route path="login" element={<Login />} />
        <Route path="registro" element={<Register />} />
        <Route path="tecnicos/:rut" element={<TechnicianProfile />} />
        <Route path="tecnicos/:rut/ratings" element={<TechnicianRatings />} />
        <Route path="ratings" element={<TechnicianRatings />} />
      </Route>

      <Route element={<ProtectedRoute roles={['CLIENTE']} />}>
        <Route path="cliente" element={<DashboardLayout />}>
          <Route index element={<ClientDashboard />} />
          <Route path="crear-solicitud" element={<CreateRequest />} />
          <Route path="solicitudes" element={<MyRequests />} />
          <Route path="cotizaciones" element={<ClientQuotes />} />
          <Route path="resena" element={<CreateReview />} />
          <Route path="notificaciones" element={<Notifications />} />
          <Route path="historial" element={<ClientHistory />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute roles={['TECNICO']} />}>
        <Route path="tecnico" element={<DashboardLayout />}>
          <Route index element={<TechnicianDashboard />} />
          <Route path="disponibles" element={<AvailableRequests />} />
          <Route path="solicitudes" element={<AssignedRequests />} />
          <Route path="ingresos" element={<Earnings />} />
          <Route path="ratings" element={<TechnicianRatingsPanel />} />
          <Route path="notificaciones" element={<Notifications />} />
          <Route path="perfil" element={<EditProfile />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute roles={['ADMIN']} />}>
        <Route path="admin" element={<DashboardLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="estadisticas" element={<AdminStats />} />
          <Route path="verificar-tecnicos" element={<VerifyTechnicians />} />
          <Route path="resenas-reportadas" element={<ReportedReviews />} />
          <Route path="gestion" element={<GeneralManagement />} />
        </Route>
      </Route>

      <Route path="/dashboard" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<PublicLayout />}>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}