import { Wallet } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { DashboardHeader } from '../../components/dashboard/DashboardHeader';
import { StatCard } from '../../components/dashboard/StatCard';
import { useAuth } from '../../context/AuthContext';
import { useApi } from '../../hooks/useApi';
import { technicianService } from '../../services/technicianService';
import { currency } from '../../utils/formatters';

export function Earnings() {
  const { user } = useAuth();
  const { data = {} } = useApi(() => user?.rut ? technicianService.dashboard(user.rut) : Promise.resolve({}), [user?.rut]);
  return <><DashboardHeader title="Ingresos" description="Resumen financiero de servicios finalizados." /><div className="grid gap-4 md:grid-cols-3"><StatCard title="Total ingresos" value={currency(data.ingresos || data.total_ingresos)} icon={Wallet} tone="green" /><StatCard title="Servicios pagados" value={data.servicios_pagados || 0} icon={Wallet} /><StatCard title="Pendiente" value={currency(data.pendiente)} icon={Wallet} tone="yellow" /></div><Card className="mt-6 p-6"><p className="font-bold text-ink">Detalle de ingresos</p><p className="mt-2 text-sm text-slate-500">Conecta el endpoint de cotizaciones o pagos para mostrar movimientos detallados.</p></Card></>;
}
