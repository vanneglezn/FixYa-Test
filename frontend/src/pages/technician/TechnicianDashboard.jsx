import { ClipboardList, Star, Wallet, Wrench } from 'lucide-react';
import { DashboardHeader } from '../../components/dashboard/DashboardHeader';
import { StatCard } from '../../components/dashboard/StatCard';
import { LoadingState } from '../../components/common/LoadingState';
import { useAuth } from '../../context/AuthContext';
import { useApi } from '../../hooks/useApi';
import { technicianService } from '../../services/technicianService';
import { currency } from '../../utils/formatters';

export function TechnicianDashboard() {
  const { user } = useAuth();
  const { data = {}, loading } = useApi(() => user?.rut ? technicianService.dashboard(user.rut) : Promise.resolve({}), [user?.rut]);
  return <><DashboardHeader title="Dashboard técnico" description="Controla tus solicitudes, ingresos, rating y perfil profesional." />{loading ? <LoadingState /> : <div className="grid gap-4 md:grid-cols-4"><StatCard title="Solicitudes" value={data.solicitudes || data.total_solicitudes || 0} icon={ClipboardList} /><StatCard title="En curso" value={data.en_curso || 0} icon={Wrench} tone="yellow" /><StatCard title="Ingresos" value={currency(data.ingresos || data.total_ingresos)} icon={Wallet} tone="green" /><StatCard title="Rating" value={data.rating || data.rating_promedio || 0} icon={Star} /></div>}</>;
}
