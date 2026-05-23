import { Inbox } from 'lucide-react';

export function EmptyState({ title = 'Sin resultados', message = 'Cuando exista informacion disponible aparecera aqui.' }) {
  return <div className="grid min-h-44 place-items-center rounded-lg border border-dashed border-slate-200 bg-white p-8 text-center"><div><Inbox className="mx-auto h-8 w-8 text-slate-300" /><h3 className="mt-3 font-bold text-slate-800">{title}</h3><p className="mt-1 text-sm text-slate-500">{message}</p></div></div>;
}
