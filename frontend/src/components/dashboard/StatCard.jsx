import { Card } from '../common/Card';

export function StatCard({ title, value, icon: Icon, tone = 'blue' }) {
  const tones = { blue: 'bg-brand-50 text-brand-700', yellow: 'bg-accent-400/25 text-yellow-800', green: 'bg-emerald-50 text-emerald-700', gray: 'bg-slate-100 text-slate-700' };
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between gap-4">
        <div><p className="text-sm font-semibold text-slate-500">{title}</p><p className="mt-2 text-3xl font-black text-ink">{value ?? 0}</p></div>
        {Icon ? <span className={`grid h-12 w-12 place-items-center rounded-lg ${tones[tone]}`}><Icon className="h-6 w-6" /></span> : null}
      </div>
    </Card>
  );
}
