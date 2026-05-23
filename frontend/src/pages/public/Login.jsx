import { LockKeyhole, Mail } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { Field } from '../../components/forms/Field';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getRoleHome } from '../../utils/roleRoutes';

const testUsers = [
  { label: 'Admin', correo: 'admin@fixya.cl' },
  { label: 'Cliente', correo: 'cliente@fixya.cl' },
  { label: 'Técnico', correo: 'tecnico@fixya.cl' },
];

export function Login() {
  const { register, handleSubmit, setValue, formState: { errors } } = useForm({ defaultValues: { correo: 'admin@fixya.cl', contrasena: '1234' } });
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(false);

  function fillUser(correo) {
    setValue('correo', correo);
    setValue('contrasena', '1234');
  }

  async function onSubmit(values) {
    setLoading(true);
    try {
      const user = await login(values);
      showToast('Sesion iniciada correctamente');
      navigate(location.state?.from?.pathname || getRoleHome(user.tipo_usuario), { replace: true });
    } catch {
      showToast('Credenciales invalidas o backend no disponible', 'error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="container-page grid min-h-[calc(100vh-4rem)] place-items-center py-10">
      <Card className="w-full max-w-md p-6">
        <p className="text-sm font-black uppercase text-brand-600">Bienvenido</p>
        <h1 className="mt-2 text-3xl font-black">Ingresa a FixYa</h1>
        <div className="mt-5 grid grid-cols-3 gap-2">
          {testUsers.map((item) => <button key={item.correo} type="button" onClick={() => fillUser(item.correo)} className="rounded-lg border border-slate-200 px-2 py-2 text-xs font-bold text-slate-600 hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700">{item.label}</button>)}
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <Field label="Correo" error={errors.correo}>
            <div className="relative"><Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" /><input className="input-field pl-10" type="email" {...register('correo', { required: 'Ingresa tu correo' })} /></div>
          </Field>
          <Field label="Contraseña" error={errors.contrasena}>
            <div className="relative"><LockKeyhole className="absolute left-3 top-3 h-4 w-4 text-slate-400" /><input className="input-field pl-10" type="password" {...register('contrasena', { required: 'Ingresa tu contrasena' })} /></div>
          </Field>
          <Button type="submit" loading={loading} className="w-full">Ingresar</Button>
        </form>
        <p className="mt-5 text-center text-sm text-slate-500">No tienes cuenta? <Link to="/registro" className="font-bold text-brand-700">Registrarme</Link></p>
      </Card>
    </main>
  );
}
