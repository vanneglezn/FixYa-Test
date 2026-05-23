import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { DashboardHeader } from '../../components/dashboard/DashboardHeader';
import { Field } from '../../components/forms/Field';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { technicianService } from '../../services/technicianService';

export function EditProfile() {
  const { user } = useAuth();
  const { register, handleSubmit, reset } = useForm();
  const [loading, setLoading] = useState(false); const { showToast } = useToast();
  useEffect(() => { if (user?.rut) technicianService.get(user.rut).then(reset).catch(() => {}); }, [user?.rut, reset]);
  async function onSubmit(values) { setLoading(true); try { await technicianService.update(user.rut, values); showToast('Perfil actualizado'); } catch { showToast('No se pudo actualizar', 'error'); } finally { setLoading(false); } }
  return <><DashboardHeader title="Editar perfil" description="Mantiene visible tu especialidad, experiencia y cobertura." /><Card className="p-6"><form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 md:grid-cols-2"><Field label="Especialidad"><input className="input-field" {...register('especialidad')} /></Field><Field label="Años de experiencia"><input className="input-field" type="number" {...register('anos_experiencia')} /></Field><div className="md:col-span-2"><Field label="Descripción"><textarea className="input-field min-h-32" {...register('descripcion')} /></Field></div><Button type="submit" loading={loading}>Guardar cambios</Button></form></Card></>;
}
