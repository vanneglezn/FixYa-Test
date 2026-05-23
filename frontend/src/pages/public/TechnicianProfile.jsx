import { CalendarPlus, MapPin, ShieldCheck } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { ErrorState } from '../../components/common/ErrorState';
import { LoadingState } from '../../components/common/LoadingState';
import { RatingStars } from '../../components/common/RatingStars';
import { useApi } from '../../hooks/useApi';
import { technicianService } from '../../services/technicianService';

export function TechnicianProfile() {
  const { rut } = useParams();
  const { data, loading, error } = useApi(() => technicianService.profile(rut), [rut]);

  if (loading) return <main className="container-page py-10"><LoadingState /></main>;
  if (error) return <main className="container-page py-10"><ErrorState /></main>;

  const tech = data || {};
  const name = tech.nombre_completo || tech.nombre || tech.usuario?.nombre_completo || tech.usuario?.nombre || 'Técnico FixYa';
  const service = tech.especialidad || tech.servicio?.nombre_servicio || tech.servicio?.nombre || 'Servicio profesional para el hogar';
  const commune = tech.comuna?.nombre_comuna || tech.comuna?.nombre || tech.comunas?.map((item) => item.nombre_comuna).join(', ') || 'Comuna no indicada';
  const rating = tech.promedio_calificacion || tech.rating_promedio || tech.rating || 0;

  return <main className="container-page py-10"><Card className="overflow-hidden"><div className="bg-brand-700 p-8 text-white"><div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between"><div><div className="grid h-20 w-20 place-items-center rounded-lg bg-white text-2xl font-black text-brand-700">{name.slice(0, 2).toUpperCase()}</div><h1 className="mt-5 text-3xl font-black text-white">{name}</h1><p className="mt-2 text-brand-50">{service}</p></div><Link to="/cliente/crear-solicitud"><Button icon={CalendarPlus} variant="accent">Solicitar servicio</Button></Link></div></div><div className="grid gap-6 p-6 lg:grid-cols-[1fr_320px]"><div><div className="flex flex-wrap gap-3"><Badge tone="green"><ShieldCheck className="mr-1 h-3 w-3" />Verificado</Badge><span className="flex items-center gap-1 text-sm font-semibold text-slate-500"><MapPin className="h-4 w-4" />{commune}</span></div><h2 className="mt-6 text-xl font-black">Sobre el técnico</h2><p className="mt-2 text-slate-600">{tech.descripcion_perfil || tech.descripcion || 'Perfil profesional disponible para recibir solicitudes de servicios del hogar.'}</p></div><Card className="p-5"><p className="text-sm font-semibold text-slate-500">Calificación</p><div className="mt-3"><RatingStars value={rating} count={tech.total_resenas} /></div><Link to={`/tecnicos/${rut}/ratings`} className="mt-4 inline-block text-sm font-bold text-brand-700">Ver reseñas</Link></Card></div></Card></main>;
}