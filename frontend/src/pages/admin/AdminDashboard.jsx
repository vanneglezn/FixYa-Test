import { ClipboardList, ShieldCheck, Star, Users } from 'lucide-react';
import { LoadingState } from '../../components/common/LoadingState';
import { DashboardHeader } from '../../components/dashboard/DashboardHeader';
import { StatCard } from '../../components/dashboard/StatCard';
import { useApi } from '../../hooks/useApi';
import { adminService } from '../../services/adminService';

export function AdminDashboard() {
  const { data = {}, loading } = useApi(() => adminService.dashboard(), []);
  return <><DashboardHeader title="Dashboard admin" description="Vista global de usuarios, técnicos, solicitudes y reportes." />{loading ? <LoadingState /> : <div className="grid gap-4 md:grid-cols-4"><StatCard title="Usuarios" value={data.usuarios || data.total_usuarios || 0} icon={Users} /><StatCard title="Técnicos" value={data.tecnicos || data.total_tecnicos || 0} icon={ShieldCheck} /><StatCard title="Solicitudes" value={data.solicitudes || data.total_solicitudes || 0} icon={ClipboardList} tone="yellow" /><StatCard title="Reportes" value={data.reportes || data.resenas_reportadas || 0} icon={Star} tone="gray" /></div>}</>;
}