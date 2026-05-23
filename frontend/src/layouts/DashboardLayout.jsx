import { Bell, ClipboardList, FileText, Home, LayoutDashboard, LogOut, Menu, Settings, ShieldCheck, Star, UserCheck, Wallet, X } from 'lucide-react';
import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Logo } from '../components/common/Logo';
import { useAuth } from '../context/AuthContext';

const links = {
  CLIENTE: [
    { to: '/cliente', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/cliente/crear-solicitud', label: 'Crear solicitud', icon: ClipboardList },
    { to: '/cliente/solicitudes', label: 'Mis solicitudes', icon: Home },
    { to: '/cliente/cotizaciones', label: 'Cotizaciones', icon: FileText },
    { to: '/cliente/resena', label: 'Crear reseña', icon: Star },
    { to: '/cliente/notificaciones', label: 'Notificaciones', icon: Bell },
    { to: '/cliente/historial', label: 'Historial', icon: Settings },
  ],
  TECNICO: [
    { to: '/tecnico', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/tecnico/disponibles', label: 'Solicitudes disponibles', icon: FileText },
    { to: '/tecnico/solicitudes', label: 'Solicitudes asignadas', icon: ClipboardList },
    { to: '/tecnico/ingresos', label: 'Ingresos', icon: Wallet },
    { to: '/tecnico/ratings', label: 'Ratings', icon: Star },
    { to: '/tecnico/notificaciones', label: 'Notificaciones', icon: Bell },
    { to: '/tecnico/perfil', label: 'Editar perfil', icon: UserCheck },
  ],
  ADMIN: [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/estadisticas', label: 'Estadísticas', icon: Home },
    { to: '/admin/verificar-tecnicos', label: 'Verificar técnicos', icon: ShieldCheck },
    { to: '/admin/resenas-reportadas', label: 'Reseñas reportadas', icon: Star },
    { to: '/admin/gestion', label: 'Gestión general', icon: Settings },
  ],
};

export function DashboardLayout() {
  const [open, setOpen] = useState(false);
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();
  const items = links[role] || [];

  function signOut() {
    logout();
    navigate('/login');
  }

  const Sidebar = (
    <aside className="flex h-full w-72 flex-col border-r border-slate-200 bg-white">
      <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5"><Logo /><button className="rounded-lg p-2 md:hidden" onClick={() => setOpen(false)}><X /></button></div>
      <nav className="flex-1 space-y-1 overflow-y-auto p-4">
        {items.map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} end={to.split('/').length === 2} onClick={() => setOpen(false)} className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-bold transition ${isActive ? 'bg-brand-600 text-white' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`}><Icon className="h-4 w-4" />{label}</NavLink>)}
      </nav>
      <div className="border-t border-slate-200 p-4"><button onClick={signOut} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-bold text-red-600 hover:bg-red-50"><LogOut className="h-4 w-4" />Cerrar sesión</button></div>
    </aside>
  );

  return (
    <div className="min-h-screen bg-slate-50 md:flex">
      <div className="hidden md:block">{Sidebar}</div>
      {open ? <div className="fixed inset-0 z-50 bg-slate-950/40 md:hidden"><div className="h-full w-72">{Sidebar}</div></div> : null}
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
          <button className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 md:hidden" onClick={() => setOpen(true)}><Menu /></button>
          <div className="hidden md:block"><p className="text-sm font-semibold text-slate-500">Panel {role?.toLowerCase()}</p><p className="text-lg font-black text-ink">{user?.nombre || user?.correo || 'FixYa'}</p></div>
          <div className="flex items-center gap-3"><span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-black text-brand-700">{role}</span></div>
        </header>
        <main className="p-4 sm:p-6 lg:p-8"><Outlet /></main>
      </div>
    </div>
  );
}