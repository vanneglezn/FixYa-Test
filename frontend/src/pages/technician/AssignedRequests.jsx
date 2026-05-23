import { useState } from 'react';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { LoadingState } from '../../components/common/LoadingState';
import { RequestCard } from '../../components/common/RequestCard';
import { DashboardHeader } from '../../components/dashboard/DashboardHeader';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useApi } from '../../hooks/useApi';
import { requestService } from '../../services/requestService';

export function AssignedRequests() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [costs, setCosts] = useState({});
  const { data = [], setData, loading } = useApi(() => user?.rut ? requestService.byTechnician(user.rut) : Promise.resolve([]), [user?.rut]);

  async function start(id) {
    try {
      const updated = await requestService.start(id);
      setData((data || []).map((item) => item.id_solicitud === id ? { ...item, ...updated, estado: updated.estado || 'EN_PROCESO' } : item));
      showToast('Solicitud iniciada');
    } catch {
      showToast('No se pudo iniciar la solicitud', 'error');
    }
  }

  async function finish(id) {
    try {
      const costoFinal = Number(costs[id] || 0);
      const updated = await requestService.finish(id, { costo_final: costoFinal });
      setData((data || []).map((item) => item.id_solicitud === id ? { ...item, ...updated, estado: updated.estado || 'FINALIZADO' } : item));
      showToast('Solicitud finalizada');
    } catch {
      showToast('No se pudo finalizar la solicitud', 'error');
    }
  }

  return (
    <>
      <DashboardHeader title="Solicitudes asignadas" description="Inicia y finaliza servicios desde tu panel." />
      {loading ? <LoadingState /> : data?.length ? (
        <div className="grid gap-4">
          {data.map((item) => (
            <RequestCard key={item.id_solicitud} request={item} action={
              <div className="grid gap-2 sm:min-w-56">
                <input className="input-field" type="number" placeholder="Costo final" value={costs[item.id_solicitud] || ''} onChange={(event) => setCosts((values) => ({ ...values, [item.id_solicitud]: event.target.value }))} />
                <div className="flex gap-2"><Button variant="secondary" onClick={() => start(item.id_solicitud)}>Iniciar</Button><Button onClick={() => finish(item.id_solicitud)}>Finalizar</Button></div>
              </div>
            } />
          ))}
        </div>
      ) : <EmptyState title="Sin solicitudes asignadas" />}
    </>
  );
}
