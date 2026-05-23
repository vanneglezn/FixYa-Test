import { Card } from '../../components/common/Card';
import { EmptyState } from '../../components/common/EmptyState';
import { LoadingState } from '../../components/common/LoadingState';
import { RatingStars } from '../../components/common/RatingStars';
import { DashboardHeader } from '../../components/dashboard/DashboardHeader';
import { useAuth } from '../../context/AuthContext';
import { useApi } from '../../hooks/useApi';
import { reviewService } from '../../services/reviewService';

export function TechnicianRatingsPanel() {
  const { user } = useAuth();
  const { data = [], loading } = useApi(() => user?.rut ? reviewService.byTechnician(user.rut) : Promise.resolve([]), [user?.rut]);

  return (
    <>
      <DashboardHeader title="Ratings" description="Calificaciones recibidas de clientes." />
      {loading ? <LoadingState /> : data?.length ? (
        <div className="grid gap-4">
          {data.map((item) => <Card key={item.id_resena || item.id} className="p-5"><RatingStars value={item.calificacion || item.rating} /><p className="mt-3 text-slate-600">{item.comentario}</p></Card>)}
        </div>
      ) : <EmptyState title="Aún no tienes ratings" />}
    </>
  );
}