import { Filter, Send, Wrench } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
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
import { useCatalogs } from '../../hooks/useCatalogs';
import { quoteService } from '../../services/quoteService';
import { requestService } from '../../services/requestService';

function defaultValidityDate() {
  const date = new Date();
  date.setDate(date.getDate() + 7);
  return date.toISOString().slice(0, 16);
}

function serviceId(item) {
  return item.id_servicio || item.id;
}

function serviceName(item) {
  return item.nombre_servicio || item.nombre || item.name || 'Servicio';
}

function communeId(item) {
  return item.id_comuna || item.id;
}

function communeName(item) {
  return item.nombre_comuna || item.nombre || item.name || 'Comuna';
}

export function AvailableRequests() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { services, communes } = useCatalogs();
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [sending, setSending] = useState(false);
  const [filters, setFilters] = useState({ servicio: '', comuna: '', urgencia: '' });
  const [quoteDraft, setQuoteDraft] = useState({ monto_estimado: '', fecha_vigencia: defaultValidityDate(), mensaje_cotizacion: '' });
  const { data: requestsData = [], loading: loadingRequests, execute: reloadRequests } = useApi(() => requestService.list(), []);
  const { data: quotesData = [], loading: loadingQuotes, execute: reloadQuotes } = useApi(() => quoteService.list(), []);
  const requests = requestsData || [];
  const quotes = quotesData || [];
  const loading = loadingRequests || loadingQuotes;

  const quotedRequestIds = useMemo(() => new Set(
    quotes.filter((quote) => quote.tecnico_usuario_rut === user?.rut).map((quote) => quote.solicitud_id_solicitud),
  ), [quotes, user?.rut]);

  const availableRequests = useMemo(() => requests.filter((request) => {
    const status = String(request.estado_trabajo || request.estado || '').toUpperCase();
    const open = !request.tecnico_usuario_rut && ['INICIADO', ''].includes(status);
    if (!open) return false;
    if (filters.servicio && Number(request.servicio_id_servicio) !== Number(filters.servicio)) return false;
    if (filters.comuna && Number(request.comuna_id_comuna) !== Number(filters.comuna)) return false;
    if (filters.urgencia && String(request.urgencia).toUpperCase() !== filters.urgencia) return false;
    return true;
  }), [requests, filters]);

  const urgentCount = availableRequests.filter((request) => String(request.urgencia).toUpperCase() === 'ALTA').length;
  const quotedCount = availableRequests.filter((request) => quotedRequestIds.has(request.id_solicitud)).length;

  function openQuoteModal(request) {
    setSelectedRequest(request);
    setQuoteDraft({ monto_estimado: '', fecha_vigencia: defaultValidityDate(), mensaje_cotizacion: '' });
  }

  function closeQuoteModal() {
    setSelectedRequest(null);
    setSending(false);
  }

  async function sendQuote() {
    if (!quoteDraft.monto_estimado) {
      showToast('Ingresa un monto estimado para enviar la cotización', 'error');
      return;
    }

    setSending(true);
    try {
      await quoteService.create({
        solicitud_id_solicitud: selectedRequest.id_solicitud,
        tecnico_usuario_rut: user.rut,
        monto_estimado: Number(quoteDraft.monto_estimado),
        mensaje_cotizacion: quoteDraft.mensaje_cotizacion || 'Cotización enviada desde FixYa.',
        fecha_vigencia: quoteDraft.fecha_vigencia || defaultValidityDate(),
      });
      showToast('Cotización enviada al cliente');
      closeQuoteModal();
      await Promise.all([reloadRequests(), reloadQuotes()]);
    } catch {
      showToast('No pudimos enviar la cotización', 'error');
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <DashboardHeader title="Solicitudes disponibles" description="Filtra oportunidades abiertas y responde con una cotización profesional." />
      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <StatCard title="Disponibles" value={availableRequests.length} icon={Wrench} />
        <StatCard title="Urgentes" value={urgentCount} icon={Filter} tone="yellow" />
        <StatCard title="Ya cotizadas por ti" value={quotedCount} icon={Send} tone="green" />
      </div>

      <Card className="mb-6 p-4">
        <div className="grid gap-3 md:grid-cols-4">
          <Field label="Servicio">
            <select className="input-field" value={filters.servicio} onChange={(event) => setFilters((current) => ({ ...current, servicio: event.target.value }))}>
              <option value="">Todos</option>
              {services.map((item) => <option key={serviceId(item)} value={serviceId(item)}>{serviceName(item)}</option>)}
            </select>
          </Field>
          <Field label="Comuna">
            <select className="input-field" value={filters.comuna} onChange={(event) => setFilters((current) => ({ ...current, comuna: event.target.value }))}>
              <option value="">Todas</option>
              {communes.map((item) => <option key={communeId(item)} value={communeId(item)}>{communeName(item)}</option>)}
            </select>
          </Field>
          <Field label="Urgencia">
            <select className="input-field" value={filters.urgencia} onChange={(event) => setFilters((current) => ({ ...current, urgencia: event.target.value }))}>
              <option value="">Todas</option>
              <option value="BAJA">Baja</option>
              <option value="MEDIA">Media</option>
              <option value="ALTA">Alta</option>
            </select>
          </Field>
          <div className="flex items-end"><Button variant="secondary" className="w-full" onClick={() => setFilters({ servicio: '', comuna: '', urgencia: '' })}>Limpiar filtros</Button></div>
        </div>
      </Card>

      {loading ? <LoadingState /> : availableRequests.length ? (
        <div className="grid gap-4">
          {availableRequests.map((request) => {
            const alreadyQuoted = quotedRequestIds.has(request.id_solicitud);
            return (
              <RequestCard
                key={request.id_solicitud}
                request={request}
                action={
                  <div className="grid gap-2 sm:min-w-52">
                    <Badge tone={alreadyQuoted ? 'green' : 'blue'}>{alreadyQuoted ? 'Cotizada por ti' : `Urgencia ${request.urgencia}`}</Badge>
                    <Button icon={Send} disabled={alreadyQuoted} onClick={() => openQuoteModal(request)}>{alreadyQuoted ? 'Cotización enviada' : 'Cotizar'}</Button>
                  </div>
                }
              />
            );
          })}
        </div>
      ) : <EmptyState title="No hay solicitudes disponibles" message="Ajusta los filtros o espera nuevas solicitudes abiertas." />}

      <Modal
        open={Boolean(selectedRequest)}
        title="Enviar cotización"
        description={selectedRequest ? selectedRequest.titulo_solicitud : ''}
        onClose={closeQuoteModal}
        footer={(
          <>
            <Button variant="secondary" onClick={closeQuoteModal}>Cancelar</Button>
            <Button icon={Send} loading={sending} onClick={sendQuote}>Enviar cotización</Button>
          </>
        )}
      >
        {selectedRequest ? (
          <div className="grid gap-4">
            <div className="rounded-lg bg-slate-50 p-4 text-sm text-slate-600">
              <p className="font-bold text-ink">{selectedRequest.descripcion_problema}</p>
              <p className="mt-2">Dirección: {selectedRequest.direccion}</p>
              <p>Referencia: {selectedRequest.ubicacion_problema_referencia}</p>
            </div>
            <Field label="Monto estimado"><input className="input-field" type="number" min="0" placeholder="35000" value={quoteDraft.monto_estimado} onChange={(event) => setQuoteDraft((current) => ({ ...current, monto_estimado: event.target.value }))} /></Field>
            <Field label="Vigencia"><input className="input-field" type="datetime-local" value={quoteDraft.fecha_vigencia} onChange={(event) => setQuoteDraft((current) => ({ ...current, fecha_vigencia: event.target.value }))} /></Field>
            <Field label="Mensaje para el cliente"><textarea className="input-field min-h-32" placeholder="Incluye visita, diagnóstico y materiales menores." value={quoteDraft.mensaje_cotizacion} onChange={(event) => setQuoteDraft((current) => ({ ...current, mensaje_cotizacion: event.target.value }))} /></Field>
          </div>
        ) : null}
      </Modal>
    </>
  );
}
