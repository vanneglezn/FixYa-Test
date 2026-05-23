import { useParams } from 'react-router-dom';
import { Card } from '../../components/common/Card';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { LoadingState } from '../../components/common/LoadingState';
import { RatingStars } from '../../components/common/RatingStars';
import { SectionHeader } from '../../components/common/SectionHeader';
import { useApi } from '../../hooks/useApi';
import { reviewService } from '../../services/reviewService';

export function TechnicianRatings() {
  const { rut } = useParams();
  const { data = [], loading, error } = useApi(() => rut ? reviewService.byTechnician(rut) : reviewService.list(), [rut]);

  return (
    <main className="container-page py-10">
      <SectionHeader eyebrow="Ratings" title="Reseñas de técnicos" description="Calificaciones y comentarios registrados por clientes." />
      {loading ? <LoadingState /> : error ? <ErrorState /> : data?.length ? (
        <div className="grid gap-4">
          {data.map((review) => <Card key={review.id_resena || review.id} className="p-5"><RatingStars value={review.calificacion || review.rating} /><p className="mt-3 text-slate-700">{review.comentario || 'Sin comentario.'}</p><p className="mt-2 text-sm font-semibold text-slate-400">{review.cliente?.nombre || review.rut_cliente || 'Cliente FixYa'}</p></Card>)}
        </div>
      ) : <EmptyState title="Sin reseñas" message="Todavía no existen calificaciones registradas." />}
    </main>
  );
}