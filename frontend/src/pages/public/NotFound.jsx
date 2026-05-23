import { Link } from 'react-router-dom';
import { Button } from '../../components/common/Button';

export function NotFound() {
  return <main className="container-page grid min-h-[60vh] place-items-center text-center"><div><p className="text-sm font-black uppercase text-brand-600">404</p><h1 className="mt-2 text-4xl font-black">Página no encontrada</h1><p className="mt-3 text-slate-500">La ruta que buscas no existe en FixYa.</p><Link to="/" className="mt-6 inline-block"><Button>Volver al inicio</Button></Link></div></main>;
}
