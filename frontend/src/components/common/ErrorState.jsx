import { AlertCircle } from 'lucide-react';

export function ErrorState({ title = 'No pudimos cargar la informacion', message = 'Revisa que el backend este activo e intenta nuevamente.' }) {
  return <div className="rounded-lg border border-red-100 bg-red-50 p-5 text-red-700"><div className="flex gap-3"><AlertCircle className="h-5 w-5 shrink-0" /><div><h3 className="font-bold text-red-800">{title}</h3><p className="mt-1 text-sm">{message}</p></div></div></div>;
}
