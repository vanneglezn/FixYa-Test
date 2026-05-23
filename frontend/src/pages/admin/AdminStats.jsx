import { AlertTriangle, BadgeCheck, ClipboardList, DollarSign, FileText, ShieldCheck, Star, TrendingUp, Users } from 'lucide-react';
import { Badge } from '../../components/common/Badge';
import { Card } from '../../components/common/Card';
import { LoadingState } from '../../components/common/LoadingState';
import { DashboardHeader } from '../../components/dashboard/DashboardHeader';
import { StatCard } from '../../components/dashboard/StatCard';
import { useApi } from '../../hooks/useApi';
import { adminService } from '../../services/adminService';
import { currency } from '../../utils/formatters';

function percent(value, total) {
  if (!total) return 0;
  return Math.round((Number(value || 0) / Number(total || 0)) * 100);
}

function ProgressBar({ label, value, total, tone = 'blue' }) {
  const width = percent(value, total);
  const tones = {
    blue: 'bg-brand-600',
    green: 'bg-emerald-500',
    yellow: 'bg-accent-500',
    red: 'bg-red-500',
    gray: 'bg-slate-500',
  };

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3 text-sm">
        <span className="font-bold text-slate-700">{label}</span>
        <span className="font-black text-ink">{value || 0}/{total || 0} · {width}%</span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
        <div className={`h-full rounded-full ${tones[tone]}`} style={{ width: `${Math.min(width, 100)}%` }} />
      </div>
    </div>
  );
}

function MetricRow({ label, value, badge, tone = 'gray' }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-slate-100 py-3 last:border-0">
      <span className="text-sm font-semibold text-slate-600">{label}</span>
      <div className="flex items-center gap-2">
        {badge ? <Badge tone={tone}>{badge}</Badge> : null}
        <span className="text-sm font-black text-ink">{value}</span>
      </div>
    </div>
  );
}

export function AdminStats() {
  const { data, loading } = useApi(() => adminService.stats(), []);
  const stats = data || {};
  const usuarios = stats.usuarios || {};
  const tecnicos = stats.tecnicos || {};
  const solicitudes = stats.solicitudes || {};
  const resenas = stats.resenas || {};
  const cotizaciones = stats.cotizaciones || {};
  const ingresos = stats.ingresos || {};

  const tecnicoVerification = percent(tecnicos.verificados, tecnicos.total);
  const requestCompletion = percent(solicitudes.finalizadas, solicitudes.total);
  const reportRate = percent(resenas.reportadas, resenas.total);
  const activeUsers = (usuarios.total || 0) - (usuarios.inactivos || 0);

  if (loading) return <LoadingState />;

  return (
    <>
      <DashboardHeader title="Estadísticas generales" description="Vista ejecutiva del rendimiento, operación y confianza de FixYa." />

      <div className="mb-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Usuarios activos" value={activeUsers} icon={Users} />
        <StatCard title="Técnicos verificados" value={`${tecnicos.verificados || 0}/${tecnicos.total || 0}`} icon={ShieldCheck} tone="green" />
        <StatCard title="Solicitudes finalizadas" value={solicitudes.finalizadas || 0} icon={ClipboardList} tone="yellow" />
        <StatCard title="Ingresos finalizados" value={currency(ingresos.total_finalizado)} icon={DollarSign} tone="gray" />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.25fr_0.75fr]">
        <Card className="p-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-black uppercase text-brand-700">Operación</p>
              <h2 className="mt-1 text-2xl font-black text-ink">Estado de plataforma</h2>
            </div>
            <Badge tone={reportRate > 20 ? 'yellow' : 'green'}>{reportRate > 20 ? 'Revisar calidad' : 'Salud estable'}</Badge>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <div className="space-y-5">
              <ProgressBar label="Técnicos verificados" value={tecnicos.verificados} total={tecnicos.total} tone="green" />
              <ProgressBar label="Técnicos pendientes" value={tecnicos.pendientes} total={tecnicos.total} tone="yellow" />
              <ProgressBar label="Usuarios activos" value={activeUsers} total={usuarios.total} tone="blue" />
            </div>
            <div className="space-y-5">
              <ProgressBar label="Solicitudes finalizadas" value={solicitudes.finalizadas} total={solicitudes.total} tone="green" />
              <ProgressBar label="Solicitudes activas" value={solicitudes.activas} total={solicitudes.total} tone="blue" />
              <ProgressBar label="Reseñas reportadas" value={resenas.reportadas} total={resenas.total} tone={reportRate > 20 ? 'red' : 'yellow'} />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <p className="text-sm font-black uppercase text-brand-700">Confianza</p>
          <h2 className="mt-1 text-2xl font-black text-ink">Calidad del servicio</h2>
          <div className="mt-6 grid place-items-center rounded-lg bg-brand-50 p-6 text-center">
            <Star className="h-10 w-10 text-accent-500" />
            <p className="mt-3 text-5xl font-black text-ink">{resenas.promedio_calificaciones || 0}</p>
            <p className="mt-1 text-sm font-bold text-slate-500">Promedio de calificaciones</p>
          </div>
          <div className="mt-4">
            <MetricRow label="Reseñas totales" value={resenas.total || 0} badge="Publicadas" tone="green" />
            <MetricRow label="Reportadas" value={resenas.reportadas || 0} badge={`${reportRate}%`} tone={reportRate > 20 ? 'red' : 'yellow'} />
            <MetricRow label="Cotizaciones" value={cotizaciones.total || 0} badge="Generadas" tone="blue" />
          </div>
        </Card>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        <Card className="p-6">
          <div className="flex items-center gap-3"><Users className="h-6 w-6 text-brand-600" /><h3 className="text-lg font-black text-ink">Usuarios</h3></div>
          <div className="mt-4">
            <MetricRow label="Total registrados" value={usuarios.total || 0} />
            <MetricRow label="Activos" value={activeUsers} badge="Operativos" tone="green" />
            <MetricRow label="Inactivos" value={usuarios.inactivos || 0} badge="Seguimiento" tone="gray" />
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3"><BadgeCheck className="h-6 w-6 text-emerald-600" /><h3 className="text-lg font-black text-ink">Técnicos</h3></div>
          <div className="mt-4">
            <MetricRow label="Total técnicos" value={tecnicos.total || 0} />
            <MetricRow label="Verificados" value={tecnicos.verificados || 0} badge={`${tecnicoVerification}%`} tone="green" />
            <MetricRow label="Pendientes" value={tecnicos.pendientes || 0} badge="Documentos" tone="yellow" />
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3"><FileText className="h-6 w-6 text-yellow-700" /><h3 className="text-lg font-black text-ink">Solicitudes</h3></div>
          <div className="mt-4">
            <MetricRow label="Total solicitudes" value={solicitudes.total || 0} />
            <MetricRow label="Finalizadas" value={solicitudes.finalizadas || 0} badge={`${requestCompletion}%`} tone="green" />
            <MetricRow label="Activas" value={solicitudes.activas || 0} badge="En curso" tone="blue" />
            <MetricRow label="Canceladas" value={solicitudes.canceladas || 0} badge="Cierre" tone="gray" />
          </div>
        </Card>
      </div>

      <Card className="mt-5 p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-black uppercase text-brand-700">Resumen ejecutivo</p>
            <h2 className="mt-1 text-2xl font-black text-ink">Lectura rápida</h2>
          </div>
          <TrendingUp className="h-8 w-8 text-brand-600" />
        </div>
        <div className="mt-5 grid gap-3 md:grid-cols-3">
          <div className="rounded-lg bg-slate-50 p-4">
            <p className="text-sm font-bold text-slate-500">Verificación técnica</p>
            <p className="mt-2 text-lg font-black text-ink">{tecnicoVerification}% de técnicos aprobados</p>
          </div>
          <div className="rounded-lg bg-slate-50 p-4">
            <p className="text-sm font-bold text-slate-500">Finalización de trabajos</p>
            <p className="mt-2 text-lg font-black text-ink">{requestCompletion}% de solicitudes completadas</p>
          </div>
          <div className="rounded-lg bg-slate-50 p-4">
            <p className="text-sm font-bold text-slate-500">Moderación</p>
            <p className="mt-2 flex items-center gap-2 text-lg font-black text-ink"><AlertTriangle className="h-5 w-5 text-yellow-600" />{resenas.reportadas || 0} reseñas por revisar</p>
          </div>
        </div>
      </Card>
    </>
  );
}