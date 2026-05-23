import { FileText, ListChecks, Star, Timer, XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useState } from 'react';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { LoadingState } from '../../components/common/LoadingState';
import { Modal } from '../../components/common/Modal';
import { RequestCard } from '../../components/common/RequestCard';
import { DashboardHeader } from '../../components/dashboard/DashboardHeader';
import { StatCard } from '../../components/dashboard/StatCard';
import { Field } from '../../components/forms/Field';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useApi } from '../../hooks/useApi';
import { quoteService } from '../../services/quoteService';
import { requestService } from '../../services/requestService';
import { reviewService } from '../../services/reviewService';

function canCancel(request) {
  const status = String(request.estado_trabajo || request.estado || '').toUpperCase();
  return !['FINALIZADO', 'CANCELADO'].includes(status);
}

function isFinalized(request) {
  return String(request.estado_trabajo || request.estado || '').toUpperCase() === 'FINALIZADO';
}

export function MyRequests() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [reviewing, setReviewing] = useState(null);
  const [reviewForm, setReviewForm] = useState({ calificacion: 5, comentario: '' });
  const [sendingReview, setSendingReview] = useState(false);
  const { data: requestsData = [], setData, loading: loadingRequests } = useApi(() => user?.rut ? requestService.byClient(user.rut) : Promise.resolve([]), [user?.rut]);
  const { data: quotesData = [], loading: loadingQuotes } = useApi(() => quoteService.list(), []);
  const { data: reviewsData = [], setData: setReviews, loading: loadingReviews } = useApi(() => reviewService.mine(), []);
  const requests = requestsData || [];
  const quotes = quotesData || [];
  const reviews = reviewsData || [];
  const loading = loadingRequests || loadingQuotes || loadingReviews;

  function quotesForRequest(id) {
    return quotes.filter((quote) => quote.solicitud_id_solicitud === id);
  }

  function reviewForRequest(id) {
    return reviews.find((review) => review.solicitud_id_solicitud === id);
  }

  async function cancel(id) {
    try {
      await requestService.cancel(id);
      setData(requests.map((item) => item.id_solicitud === id ? { ...item, estado_trabajo: 'CANCELADO' } : item));
      showToast('Solicitud cancelada');
    } catch {
      showToast('No se pudo cancelar', 'error');
    }
  }

  async function sendReview() {
    if (!reviewing) return;
    setSendingReview(true);
    try {
      const review = await reviewService.create({
        id_solicitud: reviewing.id_solicitud,
        calificacion: Number(reviewForm.calificacion),
        comentario: reviewForm.comentario,
      });
      setReviews((current) => [...(current || []), review]);
      setReviewing(null);
      setReviewForm({ calificacion: 5, comentario: '' });
      showToast(review.resena_reportada === 'S' ? 'Reseña enviada a revisión por lenguaje inapropiado' : 'Reseña publicada correctamente');
    } catch {
      showToast('No pudimos publicar la reseña', 'error');
    } finally {
      setSendingReview(false);
    }
  }

  const active = requests.filter((item) => !['FINALIZADO', 'CANCELADO'].includes(String(item.estado_trabajo || item.estado).toUpperCase())).length;
  const finalized = requests.filter((item) => isFinalized(item)).length;
  const cancelled = requests.filter((item) => String(item.estado_trabajo || item.estado).toUpperCase() === 'CANCELADO').length;

  return (
    <>
      <DashboardHeader title="Mis solicitudes" description="Revisa el estado, cotizaciones recibidas, técnico asignado y deja reseñas cuando el trabajo finalice." action={<Link to="/cliente/crear-solicitud"><Button>Crear solicitud</Button></Link>} />
      <div className="mb-6 grid gap-4 md:grid-cols-4">
        <StatCard title="Total" value={requests.length} icon={ListChecks} />
        <StatCard title="Activas" value={active} icon={Timer} tone="yellow" />
        <StatCard title="Finalizadas" value={finalized} icon={FileText} tone="green" />
        <StatCard title="Canceladas" value={cancelled} icon={XCircle} tone="gray" />
      </div>
      {loading ? <LoadingState /> : requests.length ? (
        <div className="grid gap-4">
          {requests.map((item) => {
            const requestQuotes = quotesForRequest(item.id_solicitud);
            const acceptedQuote = requestQuotes.find((quote) => String(quote.estado_cotizacion).toUpperCase() === 'ACEPTADA');
            const review = reviewForRequest(item.id_solicitud);
            return (
              <RequestCard
                key={item.id_solicitud}
                request={item}
                action={
                  <div className="grid gap-2 sm:min-w-56">
                    {item.tecnico_usuario_rut || acceptedQuote ? <Badge tone="green">Técnico: {item.tecnico_usuario_rut || acceptedQuote.tecnico_usuario_rut}</Badge> : <Badge tone="blue">Esperando cotizaciones</Badge>}
                    <Link to="/cliente/cotizaciones"><Button variant="secondary" icon={FileText} className="w-full">Ver cotizaciones ({requestQuotes.length})</Button></Link>
                    {isFinalized(item) ? review ? <Badge tone={review.resena_reportada === 'S' ? 'yellow' : 'green'}>{review.resena_reportada === 'S' ? 'Reseña en revisión' : 'Reseña publicada'}</Badge> : <Button icon={Star} onClick={() => setReviewing(item)}>Dejar reseña</Button> : null}
                    {canCancel(item) ? <Button variant="danger" onClick={() => cancel(item.id_solicitud)}>Cancelar</Button> : null}
                  </div>
                }
              />
            );
          })}
        </div>
      ) : <EmptyState title="No tienes solicitudes" message="Crea tu primera solicitud para recibir cotizaciones de técnicos." />}

      <Modal
        open={Boolean(reviewing)}
        title="Dejar reseña"
        description={reviewing ? `Evalúa el trabajo: ${reviewing.titulo_solicitud}` : ''}
        onClose={() => setReviewing(null)}
        footer={(
          <>
            <Button variant="secondary" onClick={() => setReviewing(null)}>Cancelar</Button>
            <Button icon={Star} loading={sendingReview} onClick={sendReview}>Publicar reseña</Button>
          </>
        )}
      >
        <div className="grid gap-4">
          <p className="rounded-lg bg-brand-50 p-4 text-sm font-semibold text-brand-800">Cuéntale a otros clientes cómo fue el trabajo del Fixer. Si el comentario contiene lenguaje ofensivo, quedará oculto y pasará a revisión del administrador.</p>
          <Field label="Calificación"><input className="input-field" type="number" min="1" max="5" value={reviewForm.calificacion} onChange={(event) => setReviewForm((current) => ({ ...current, calificacion: event.target.value }))} /></Field>
          <Field label="Comentario"><textarea className="input-field min-h-32" placeholder="Ej: Servicio puntual, claro y profesional." value={reviewForm.comentario} onChange={(event) => setReviewForm((current) => ({ ...current, comentario: event.target.value }))} /></Field>
        </div>
      </Modal>
    </>
  );
}