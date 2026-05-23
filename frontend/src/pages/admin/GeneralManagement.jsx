import { Bell, Edit3, Power, Search, UserCheck, Users } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { DataTable } from '../../components/common/DataTable';
import { LoadingState } from '../../components/common/LoadingState';
import { Modal } from '../../components/common/Modal';
import { DashboardHeader } from '../../components/dashboard/DashboardHeader';
import { StatCard } from '../../components/dashboard/StatCard';
import { Field } from '../../components/forms/Field';
import { useToast } from '../../context/ToastContext';
import { useApi } from '../../hooks/useApi';
import { useCatalogs } from '../../hooks/useCatalogs';
import { adminService } from '../../services/adminService';

function normalize(value = '') {
  return String(value).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function daysSince(dateValue) {
  if (!dateValue) return null;
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return null;
  return Math.floor((Date.now() - date.getTime()) / 86400000);
}

function formatDate(dateValue) {
  if (!dateValue) return 'Sin registro';
  return new Intl.DateTimeFormat('es-CL', { dateStyle: 'medium' }).format(new Date(dateValue));
}

function defaultMessage(user) {
  return `Hola ${user.nombre_completo}, notamos poca actividad reciente en tu cuenta FixYa. Queremos saber si sigues disponible para recibir solicitudes o si necesitas ayuda para actualizar tu perfil.`;
}

export function GeneralManagement() {
  const { data, setData, loading, execute: reload } = useApi(() => adminService.usersManagement(), []);
  const users = data || [];
  const { communes } = useCatalogs();
  const { showToast } = useToast();
  const [role, setRole] = useState('TODOS');
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(null);
  const [messaging, setMessaging] = useState(null);
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => users.filter((user) => {
    const matchesRole = role === 'TODOS' || user.tipo_usuario === role;
    const text = normalize([user.rut, user.nombre_completo, user.correo, user.telefono, user.comuna].filter(Boolean).join(' '));
    return matchesRole && (!query || text.includes(normalize(query)));
  }), [users, role, query]);

  const totals = {
    users: users.length,
    clients: users.filter((item) => item.tipo_usuario === 'CLIENTE').length,
    technicians: users.filter((item) => item.tipo_usuario === 'TECNICO').length,
    inactive: users.filter((item) => item.estado_usuario === false).length,
  };

  async function saveUser(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const payload = {
      nombre_completo: form.get('nombre_completo'),
      correo: form.get('correo'),
      telefono: form.get('telefono'),
      comuna_id_comuna: Number(form.get('comuna_id_comuna')) || undefined,
      estado_usuario: form.get('estado_usuario') === 'true',
    };
    if (editing.tipo_usuario === 'TECNICO') {
      payload.descripcion_perfil = form.get('descripcion_perfil');
      payload.experiencia_anios = Number(form.get('experiencia_anios')) || 0;
      payload.nivel_tecnico = form.get('nivel_tecnico');
      payload.tecnico_verificado = form.get('tecnico_verificado') === 'true';
    }

    setSaving(true);
    try {
      const updated = await adminService.updateUser(editing.rut, payload);
      setData((current) => (current || []).map((item) => item.rut === updated.rut ? updated : item));
      setEditing(null);
      showToast('Usuario actualizado');
    } catch {
      showToast('No se pudo actualizar el usuario', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function toggleStatus(user) {
    const next = !user.estado_usuario;
    setSaving(true);
    try {
      const updated = await adminService.setUserStatus(user.rut, {
        estado_usuario: next,
        motivo: next
          ? 'Tu cuenta fue reactivada por administración FixYa.'
          : 'Tu cuenta fue marcada como inactiva por baja actividad. Si deseas reactivarla, responde esta notificación o actualiza tu perfil.',
      });
      setData((current) => (current || []).map((item) => item.rut === updated.rut ? updated : item));
      showToast(next ? 'Usuario reactivado y notificado' : 'Usuario inactivado y notificado');
    } catch {
      showToast('No se pudo cambiar el estado', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function sendMessage(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSaving(true);
    try {
      await adminService.notifyUser(messaging.rut, {
        titulo: form.get('titulo'),
        mensaje: form.get('mensaje'),
        tipo: 'ADMIN',
      });
      setMessaging(null);
      showToast('Mensaje enviado como notificación');
      await reload();
    } catch {
      showToast('No se pudo enviar el mensaje', 'error');
    } finally {
      setSaving(false);
    }
  }

  const columns = [
    { key: 'usuario', header: 'Usuario', render: (user) => <div><p className="font-black text-ink">{user.nombre_completo}</p><p className="text-xs text-slate-500">{user.rut} · {user.correo}</p></div> },
    { key: 'rol', header: 'Rol', render: (user) => <Badge tone={user.tipo_usuario === 'ADMIN' ? 'blue' : user.tipo_usuario === 'TECNICO' ? 'yellow' : 'gray'}>{user.tipo_usuario}</Badge> },
    { key: 'estado', header: 'Estado', render: (user) => <Badge tone={user.estado_usuario ? 'green' : 'red'}>{user.estado_usuario ? 'Activo' : 'Inactivo'}</Badge> },
    { key: 'actividad', header: 'Actividad', render: (user) => { const days = daysSince(user.ultima_actividad); return <div><p className="font-semibold text-slate-700">{formatDate(user.ultima_actividad)}</p><p className="text-xs text-slate-500">{days === null ? 'Sin datos' : days > 60 ? `Hace ${days} días` : 'Actividad reciente'}</p></div>; } },
    { key: 'detalle', header: 'Detalle', render: (user) => user.tipo_usuario === 'TECNICO' ? <div><p>{user.tecnico?.nivel_tecnico || 'Sin nivel'}</p><p className="text-xs text-slate-500">{user.tecnico?.servicios?.map((item) => item.nombre_servicio).join(', ') || 'Sin servicios'}</p></div> : <span>{user.comuna || 'Sin comuna'}</span> },
    { key: 'acciones', header: 'Acciones', render: (user) => <div className="flex flex-wrap gap-2"><Button variant="secondary" icon={Edit3} onClick={() => setEditing(user)}>Editar</Button><Button variant="secondary" icon={Bell} onClick={() => setMessaging(user)}>Mensaje</Button><Button variant={user.estado_usuario ? 'danger' : 'primary'} icon={Power} disabled={saving} onClick={() => toggleStatus(user)}>{user.estado_usuario ? 'Inactivar' : 'Activar'}</Button></div> },
  ];

  return (
    <>
      <DashboardHeader title="Gestión general" description="Administra clientes, técnicos, actividad, estados de cuenta y comunicaciones operativas." />
      <div className="mb-6 grid gap-4 md:grid-cols-4">
        <StatCard title="Usuarios" value={totals.users} icon={Users} />
        <StatCard title="Clientes" value={totals.clients} icon={Users} tone="blue" />
        <StatCard title="Técnicos" value={totals.technicians} icon={UserCheck} tone="yellow" />
        <StatCard title="Inactivos" value={totals.inactive} icon={Power} tone="gray" />
      </div>

      <Card className="mb-5 p-4">
        <div className="grid gap-3 md:grid-cols-[220px_1fr]">
          <Field label="Rol">
            <select className="input-field" value={role} onChange={(event) => setRole(event.target.value)}>
              <option value="TODOS">Todos</option>
              <option value="CLIENTE">Clientes</option>
              <option value="TECNICO">Técnicos</option>
              <option value="ADMIN">Admins</option>
            </select>
          </Field>
          <Field label="Buscar"><div className="relative"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input className="input-field pl-9" placeholder="Nombre, RUT, correo, teléfono o comuna" value={query} onChange={(event) => setQuery(event.target.value)} /></div></Field>
        </div>
      </Card>

      {loading ? <LoadingState /> : <DataTable rows={filtered} keyField="rut" columns={columns} />}

      <Modal open={Boolean(editing)} title="Editar usuario" description={editing ? `${editing.nombre_completo} · ${editing.tipo_usuario}` : ''} onClose={() => setEditing(null)}>
        {editing ? (
          <form id="edit-user-form" onSubmit={saveUser} className="grid gap-4 md:grid-cols-2">
            <Field label="Nombre"><input name="nombre_completo" className="input-field" defaultValue={editing.nombre_completo} /></Field>
            <Field label="Correo"><input name="correo" type="email" className="input-field" defaultValue={editing.correo} /></Field>
            <Field label="Teléfono"><input name="telefono" className="input-field" defaultValue={editing.telefono || ''} /></Field>
            <Field label="Comuna"><select name="comuna_id_comuna" className="input-field" defaultValue={editing.comuna_id_comuna || ''}><option value="">Seleccionar</option>{communes.map((item) => <option key={item.id_comuna || item.id} value={item.id_comuna || item.id}>{item.nombre_comuna || item.nombre}</option>)}</select></Field>
            <Field label="Estado"><select name="estado_usuario" className="input-field" defaultValue={String(editing.estado_usuario)}><option value="true">Activo</option><option value="false">Inactivo</option></select></Field>
            {editing.tipo_usuario === 'TECNICO' ? (
              <>
                <Field label="Nivel técnico"><select name="nivel_tecnico" className="input-field" defaultValue={editing.tecnico?.nivel_tecnico || 'Intermedio'}><option>Junior</option><option>Intermedio</option><option>Senior</option><option>Certificado</option></select></Field>
                <Field label="Años de experiencia"><input name="experiencia_anios" type="number" min="0" className="input-field" defaultValue={editing.tecnico?.experiencia_anios || 0} /></Field>
                <Field label="Verificación"><select name="tecnico_verificado" className="input-field" defaultValue={String(editing.tecnico?.tecnico_verificado || false)}><option value="true">Verificado</option><option value="false">Pendiente</option></select></Field>
                <div className="md:col-span-2"><Field label="Perfil técnico"><textarea name="descripcion_perfil" className="input-field min-h-28" defaultValue={editing.tecnico?.descripcion_perfil || ''} /></Field></div>
              </>
            ) : null}
            <div className="md:col-span-2 flex justify-end gap-3"><Button type="button" variant="secondary" onClick={() => setEditing(null)}>Cancelar</Button><Button type="submit" loading={saving}>Guardar cambios</Button></div>
          </form>
        ) : null}
      </Modal>

      <Modal open={Boolean(messaging)} title="Enviar mensaje" description={messaging ? `Notificación para ${messaging.nombre_completo}` : ''} onClose={() => setMessaging(null)}>
        {messaging ? (
          <form onSubmit={sendMessage} className="grid gap-4">
            <Field label="Título"><input name="titulo" className="input-field" defaultValue="Seguimiento de actividad FixYa" /></Field>
            <Field label="Mensaje"><textarea name="mensaje" className="input-field min-h-36" defaultValue={defaultMessage(messaging)} /></Field>
            <div className="flex justify-end gap-3"><Button type="button" variant="secondary" onClick={() => setMessaging(null)}>Cancelar</Button><Button type="submit" icon={Bell} loading={saving}>Enviar notificación</Button></div>
          </form>
        ) : null}
      </Modal>
    </>
  );
}