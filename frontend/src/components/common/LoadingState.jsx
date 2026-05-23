import { Loader2 } from 'lucide-react';

export function LoadingState({ label = 'Cargando informacion...' }) {
  return <div className="grid min-h-48 place-items-center rounded-lg border border-dashed border-slate-200 bg-white text-slate-500"><div className="flex items-center gap-2 text-sm font-semibold"><Loader2 className="h-4 w-4 animate-spin" />{label}</div></div>;
}
