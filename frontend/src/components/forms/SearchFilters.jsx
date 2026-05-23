import { Search } from 'lucide-react';
import { Button } from '../common/Button';
import { Field } from './Field';

function serviceId(item) {
  return item.id_servicio || item.id;
}

function serviceName(item) {
  return item.nombre_servicio || item.nombre || item.name || 'Servicio';
}

function communeId(item) {
  return item.id_comuna || item.id;
}

function communeName(item) {
  return item.nombre_comuna || item.nombre || item.name || 'Comuna';
}

export function SearchFilters({ services = [], communes = [], onSubmit, loading }) {
  function handleSubmit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    onSubmit?.({ servicio_id: form.get('servicio_id') || undefined, comuna_id: form.get('comuna_id') || undefined, q: form.get('q') || undefined });
  }

  function handleReset(event) {
    event.currentTarget.form?.reset();
    onSubmit?.({});
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-soft md:grid-cols-[1fr_220px_220px_auto_auto]">
      <Field label="Buscar"><input name="q" className="input-field" placeholder="Nombre, electricista, gasfíter..." /></Field>
      <Field label="Servicio">
        <select name="servicio_id" className="input-field">
          <option value="">Todos</option>
          {services.map((item) => <option key={serviceId(item)} value={serviceId(item)}>{serviceName(item)}</option>)}
        </select>
      </Field>
      <Field label="Comuna">
        <select name="comuna_id" className="input-field">
          <option value="">Todas</option>
          {communes.map((item) => <option key={communeId(item)} value={communeId(item)}>{communeName(item)}</option>)}
        </select>
      </Field>
      <div className="flex items-end"><Button type="submit" icon={Search} loading={loading} className="w-full">Buscar</Button></div>
      <div className="flex items-end"><Button type="button" variant="secondary" className="w-full" onClick={handleReset}>Limpiar</Button></div>
    </form>
  );
}