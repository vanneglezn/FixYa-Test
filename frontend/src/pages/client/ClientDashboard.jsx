import { Bell, ClipboardList, History, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../../components/common/Button';
import { LoadingState } from '../../components/common/LoadingState';
import { DashboardHeader } from '../../components/dashboard/DashboardHeader';
import { StatCard } from '../../components/dashboard/StatCard';
import { RequestCard } from '../../components/common/RequestCard';
import { useAuth } from '../../context/AuthContext';
import { useApi } from '../../hooks/useApi';
import { requestService } from '../../services/requestService';
import { userService } from '../../services/userService';

export function ClientDashboard() {
  const { user } = useAuth();
  const { data: dashboardData, loading: dashboardLoading } = useApi(() => user?.rut ? userService.dashboard(user.rut) : Promise.resolve({}), [user?.rut]);
  const { data: requestsData, loading: requestsLoading } = useApi(() => user?.rut ? requestService.byClient(user.rut) : Promise.resolve([]), [user?.rut]);
  const dashboard = dashboardData || {};
  const requests = requestsData || [];
  const loading = dashboardLoading || requestsLoading;

  return (
    <>
      <DashboardHeader title="Dashboard cliente" description="Gestiona tus solicitudes, historial, notificaciones y reseñas." action={<Link to="/cliente/crear-solicitud"><Button>Crear solicitud</Button></Link>} />
      <div className="grid gap-4 md:grid-cols-4">
        <StatCard title="Solicitudes" value={dashboard.solicitudes_activas ?? dashboard.total_solicitudes ?? requests.length ?? 0} icon={ClipboardList} />
        <StatCard title="Pendientes" value={dashboard.solicitudes_activas ?? requests.filter((x) => String(x.estado_trabajo || x.estado).toUpperCase() === 'ASIGNADO').length} icon={Bell} tone="yellow" />
        <StatCard title="Finalizadas" value={dashboard.solicitudes_finalizadas ?? requests.filter((x) => String(x.estado_trabajo || x.estado).toUpperCase() === 'FINALIZADO').length} icon={History} tone="green" />
        <StatCard title="Reseñas" value={dashboard.total_resenas ?? dashboard.resenas ?? 0} icon={Star} tone="gray" />
      </div>
      <section className="mt-8">
        <h2 className="mb-4 text-xl font-black">Ultimas solicitudes</h2>
        {loading ? <LoadingState /> : requests.length ? <div className="grid gap-4">{requests.slice(0, 3).map((item) => <RequestCard key={item.id_solicitud} request={item} />)}</div> : <p className="rounded-lg border border-slate-200 bg-white p-5 text-sm font-semibold text-slate-500">Aun no tienes solicitudes creadas.</p>}
      </section>
    </>
  );
}