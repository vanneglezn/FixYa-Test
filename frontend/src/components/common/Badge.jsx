const tones = {
  blue: 'bg-brand-50 text-brand-700 ring-brand-100',
  yellow: 'bg-accent-400/20 text-yellow-800 ring-accent-500/30',
  green: 'bg-emerald-50 text-emerald-700 ring-emerald-100',
  red: 'bg-red-50 text-red-700 ring-red-100',
  gray: 'bg-slate-100 text-slate-700 ring-slate-200',
};

export function Badge({ children, tone = 'gray' }) {
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold ring-1 ${tones[tone]}`}>{children}</span>;
}
