import { CalendarClock, MapPin } from 'lucide-react';
import { Badge } from './Badge';
import { Card } from './Card';
import { shortDate } from '../../utils/formatters';

export function RequestCard({ request, action }) {
  const status = request.estado_trabajo || request.estado || 'INICIADO';
  const normalizedStatus = String(status).toUpperCase();
  const tone = normalizedStatus === 'CANCELADO' ? 'red' : normalizedStatus === 'FINALIZADO' ? 'green' : normalizedStatus === 'EN_PROCESO' || normalizedStatus === 'INICIADO' ? 'blue' : 'yellow';
  const title = request.titulo_solicitud || request.titulo || request.servicio?.nombre_servicio || request.servicio?.nombre || 'Solicitud de servicio';
  const description = request.descripcion_problema || request.descripcion || 'Sin descripcion registrada.';
  const location = request.comuna?.nombre_comuna || request.comuna?.nombre || request.direccion || request.ubicacion_problema_referencia || 'Ubicacion pendiente';

  return (
    <Card className="p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2"><h3 className="font-black text-ink">{title}</h3><Badge tone={tone}>{normalizedStatus}</Badge></div>
          <p className="mt-2 text-sm text-slate-600">{description}</p>
          <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-500"><span className="flex items-center gap-1"><CalendarClock className="h-4 w-4" />{shortDate(request.fecha_creacion || request.created_at)}</span><span className="flex items-center gap-1"><MapPin className="h-4 w-4" />{location}</span></div>
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
    </Card>
  );
}
