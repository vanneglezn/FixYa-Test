import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { EmptyState } from '../../components/common/EmptyState';
import { LoadingState } from '../../components/common/LoadingState';
import { DashboardHeader } from '../../components/dashboard/DashboardHeader';
import { useToast } from '../../context/ToastContext';
import { useApi } from '../../hooks/useApi';
import { notificationService } from '../../services/notificationService';

export function Notifications() {
  const { data = [], setData, loading } = useApi(() => notificationService.mine(), []);
  const { showToast } = useToast();
  async function read(id) { try { await notificationService.markRead(id); setData((data || []).map((n) => n.id_notificacion === id ? { ...n, leida: true } : n)); showToast('Notificacion marcada como leida'); } catch { showToast('No se pudo actualizar', 'error'); } }
  return <><DashboardHeader title="Notificaciones" description="Avisos importantes de solicitudes, cotizaciones y sistema." />{loading ? <LoadingState /> : data?.length ? <div className="grid gap-3">{data.map((item) => <Card key={item.id_notificacion || item.id} className="p-5"><div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-bold text-ink">{item.titulo || 'Notificación FixYa'}</p><p className="text-sm text-slate-500">{item.mensaje || item.detalle}</p></div>{!item.leida ? <Button variant="secondary" onClick={() => read(item.id_notificacion || item.id)}>Marcar leida</Button> : null}</div></Card>)}</div> : <EmptyState title="Sin notificaciones" />}</>;
}
