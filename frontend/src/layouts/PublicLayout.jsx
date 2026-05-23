import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Logo } from '../components/common/Logo';
import { Button } from '../components/common/Button';
import { useAuth } from '../context/AuthContext';
import { getRoleHome } from '../utils/roleRoutes';

const navItems = [
  { to: '/', label: 'Inicio' },
  { to: '/marketplace', label: 'Marketplace' },
  { to: '/ratings', label: 'Ratings' },
];

export function PublicLayout() {
  const [open, setOpen] = useState(false);
  const { isAuthenticated, role } = useAuth();
  const navClass = ({ isActive }) => `rounded-lg px-3 py-2 text-sm font-bold transition ${isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`;

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="container-page flex h-16 items-center justify-between gap-4">
          <Logo />
          <nav className="hidden items-center gap-1 md:flex">{navItems.map((item) => <NavLink key={item.to} to={item.to} className={navClass}>{item.label}</NavLink>)}</nav>
          <div className="hidden items-center gap-2 md:flex">
            {isAuthenticated ? <Link to={getRoleHome(role)}><Button variant="secondary">Mi panel</Button></Link> : <><Link to="/login"><Button variant="ghost">Ingresar</Button></Link><Link to="/registro"><Button variant="accent">Registrarme</Button></Link></>}
          </div>
          <button className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 md:hidden" onClick={() => setOpen((value) => !value)} aria-label="Abrir menu">{open ? <X /> : <Menu />}</button>
        </div>
        {open ? <div className="border-t border-slate-100 bg-white p-4 md:hidden"><nav className="grid gap-2">{navItems.map((item) => <NavLink key={item.to} to={item.to} onClick={() => setOpen(false)} className={navClass}>{item.label}</NavLink>)}<Link to={isAuthenticated ? getRoleHome(role) : '/login'} onClick={() => setOpen(false)}><Button className="w-full">{isAuthenticated ? 'Mi panel' : 'Ingresar'}</Button></Link></nav></div> : null}
      </header>
      <Outlet />
      <footer className="border-t border-slate-200 bg-slate-950 text-white">
        <div className="container-page grid gap-8 py-10 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div><Logo /><p className="mt-4 max-w-sm text-sm text-slate-300">Directorio y marketplace profesional para conectar clientes con técnicos confiables para el hogar.</p></div>
          <div><h4 className="font-black text-white">Servicios</h4><p className="mt-3 text-sm text-slate-300">Electricidad<br />Gasfiteria<br />Reparaciones<br />Mantencion</p></div>
          <div><h4 className="font-black text-white">Plataforma</h4><p className="mt-3 text-sm text-slate-300">Marketplace<br />Solicitudes<br />Reseñas<br />Notificaciones</p></div>
          <div><h4 className="font-black text-white">FixYa</h4><p className="mt-3 text-sm text-slate-300">Soporte profesional para problemas del hogar.</p></div>
        </div>
      </footer>
    </div>
  );
}
