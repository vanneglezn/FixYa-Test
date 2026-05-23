import { MapPin, UserCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card } from './Card';
import { RatingStars } from './RatingStars';
import { Badge } from './Badge';

export function TechnicianCard({ technician }) {
  const rut = technician.rut || technician.rut_tecnico;
  const name = technician.nombre_completo || technician.nombre || technician.name || technician.usuario?.nombre_completo || technician.usuario?.nombre || 'Técnico FixYa';
  const service = technician.servicio?.nombre || technician.servicio?.nombre_servicio || technician.especialidad || technician.service || 'Servicio del hogar';
  const commune = technician.comuna?.nombre || technician.comuna?.nombre_comuna || technician.commune || technician.comuna || 'Comuna no indicada';
  const rating = technician.rating_promedio || technician.rating || technician.promedio || 0;
  return (
    <Card className="p-5 transition hover:-translate-y-1 hover:shadow-soft">
      <div className="flex items-start gap-4">
        <div className="grid h-14 w-14 shrink-0 place-items-center rounded-lg bg-brand-50 text-lg font-black text-brand-700">{name.slice(0, 2).toUpperCase()}</div>
        <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h3 className="font-black text-ink">{name}</h3>{technician.verificado ? <Badge tone="green">Verificado</Badge> : null}</div><p className="mt-1 text-sm font-semibold text-brand-700">{service}</p><p className="mt-2 flex items-center gap-1 text-sm text-slate-500"><MapPin className="h-4 w-4" />{commune}</p></div>
      </div>
      <div className="mt-5 flex items-center justify-between gap-3"><RatingStars value={rating} count={technician.total_resenas || technician.jobs} /><Link to={`/tecnicos/${rut}`} className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-3 py-2 text-sm font-bold text-white hover:bg-brand-700"><UserCheck className="h-4 w-4" />Ver perfil</Link></div>
    </Card>
  );
}