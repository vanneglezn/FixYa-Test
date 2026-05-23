import { AlertTriangle, MapPin, Wrench } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { DashboardHeader } from '../../components/dashboard/DashboardHeader';
import { Field } from '../../components/forms/Field';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useCatalogs } from '../../hooks/useCatalogs';
import { requestService } from '../../services/requestService';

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

export function CreateRequest() {
  const { user } = useAuth();
  const { services, communes } = useCatalogs();
  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: {
      urgencia: 'MEDIA',
      titulo_solicitud: '',
      direccion: '',
      tipo_problema: '',
      ubicacion_problema_referencia: '',
      descripcion_problema: '',
    },
  });
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();

  async function onSubmit(values) {
    setLoading(true);
    try {
      await requestService.create({
        usuario_rut: user?.rut,
        servicio_id_servicio: Number(values.servicio_id_servicio),
        comuna_id_comuna: Number(values.comuna_id_comuna),
        titulo_solicitud: values.titulo_solicitud,
        descripcion_problema: values.descripcion_problema,
        urgencia: values.urgencia,
        direccion: values.direccion,
        tipo_problema: values.tipo_problema,
        ubicacion_problema_referencia: values.ubicacion_problema_referencia,
      });
      showToast('Solicitud creada correctamente. Los Fixers podrán revisarla y enviar cotizaciones.');
      reset();
    } catch {
      showToast('No pudimos crear la solicitud', 'error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <DashboardHeader title="Crear solicitud" description="Cuéntanos qué necesitas y deja la solicitud lista para que los Fixers puedan cotizar." />
      <div className="mb-5 grid gap-3 md:grid-cols-3">
        <Card className="p-4"><p className="flex items-center gap-2 text-sm font-black text-brand-700"><Wrench className="h-4 w-4" />Servicio y comuna</p><p className="mt-2 text-sm text-slate-500">Define el tipo de especialista y la zona donde necesitas atención.</p></Card>
        <Card className="p-4"><p className="flex items-center gap-2 text-sm font-black text-brand-700"><AlertTriangle className="h-4 w-4" />Urgencia y problema</p><p className="mt-2 text-sm text-slate-500">Indica prioridad, título, tipo de problema y descripción clara.</p></Card>
        <Card className="p-4"><p className="flex items-center gap-2 text-sm font-black text-brand-700"><MapPin className="h-4 w-4" />Dirección y referencia</p><p className="mt-2 text-sm text-slate-500">Agrega ubicación y referencia para que la cotización sea más precisa.</p></Card>
      </div>
      <Card className="p-6">
        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 md:grid-cols-2">
          <Field label="Servicio" error={errors.servicio_id_servicio}>
            <select className="input-field" {...register('servicio_id_servicio', { required: 'Selecciona un servicio' })}>
              <option value="">Seleccionar servicio</option>
              {services.map((item) => <option key={serviceId(item)} value={serviceId(item)}>{serviceName(item)}</option>)}
            </select>
          </Field>
          <Field label="Comuna" error={errors.comuna_id_comuna}>
            <select className="input-field" {...register('comuna_id_comuna', { required: 'Selecciona una comuna' })}>
              <option value="">Seleccionar comuna</option>
              {communes.map((item) => <option key={communeId(item)} value={communeId(item)}>{communeName(item)}</option>)}
            </select>
          </Field>
          <Field label="Título de la solicitud" error={errors.titulo_solicitud}><input className="input-field" placeholder="Ej: Reparación de enchufe en cocina" {...register('titulo_solicitud', { required: 'Ingresa un título' })} /></Field>
          <Field label="Urgencia"><select className="input-field" {...register('urgencia')}><option value="BAJA">Baja</option><option value="MEDIA">Media</option><option value="ALTA">Alta</option></select></Field>
          <Field label="Dirección" error={errors.direccion}><input className="input-field" placeholder="Ej: Concepción Centro" {...register('direccion', { required: 'Ingresa la dirección' })} /></Field>
          <Field label="Tipo de problema" error={errors.tipo_problema}><input className="input-field" placeholder="Ej: Electricidad, filtración, cerradura" {...register('tipo_problema', { required: 'Indica el tipo de problema' })} /></Field>
          <Field label="Referencia de ubicación" error={errors.ubicacion_problema_referencia}><input className="input-field" placeholder="Ej: Cocina, baño, puerta principal" {...register('ubicacion_problema_referencia', { required: 'Agrega una referencia' })} /></Field>
          <div className="md:col-span-2"><Field label="Descripción" error={errors.descripcion_problema}><textarea className="input-field min-h-32" placeholder="Describe qué ocurre, desde cuándo pasa y cualquier detalle que ayude al Fixer a cotizar mejor." {...register('descripcion_problema', { required: 'Describe el problema' })} /></Field></div>
          <div className="md:col-span-2"><Button type="submit" loading={loading}>Publicar solicitud para cotización</Button></div>
        </form>
      </Card>
    </>
  );
}