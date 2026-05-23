import { CheckCircle2, Clock, FileText, UserCheck } from 'lucide-react';
import { Badge } from './Badge';
import { Button } from './Button';
import { Card } from './Card';
import { currency, shortDate } from '../../utils/formatters';

function statusTone(status) {
  if (status === 'ACEPTADA') return 'green';
  if (status === 'ANULADA' || status === 'RECHAZADA') return 'red';
  return 'blue';
}

export function QuoteCard({ quote, request, onAccept, accepting }) {
  const status = String(quote.estado_cotizacion || 'ENVIADA').toUpperCase();
  const accepted = status === 'ACEPTADA';
  const pdfUrl = quote.archivo_pdf_url ? `http://localhost:8000${quote.archivo_pdf_url}` : null;

  return (
    <Card className={`p-5 ${accepted ? 'border-emerald-200 bg-emerald-50/40' : ''}`}>
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-black text-ink">{request?.titulo_solicitud || `Solicitud #${quote.solicitud_id_solicitud}`}</h3>
            <Badge tone={statusTone(status)}>{status}</Badge>
          </div>
          <p className="mt-2 text-sm text-slate-600">{quote.mensaje_cotizacion || 'Cotización enviada por técnico.'}</p>
          <div className="mt-4 grid gap-2 text-sm font-semibold text-slate-500 sm:grid-cols-2">
            <span className="flex items-center gap-2"><UserCheck className="h-4 w-4 text-brand-600" />Técnico: {quote.tecnico_usuario_rut}</span>
            <span className="flex items-center gap-2"><Clock className="h-4 w-4 text-brand-600" />Vigente hasta: {shortDate(quote.fecha_vigencia)}</span>
          </div>
          {pdfUrl ? <a className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-brand-700 hover:text-brand-900" href={pdfUrl} target="_blank" rel="noreferrer"><FileText className="h-4 w-4" />Ver PDF de cotización</a> : null}
        </div>
        <div className="grid gap-3 lg:min-w-52 lg:text-right">
          <p className="text-3xl font-black text-ink">{currency(Number(quote.monto_estimado))}</p>
          {!accepted ? <Button icon={CheckCircle2} loading={accepting} onClick={() => onAccept?.(quote.id_cotizacion)}>Aceptar cotización</Button> : <Badge tone="green">Solicitud asignada</Badge>}
        </div>
      </div>
    </Card>
  );
}