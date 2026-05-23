import { CheckCircle2, ShieldAlert, XCircle } from 'lucide-react';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { EmptyState } from '../../components/common/EmptyState';
import { LoadingState } from '../../components/common/LoadingState';
import { DashboardHeader } from '../../components/dashboard/DashboardHeader';
import { StatCard } from '../../components/dashboard/StatCard';
import { useToast } from '../../context/ToastContext';
import { useApi } from '../../hooks/useApi';
import { reviewService } from '../../services/reviewService';

function formatDate(value) {
  if (!value) return 'Sin fecha';
  return new Intl.DateTimeFormat('es-CL', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
}

export function ReportedReviews() {
  const { data = [], setData, loading } = useApi(() => reviewService.reported(), []);
  const reviews = data || [];
  const pending = reviews.filter((review) => review.reporte_resuelto !== 'S').length;
  const resolved = reviews.filter((review) => review.reporte_resuelto === 'S').length;
  const { showToast } = useToast();

  async function resolve(id, approve) {
    try {
      const updated = await reviewService.resolveReport(id, {
        aprobar_publicacion: approve,
        motivo_reporte: approve ? 'Revisada por administrador. Publicación aprobada.' : 'Revisada por administrador. Publicación ocultada por lenguaje inapropiado.',
      });
      setData((current) => (current || []).map((item) => (item.id_resena || item.id) === id ? updated : item));
      showToast(approve ? `Reseña aprobada por admin ${updated.admin_rut_resuelve}` : `Reseña ocultada por admin ${updated.admin_rut_resuelve}`);
    } catch {
      showToast('No se pudo resolver el reporte', 'error');
    }
  }

  return (
    <>
      <DashboardHeader title="Reseñas reportadas" description="Revisa comentarios detectados por lenguaje inapropiado. Cada decisión queda asociada al RUT del administrador que resolvió." />
      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <StatCard title="Pendientes" value={pending} icon={ShieldAlert} tone="yellow" />
        <StatCard title="Resueltas" value={resolved} icon={CheckCircle2} tone="green" />
        <StatCard title="Acción admin" value="Aprobar/Ocultar" icon={XCircle} tone="gray" />
      </div>
      {loading ? <LoadingState /> : reviews.length ? (
        <div className="grid gap-4">
          {reviews.map((review) => {
            const isResolved = review.reporte_resuelto === 'S';
            return (
              <Card key={review.id_resena || review.id} className="p-5">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-black text-ink">Reseña #{review.id_resena}</h2>
                      <Badge tone={isResolved ? 'green' : 'yellow'}>{isResolved ? 'Resuelta' : 'Reportada'}</Badge>
                      <Badge tone="gray">Solicitud {review.solicitud_id_solicitud}</Badge>
                      <Badge tone="blue">{review.calificacion}/5</Badge>
                      <Badge tone={review.resena_activa === 'S' ? 'green' : 'red'}>{review.resena_activa === 'S' ? 'Publicada' : 'Oculta'}</Badge>
                    </div>
                    <p className="mt-3 rounded-lg bg-slate-50 p-4 text-slate-700">{review.comentario}</p>
                    <p className="mt-3 text-sm font-semibold text-red-700">Motivo: {review.motivo_reporte || 'Sin motivo registrado'}</p>
                    <div className="mt-2 grid gap-1 text-xs text-slate-500 sm:grid-cols-2">
                      <p>Cliente: {review.usuario_rut}</p>
                      <p>Fecha reporte: {formatDate(review.fecha_reporte)}</p>
                      <p>Resuelto por admin: {review.admin_rut_resuelve || 'Pendiente'}</p>
                      <p>Fecha resolución: {formatDate(review.fecha_resolucion)}</p>
                    </div>
                  </div>
                  <div className="grid gap-2 sm:min-w-52">
                    <Button icon={CheckCircle2} disabled={isResolved} onClick={() => resolve(review.id_resena || review.id, true)}>Aprobar publicación</Button>
                    <Button variant="danger" icon={XCircle} disabled={isResolved} onClick={() => resolve(review.id_resena || review.id, false)}>Ocultar reseña</Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      ) : <EmptyState title="Sin reseñas reportadas" message="Cuando el filtro detecte lenguaje inapropiado, aparecerán aquí para revisión." />}
    </>
  );
}