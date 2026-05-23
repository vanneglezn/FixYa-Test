import { Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { EmptyState } from '../../components/common/EmptyState';
import { LoadingState } from '../../components/common/LoadingState';
import { DashboardHeader } from '../../components/dashboard/DashboardHeader';
import { useAuth } from '../../context/AuthContext';
import { useApi } from '../../hooks/useApi';
import { requestService } from '../../services/requestService';
import { reviewService } from '../../services/reviewService';

export function CreateReview() {
  const { user } = useAuth();
  const { data: requestsData = [], loading: loadingRequests } = useApi(() => user?.rut ? requestService.byClient(user.rut) : Promise.resolve([]), [user?.rut]);
  const { data: reviewsData = [], loading: loadingReviews } = useApi(() => reviewService.mine(), []);
  const requests = requestsData || [];
  const reviews = reviewsData || [];
  const reviewedIds = new Set(reviews.map((review) => review.solicitud_id_solicitud));
  const pending = requests.filter((request) => String(request.estado_trabajo || request.estado).toUpperCase() === 'FINALIZADO' && !reviewedIds.has(request.id_solicitud));

  return (
    <>
      <DashboardHeader title="Reseñas pendientes" description="Comienza o resuelve tu trabajo con alguno de nuestros Fixers y deja tu recomendación cuando el servicio finalice." />
      {loadingRequests || loadingReviews ? <LoadingState /> : pending.length ? (
        <div className="grid gap-4">
          {pending.map((request) => (
            <Card key={request.id_solicitud} className="p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-black uppercase text-brand-700">Trabajo finalizado</p>
                  <h2 className="mt-1 text-xl font-black text-ink">{request.titulo_solicitud}</h2>
                  <p className="mt-2 text-sm text-slate-500">Técnico: {request.tecnico_usuario_rut || 'Asignado'} · {request.direccion}</p>
                </div>
                <Link to="/cliente/solicitudes"><Button icon={Star}>Dejar reseña</Button></Link>
              </div>
            </Card>
          ))}
        </div>
      ) : <EmptyState title="No tienes reseñas pendientes" message="Cuando un trabajo finalice, te aparecerá la opción para evaluar al técnico y recomendar el servicio." />}
    </>
  );
}