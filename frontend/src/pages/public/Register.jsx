import { FileCheck2, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { Field } from '../../components/forms/Field';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useCatalogs } from '../../hooks/useCatalogs';
import { authService } from '../../services/authService';
import { documentService } from '../../services/documentService';
import { technicianService } from '../../services/technicianService';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const requiredDocuments = [
  { field: 'certificado', label: 'Certificado técnico', type: 'CERTIFICADO_TECNICO' },
  { field: 'antecedentes', label: 'Papel de antecedentes', type: 'ANTECEDENTES' },
  { field: 'identidad', label: 'Documento de identidad', type: 'IDENTIDAD' },
];

function cleanRut(value = '') {
  return value.replace(/[^0-9kK]/g, '').toUpperCase().slice(0, 9);
}

function cleanPhone(value = '') {
  const digits = value.replace(/\D/g, '');
  const withoutCountry = digits.startsWith('56') ? digits.slice(2) : digits;
  return `+56 ${withoutCountry.slice(0, 9)}`.trim();
}

function getId(item, idKey) {
  return item?.[idKey] || item?.id;
}

function getName(item, nameKey) {
  return item?.[nameKey] || item?.nombre || item?.name;
}

export function Register() {
  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm({
    defaultValues: {
      tipo_usuario: 'CLIENTE',
      telefono: '+56 ',
      genero: '',
      nivel_tecnico: 'Junior',
      experiencia_anios: 1,
    },
  });
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();
  const { login } = useAuth();
  const { services, communes } = useCatalogs();
  const navigate = useNavigate();
  const accountType = watch('tipo_usuario');
  const isTechnician = accountType === 'TECNICO';

  function handleRutChange(event) {
    setValue('rut', cleanRut(event.target.value), { shouldValidate: true });
  }

  function handlePhoneChange(event) {
    setValue('telefono', cleanPhone(event.target.value), { shouldValidate: true });
  }

  async function uploadTechnicianDocuments(values, rut) {
    for (const document of requiredDocuments) {
      const file = values[document.field]?.[0];
      if (!file) continue;
      await documentService.uploadTechnicianDocument({
        tecnico_usuario_rut: rut,
        tipo_documento: document.type,
        archivo: file,
      });
    }
  }

  async function onSubmit(values) {
    const rut = cleanRut(values.rut);
    const correo = values.correo.trim().toLowerCase();
    const comunaId = Number(values.comuna_id_comuna);
    const payload = {
      rut,
      nombre_completo: values.nombre_completo,
      fecha_nacimiento: values.fecha_nacimiento,
      genero: values.genero,
      correo,
      telefono: cleanPhone(values.telefono),
      contrasena: values.contrasena,
      comuna_id_comuna: comunaId,
      tipo_usuario: values.tipo_usuario,
    };

    setLoading(true);
    try {
      await authService.register(payload);

      if (isTechnician) {
        await login({ correo, contrasena: values.contrasena });
        await technicianService.create({
          usuario_rut: rut,
          descripcion_perfil: values.descripcion_perfil,
          experiencia_anios: Number(values.experiencia_anios),
          nivel_tecnico: values.nivel_tecnico,
          servicios: [Number(values.servicio_id_servicio)],
          comunas: [comunaId],
        });
        await uploadTechnicianDocuments(values, rut);
        showToast('Postulación de técnico enviada. Tus documentos quedaron pendientes de verificación.');
        navigate('/tecnico/perfil');
        return;
      }

      showToast('Cuenta creada. Ahora puedes ingresar.');
      navigate('/login');
    } catch {
      showToast('No pudimos completar el registro. Revisa los datos o intenta nuevamente.', 'error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="container-page grid min-h-[calc(100vh-4rem)] place-items-center py-10">
      <Card className="w-full max-w-4xl p-6">
        <p className="text-sm font-black uppercase text-brand-600">Registro</p>
        <h1 className="mt-2 text-3xl font-black">Crea tu cuenta FixYa</h1>
        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 grid gap-4 md:grid-cols-2">
          <Field label="Tipo de cuenta">
            <select className="input-field" {...register('tipo_usuario')}>
              <option value="CLIENTE">Cliente</option>
              <option value="TECNICO">Técnico</option>
            </select>
          </Field>
          <Field label="RUT" error={errors.rut}>
            <input className="input-field" inputMode="text" maxLength={9} placeholder="123456789" {...register('rut', { required: 'Ingresa tu RUT', pattern: { value: /^\d{7,8}[0-9K]$/, message: 'Usa RUT sin puntos ni guion' }, onChange: handleRutChange })} />
          </Field>
          <Field label="Nombre completo" error={errors.nombre_completo}>
            <input className="input-field" {...register('nombre_completo', { required: 'Ingresa tu nombre' })} />
          </Field>
          <Field label="Fecha de nacimiento" error={errors.fecha_nacimiento}>
            <input className="input-field" type="date" {...register('fecha_nacimiento', { required: 'Ingresa tu fecha de nacimiento' })} />
          </Field>
          <Field label="Género" error={errors.genero}>
            <select className="input-field" {...register('genero', { required: 'Selecciona tu género' })}>
              <option value="">Seleccionar</option>
              <option value="Femenino">Femenino</option>
              <option value="Masculino">Masculino</option>
              <option value="Otro">Otro</option>
              <option value="Prefiero no decir">Prefiero no decir</option>
            </select>
          </Field>
          <Field label="Comuna" error={errors.comuna_id_comuna}>
            <select className="input-field" {...register('comuna_id_comuna', { required: 'Selecciona una comuna' })}>
              <option value="">Seleccionar</option>
              {communes.map((item) => <option key={getId(item, 'id_comuna')} value={getId(item, 'id_comuna')}>{getName(item, 'nombre_comuna')}</option>)}
            </select>
          </Field>
          <Field label="Correo" error={errors.correo}>
            <input className="input-field" type="email" placeholder="nombre@correo.cl" {...register('correo', { required: 'Ingresa tu correo', pattern: { value: emailPattern, message: 'Ingresa un correo válido con @' } })} />
          </Field>
          <Field label="Teléfono" error={errors.telefono}>
            <input className="input-field" inputMode="tel" placeholder="+56 912345678" {...register('telefono', { required: 'Ingresa tu teléfono', pattern: { value: /^\+56\s?\d{9}$/, message: 'Usa formato +56 912345678' }, onChange: handlePhoneChange, onFocus: (event) => { if (!event.target.value) setValue('telefono', '+56 '); } })} />
          </Field>
          <Field label="Contraseña" error={errors.contrasena}>
            <input className="input-field" type="password" {...register('contrasena', { required: 'Ingresa una contraseña' })} />
          </Field>

          {isTechnician ? (
            <div className="md:col-span-2 mt-2 rounded-lg border border-brand-100 bg-brand-50/60 p-5">
              <div className="mb-5 flex items-start gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-lg bg-white text-brand-700"><ShieldCheck className="h-5 w-5" /></span>
                <div>
                  <h2 className="text-lg font-black text-ink">Postulación de técnico</h2>
                  <p className="mt-1 text-sm text-slate-600">Completa tu perfil profesional y sube los documentos requeridos para verificación administrativa.</p>
                </div>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <Field label="Servicio principal" error={errors.servicio_id_servicio}>
                  <select className="input-field" {...register('servicio_id_servicio', { required: isTechnician ? 'Selecciona un servicio' : false })}>
                    <option value="">Seleccionar</option>
                    {services.map((item) => <option key={getId(item, 'id_servicio')} value={getId(item, 'id_servicio')}>{getName(item, 'nombre_servicio')}</option>)}
                  </select>
                </Field>
                <Field label="Nivel técnico" error={errors.nivel_tecnico}>
                  <select className="input-field" {...register('nivel_tecnico', { required: isTechnician ? 'Selecciona tu nivel' : false })}>
                    <option value="Junior">Junior</option>
                    <option value="Intermedio">Intermedio</option>
                    <option value="Senior">Senior</option>
                    <option value="Certificado">Certificado</option>
                  </select>
                </Field>
                <Field label="Años de experiencia" error={errors.experiencia_anios}>
                  <input className="input-field" type="number" min="0" {...register('experiencia_anios', { required: isTechnician ? 'Ingresa tus años de experiencia' : false })} />
                </Field>
                <div className="md:col-span-2">
                  <Field label="Descripción profesional" error={errors.descripcion_perfil}>
                    <textarea className="input-field min-h-28" placeholder="Describe tu experiencia, especialidad y tipo de trabajos que realizas." {...register('descripcion_perfil', { required: isTechnician ? 'Describe tu perfil profesional' : false })} />
                  </Field>
                </div>
                {requiredDocuments.map((document) => (
                  <Field key={document.field} label={document.label} error={errors[document.field]}>
                    <label className="flex min-h-24 cursor-pointer items-center gap-3 rounded-lg border border-dashed border-brand-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 hover:border-brand-400 hover:bg-brand-50">
                      <FileCheck2 className="h-5 w-5 text-brand-600" />
                      <span>{document.label}</span>
                      <input className="sr-only" type="file" accept=".pdf,.jpg,.jpeg,.png" {...register(document.field, { required: isTechnician ? `Sube ${document.label.toLowerCase()}` : false })} />
                    </label>
                  </Field>
                ))}
              </div>
            </div>
          ) : null}

          <div className="md:col-span-2"><Button type="submit" loading={loading} className="w-full">{isTechnician ? 'Enviar postulación' : 'Crear cuenta'}</Button></div>
        </form>
        <p className="mt-5 text-center text-sm text-slate-500">¿Ya tienes cuenta? <Link to="/login" className="font-bold text-brand-700">Ingresar</Link></p>
      </Card>
    </main>
  );
}