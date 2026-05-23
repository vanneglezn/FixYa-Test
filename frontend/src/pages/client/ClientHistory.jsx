import { EmptyState } from '../../components/common/EmptyState';
import { LoadingState } from '../../components/common/LoadingState';
import { RequestCard } from '../../components/common/RequestCard';
import { DashboardHeader } from '../../components/dashboard/DashboardHeader';
import { useAuth } from '../../context/AuthContext';
import { useApi } from '../../hooks/useApi';
import { requestService } from '../../services/requestService';

export function ClientHistory() {
  const { user } = useAuth();
  const { data = [], loading } = useApi(() => user?.rut ? requestService.byClient(user.rut) : Promise.resolve([]), [user?.rut]);
  const finished = (data || []).filter((item) => String(item.estado || '').includes('final'));
  return <><DashboardHeader title="Historial" description="Registro historico de servicios finalizados." />{loading ? <LoadingState /> : finished.length ? <div className="grid gap-4">{finished.map((item) => <RequestCard key={item.id_solicitud} request={item} />)}</div> : <EmptyState title="Sin historial" />}</>;
}
