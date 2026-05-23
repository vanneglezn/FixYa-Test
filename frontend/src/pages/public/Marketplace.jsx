import { useEffect, useMemo, useState } from 'react';
import { SearchFilters } from '../../components/forms/SearchFilters';
import { SectionHeader } from '../../components/common/SectionHeader';
import { TechnicianCard } from '../../components/common/TechnicianCard';
import { LoadingState } from '../../components/common/LoadingState';
import { ErrorState } from '../../components/common/ErrorState';
import { EmptyState } from '../../components/common/EmptyState';
import { featuredTechnicians } from '../../data/mockData';
import { useCatalogs } from '../../hooks/useCatalogs';
import { technicianService } from '../../services/technicianService';

function normalize(value = '') {
  return String(value).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function technicianMatches(technician, filters) {
  const q = normalize(filters.q);
  const serviceId = filters.servicio_id ? Number(filters.servicio_id) : null;
  const communeId = filters.comuna_id ? Number(filters.comuna_id) : null;
  const services = technician.servicios || (technician.servicio ? [technician.servicio] : []);
  const communes = technician.comunas || (technician.comuna ? [technician.comuna] : []);
  const text = normalize([
    technician.nombre_completo,
    technician.nombre,
    technician.name,
    technician.especialidad,
    technician.descripcion_perfil,
    technician.descripcion,
    services.map((item) => item.nombre_servicio || item.nombre).join(' '),
    communes.map((item) => item.nombre_comuna || item.nombre).join(' '),
  ].filter(Boolean).join(' '));

  if (q && !text.includes(q)) return false;
  if (serviceId && !services.some((item) => Number(item.id_servicio || item.id) === serviceId)) return false;
  if (communeId && !communes.some((item) => Number(item.id_comuna || item.id) === communeId)) return false;
  return true;
}

export function Marketplace() {
  const { services, communes } = useCatalogs();
  const [allTechnicians, setAllTechnicians] = useState(featuredTechnicians);
  const [filters, setFilters] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const data = await technicianService.list();
      setAllTechnicians(data?.length ? data : []);
    } catch (err) {
      setError(err);
      setAllTechnicians(featuredTechnicians);
    } finally {
      setLoading(false);
    }
  }

  function applyFilters(nextFilters = {}) {
    setFilters(nextFilters);
  }

  const technicians = useMemo(() => allTechnicians.filter((technician) => technicianMatches(technician, filters)), [allTechnicians, filters]);

  useEffect(() => { load(); }, []);

  return (
    <main className="container-page py-10">
      <SectionHeader eyebrow="Marketplace" title="Encuentra técnicos por servicio y comuna" description="Revisa todos los Fixers disponibles o filtra por nombre, especialidad, servicio y comuna." />
      <SearchFilters services={services} communes={communes} onSubmit={applyFilters} loading={loading} />
      <div className="mt-8">
        {loading ? <LoadingState /> : (
          <>
            {error ? <div className="mb-5"><ErrorState message="Mostrando perfiles de ejemplo porque el backend no respondió." /></div> : null}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><p className="text-sm font-bold text-slate-500">{technicians.length} Fixers encontrados</p><button className="text-sm font-bold text-brand-700" onClick={() => setFilters({})}>Ver todos</button></div>
            {technicians.length ? <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{technicians.map((item) => <TechnicianCard key={item.rut || item.usuario_rut || item.rut_tecnico || item.name} technician={item} />)}</div> : <EmptyState title="No encontramos técnicos" message="Prueba con otro servicio, comuna o palabra clave." />}
          </>
        )}
      </div>
    </main>
  );
}