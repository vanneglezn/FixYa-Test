import { ClipboardList, FileText, Timer } from 'lucide-react';
import { useMemo, useState } from 'react';
import { EmptyState } from '../../components/common/EmptyState';
import { LoadingState } from '../../components/common/LoadingState';
import { QuoteCard } from '../../components/common/QuoteCard';
import { DashboardHeader } from '../../components/dashboard/DashboardHeader';
import { StatCard } from '../../components/dashboard/StatCard';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useApi } from '../../hooks/useApi';
import { quoteService } from '../../services/quoteService';
import { requestService } from '../../services/requestService';

export function ClientQuotes() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [acceptingId, setAcceptingId] = useState(null);
  const { data: requestsData = [], loading: loadingRequests, execute: reloadRequests } = useApi(() => user?.rut ? requestService.byClient(user.rut) : Promise.resolve([]), [user?.rut]);
  const { data: quotesData = [], loading: loadingQuotes, execute: reloadQuotes } = useApi(() => quoteService.list(), []);
  const requests = requestsData || [];
  const quotes = quotesData || [];
  const loading = loadingRequests || loadingQuotes;

  const groupedQuotes = useMemo(() => {
    const requestMap = new Map(requests.map((request) => [request.id_solicitud, request]));
    const clientQuotes = quotes.filter((quote) => requestMap.has(quote.solicitud_id_solicitud));
    return clientQuotes.reduce((groups, quote) => {
      const key = quote.solicitud_id_solicitud;
      if (!groups[key]) groups[key] = { request: requestMap.get(key), quotes: [] };
      groups[key].quotes.push(quote);
      return groups;
    }, {});
  }, [requests, quotes]);

  const flatQuotes = Object.values(groupedQuotes).flatMap((group) => group.quotes);
  const acceptedCount = flatQuotes.filter((quote) => String(quote.estado_cotizacion).toUpperCase() === 'ACEPTADA').length;

  async function acceptQuote(id) {
    setAcceptingId(id);
    try {
      await quoteService.accept(id);
      showToast('Cotización aceptada. La solicitud fue asignada al técnico.');
      await Promise.all([reloadQuotes(), reloadRequests()]);
    } catch {
      showToast('No pudimos aceptar la cotización', 'error');
    } finally {
      setAcceptingId(null);
    }
  }

  return (
    <>
      <DashboardHeader title="Cotizaciones recibidas" description="Compara propuestas por solicitud y acepta la alternativa que prefieras." />
      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <StatCard title="Cotizaciones" value={flatQuotes.length} icon={FileText} />
        <StatCard title="Solicitudes con respuesta" value={Object.keys(groupedQuotes).length} icon={ClipboardList} tone="yellow" />
        <StatCard title="Aceptadas" value={acceptedCount} icon={Timer} tone="green" />
      </div>
      {loading ? <LoadingState /> : flatQuotes.length ? (
        <div className="grid gap-6">
          {Object.values(groupedQuotes).map(({ request, quotes: requestQuotes }) => (
            <section key={request.id_solicitud} className="grid gap-3">
              <div>
                <p className="text-sm font-black uppercase text-brand-600">Solicitud #{request.id_solicitud}</p>
                <h2 className="text-xl font-black text-ink">{request.titulo_solicitud}</h2>
                <p className="mt-1 text-sm text-slate-500">{request.descripcion_problema}</p>
              </div>
              <div className="grid gap-4">
                {requestQuotes.map((quote) => <QuoteCard key={quote.id_cotizacion} quote={quote} request={request} onAccept={acceptQuote} accepting={acceptingId === quote.id_cotizacion} />)}
              </div>
            </section>
          ))}
        </div>
      ) : <EmptyState title="Sin cotizaciones" message="Cuando un técnico responda una solicitud, su cotización aparecerá aquí." />}
    </>
  );
}